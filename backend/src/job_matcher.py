import os
import json
import re

def match_all_jobs(jobs: list, profile: dict) -> list:
    """
    Sends all job listings to Gemini AI in one single batch call for fast processing
    without hitting rate limits.
    """
    if not jobs:
        return []

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("Warning: GEMINI_API_KEY not found. Using local heuristic matcher.")
        return local_heuristic_match(jobs, profile)

    # Prepare batch prompt data
    simplified_jobs = []
    for job in jobs:
        simplified_jobs.append({
            "id": job.get("id"),
            "title": job.get("title"),
            "company": job.get("company"),
            "description": job.get("description", "")[:350] # Truncate description to keep context window compact
        })

    prompt = f"""
You are an expert AI Job Compatibility Matcher. Compare the candidate's profile against the list of jobs below.

--- CANDIDATE PROFILE ---
Target Roles: {', '.join(profile.get('target_roles', []))}
Primary Skills: {', '.join(profile.get('primary_skills', []))}
Summary: {profile.get('summary', '')}

--- JOB LISTINGS TO MATCH ---
{json.dumps(simplified_jobs, indent=2)}

Instructions:
Score and analyze compatibility for EVERY job in the list.
Return ONLY a valid JSON array of objects matching this exact structure:

[
  {{
    "job_id": "Exact job id from the input list",
    "match_score": Integer between 10 and 98 representing compatibility percentage based on skill overlap,
    "matching_skills": ["Array of skills present in both the job description and candidate profile"],
    "skill_gaps": ["Array of missing skills or qualifications required by the job"],
    "verdict": "One clear sentence summarizing job compatibility."
  }}
]

Do NOT include markdown formatting (```json). Output raw JSON array only.
"""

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
        
        scores_list = json.loads(raw_text)
        scores_map = {item["job_id"]: item for item in scores_list}

        # Build full job cards from the match scores
        matched_jobs = []
        for job in jobs:
            match_data = scores_map.get(job.get("id"), {})
            matched_jobs.append({
                "job_id": job.get("id"),
                "title": job.get("title"),
                "company": job.get("company"),
                "location": job.get("location"),
                "work_type": job.get("work_type", "Hybrid"),
                "date_posted": job.get("date_posted", "Recently"),
                "job_url": job.get("job_url"),
                "site": job.get("site", "LinkedIn"),
                "match_score": int(match_data.get("match_score", 50)),
                "matching_skills": match_data.get("matching_skills", []),
                "skill_gaps": match_data.get("skill_gaps", []),
                "verdict": match_data.get("verdict", "Evaluated by AI."),
                "summary": job.get("description", "")[:280] + "..."
            })

        matched_jobs.sort(key=lambda x: x["match_score"], reverse=True)
        return matched_jobs

    except Exception as e:
        print(f"Gemini batch job scoring error: {e}. Falling back to heuristic match.")
        return local_heuristic_match(jobs, profile)

def local_heuristic_match(jobs: list, profile: dict) -> list:
    """
    Fast local skill matcher fallback.
    """
    skills = profile.get("primary_skills", [])
    matched_jobs = []
    for job in jobs:
        desc_lower = (job.get("description", "") + " " + job.get("title", "")).lower()
        matches = [s for s in skills if s.lower() in desc_lower]
        score = max(15, min(95, len(matches) * 15 + 20))
        
        matched_jobs.append({
            "job_id": job.get("id"),
            "title": job.get("title"),
            "company": job.get("company"),
            "location": job.get("location"),
            "work_type": job.get("work_type", "Hybrid"),
            "date_posted": job.get("date_posted", "Recently"),
            "job_url": job.get("job_url"),
            "site": job.get("site", "LinkedIn"),
            "match_score": score,
            "matching_skills": matches,
            "skill_gaps": ["Domain specific requirements"] if score < 70 else [],
            "verdict": "Evaluated based on skill overlap.",
            "summary": job.get("description", "")[:280] + "..."
        })
        
    matched_jobs.sort(key=lambda x: x["match_score"], reverse=True)
    return matched_jobs
