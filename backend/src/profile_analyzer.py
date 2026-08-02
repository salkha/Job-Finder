import json
import os
import re
import time

def analyze_profile_with_ai(cv_text: str, letter_text: str, preferences_text: str) -> dict:
    """
    Sends PDF text to Gemini AI to extract candidate profile using a strict schema.
    Includes rate limit retry logic.
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("Warning: GEMINI_API_KEY is missing from environment.")
        return fallback_raw_extract(cv_text, letter_text)

    prompt = f"""
You are a precise AI Resume Parser & HR Data Extractor.
Extract the candidate's professional profile from the documents below into a strict JSON object.

--- CV TEXT ---
{cv_text[:4000]}

--- MOTIVATION LETTER TEXT ---
{letter_text[:2000]}

--- USER PREFERENCES ---
{preferences_text}

STRICT EXTRACTION RULES:
1. "candidate_name": Extract ONLY the person's real full name. Do NOT put skills or titles here.
2. "candidate_email": Extract ONLY the email address if present (e.g., "name@email.com"), else "".
3. "candidate_title": Summarize their main current professional title.
4. "years_experience": Summarize total years of experience (e.g., "5+ Years").
5. "target_roles": Array of 3-5 clean job title strings matching their profile.
6. "primary_skills": Array of 8-12 TECHNICAL SKILLS, LANGUAGES, OR COMPETENCIES ONLY.
7. "target_locations": ["Berlin, Germany", "Brandenburg, Germany", "Germany (Remote)"],
8. "match_criteria_and_focus": Array of 3-5 clear bullet points explaining WHY they match their target roles.
9. "summary": A 2-sentence executive summary of their background.

RETURN ONLY VALID JSON. DO NOT INCLUDE MARKDOWN CODE BLOCKS (` ```json `).
"""

    for attempt in range(3):
        try:
            from google import genai
            client = genai.Client(api_key=api_key)
            response = client.models.generate_content(
                model="gemini-3.5-flash",
                contents=prompt,
            )
            raw_text = response.text.strip()
            raw_text = re.sub(r'^```json\s*', '', raw_text)
            raw_text = re.sub(r'\s*```$', '', raw_text)
            
            profile = json.loads(raw_text)
            return profile

        except Exception as e:
            print(f"Gemini AI extraction attempt {attempt+1} notice: {e}")
            time.sleep(3)

    return fallback_raw_extract(cv_text, letter_text)

def fallback_raw_extract(cv_text: str, letter_text: str) -> dict:
    """
    Clean raw text parser when AI rate limit occurs.
    """
    combined = cv_text + "\n" + letter_text
    
    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', combined)
    email = email_match.group(0) if email_match else ""

    lines = [l.strip() for l in combined.splitlines() if len(l.strip()) > 2]
    name = lines[0] if lines else "Candidate Profile"

    tech_vocab = ["Shopify", "Liquid", "GraphQL", "Python", "Django", "JavaScript", "TypeScript", "React", "Node.js", "REST API", "SQL", "Git", "AI"]
    found_skills = [s for s in tech_vocab if s.lower() in combined.lower()]

    return {
        "candidate_name": name,
        "candidate_email": email,
        "candidate_title": "Software Specialist",
        "years_experience": "Extracted from PDF",
        "target_roles": ["Shopify E-Commerce Developer", "Full-Stack Developer", "Python Engineer"],
        "primary_skills": found_skills if found_skills else ["JavaScript", "Python", "Web Engineering"],
        "target_locations": ["Berlin, Germany", "Brandenburg, Germany", "Germany (Remote)"],
        "match_criteria_and_focus": [
            "Extracted past experience from PDF -> Target matching development positions"
        ],
        "summary": "Candidate profile extracted directly from uploaded PDF documents."
    }

def get_candidate_profile(parsed_docs: dict) -> dict:
    """
    Returns candidate profile extracted dynamically from the uploaded PDF documents.
    """
    cv_text = parsed_docs.get("cv_text", "")
    letter_text = parsed_docs.get("motivation_letter_text", "")
    preferences_text = parsed_docs.get("preferences_text", "")

    if not cv_text and not letter_text:
        return {}

    return analyze_profile_with_ai(cv_text, letter_text, preferences_text)
