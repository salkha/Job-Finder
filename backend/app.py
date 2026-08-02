import os
import json
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

from flask import Flask, request, jsonify
from flask_cors import CORS

from src.pdf_parser import parse_user_documents
from src.profile_analyzer import get_candidate_profile
from src.job_fetcher import fetch_jobs
from src.job_matcher import match_all_jobs

app = Flask(__name__)
CORS(app)

DATA_DIR = os.path.join(BASE_DIR, "data")
OUTPUT_DIR = os.path.join(BASE_DIR, "output")

os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "healthy", "service": "Job Search AI API"})

@app.route("/api/upload", methods=["POST"])
def upload_files():
    """
    Handles PDF file uploads for CV.pdf, Motivation_Letter.pdf, or preferences.txt
    """
    if "cv" in request.files:
        cv_file = request.files["cv"]
        cv_file.save(os.path.join(DATA_DIR, "CV.pdf"))
        
    if "letter" in request.files:
        letter_file = request.files["letter"]
        letter_file.save(os.path.join(DATA_DIR, "Motivation_Letter.pdf"))

    if "preferences" in request.form:
        pref_text = request.form["preferences"]
        with open(os.path.join(DATA_DIR, "preferences.txt"), "w", encoding="utf-8") as f:
            f.write(pref_text)

    # Re-parse documents and generate profile
    docs = parse_user_documents(DATA_DIR)
    profile = get_candidate_profile(docs)
    
    if profile:
        with open(os.path.join(DATA_DIR, "profile.json"), "w", encoding="utf-8") as f:
            json.dump(profile, f, indent=2)

    return jsonify({
        "message": "Files uploaded and processed successfully!",
        "has_cv": docs["has_cv"],
        "has_letter": docs["has_letter"],
        "profile": profile
    })

@app.route("/api/profile", methods=["GET"])
def get_profile():
    """
    Retrieves current candidate profile only if files were uploaded.
    """
    profile_path = os.path.join(DATA_DIR, "profile.json")
    if os.path.exists(profile_path):
        with open(profile_path, "r", encoding="utf-8") as f:
            profile = json.load(f)
        return jsonify({"profile": profile})

    return jsonify({"profile": None})

@app.route("/api/search", methods=["POST"])
def search_and_match_jobs():
    """
    Triggers job search and AI compatibility matching.
    """
    data = request.json or {}
    docs = parse_user_documents(DATA_DIR)
    profile = get_candidate_profile(docs)

    if not profile:
        return jsonify({"jobs": [], "total_jobs": 0})

    keywords = profile.get("target_roles", ["Professional"])
    location = data.get("location", "Berlin, Germany")

    # Fetch jobs dynamically matching extracted roles
    raw_jobs = fetch_jobs(keywords=keywords, location=location)

    # Score jobs using AI
    matched_jobs = match_all_jobs(raw_jobs, profile)

    cache_path = os.path.join(OUTPUT_DIR, "matched_jobs.json")
    with open(cache_path, "w", encoding="utf-8") as f:
        json.dump(matched_jobs, f, indent=2)

    return jsonify({
        "total_jobs": len(matched_jobs),
        "location": location,
        "keywords": keywords,
        "jobs": matched_jobs,
        "candidate_profile": profile
    })

@app.route("/api/jobs", methods=["GET"])
def get_cached_jobs():
    """
    Returns cached matched jobs.
    """
    cache_path = os.path.join(OUTPUT_DIR, "matched_jobs.json")
    if os.path.exists(cache_path):
        with open(cache_path, "r", encoding="utf-8") as f:
            jobs = json.load(f)
        return jsonify({"jobs": jobs})
    return jsonify({"jobs": []})

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    app.run(host="0.0.0.0", port=port, debug=True)
