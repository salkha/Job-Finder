import os
from dotenv import load_dotenv

# Load env variables from backend/.env
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
env_path = os.path.join(BASE_DIR, "backend", ".env")
load_dotenv(env_path)

key = os.environ.get("GEMINI_API_KEY")

if not key:
    print("❌ Error: GEMINI_API_KEY is not set in backend/.env")
    exit(1)

print(f"🔑 Gemini API Key detected: {key[:10]}...")

try:
    from google import genai
    client = genai.Client(api_key=key)

    # We will query with the model used in the application
    target_model = "gemini-3.5-flash"
    
    print(f"📡 Sending request to model: '{target_model}'...")
    
    response = client.models.generate_content(
        model=target_model,
        contents="Say: 'Connection Successful! Model is active and ready.'"
    )
    
    print("\n🟢 SUCCESS!")
    print(f"🤖 Response from {target_model}: {response.text.strip()}")

except Exception as e:
    print("\n❌ Error connecting to Gemini API:")
    print(e)
