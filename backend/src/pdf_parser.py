import os
import re
import pypdf
import pdfplumber

def clean_spaced_text(text: str) -> str:
    """
    Cleans text where PDF extraction introduced spaces between characters
    (e.g., 's a l m a n k h a l e d o v i @ g m a i l . c o m' -> 'salmankhaledovi@gmail.com').
    """
    if not text:
        return ""

    # Fix email addresses with spaces
    def fix_email(match):
        return match.group(0).replace(" ", "")

    text = re.sub(r'[\w\s\.-]+@[\w\s\.-]+\.[\w\s]+', fix_email, text)

    # Fix phone numbers with spaces
    text = re.sub(r'\+\s*\d[\d\s]{8,}', lambda m: re.sub(r'\s+', ' ', m.group(0)), text)

    # Normalize multiple spaces and fix single-letter spacing artifact
    # e.g., "F Ä H I G K E I T E N" -> "FÄHIGKEITEN"
    text = re.sub(r'(?<=\b[a-zA-ZÄÖÜäöüß])\s+(?=[a-zA-ZÄÖÜäöüß]\b)', '', text)

    return text.strip()

def extract_text_from_pdf(pdf_path: str) -> str:
    """
    Extracts raw text content from PDF using pdfplumber (better layout handling) or pypdf as fallback.
    """
    if not os.path.exists(pdf_path):
        return ""
    
    extracted_text = []
    
    # Try pdfplumber first for superior text extraction
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                text = page.extract_text(layout=True) or page.extract_text()
                if text:
                    extracted_text.append(text)
    except Exception as e:
        print(f"pdfplumber fallback to pypdf for {pdf_path}: {e}")
        try:
            reader = pypdf.PdfReader(pdf_path)
            for page in reader.pages:
                text = page.extract_text()
                if text:
                    extracted_text.append(text)
        except Exception as ex:
            print(f"Error reading PDF {pdf_path}: {ex}")

    raw = "\n".join(extracted_text)
    return clean_spaced_text(raw)

def parse_user_documents(data_dir: str) -> dict:
    """
    Parses CV.pdf, Motivation_Letter.pdf, and preferences.txt from the data directory.
    """
    cv_path = os.path.join(data_dir, "CV.pdf")
    letter_path = os.path.join(data_dir, "Motivation_Letter.pdf")
    pref_path = os.path.join(data_dir, "preferences.txt")

    cv_text = extract_text_from_pdf(cv_path)
    letter_text = extract_text_from_pdf(letter_path)
    
    pref_text = ""
    if os.path.exists(pref_path):
        try:
            with open(pref_path, "r", encoding="utf-8") as f:
                pref_text = f.read().strip()
        except Exception as e:
            print(f"Error reading preferences.txt: {e}")

    return {
        "cv_text": cv_text,
        "motivation_letter_text": letter_text,
        "preferences_text": pref_text,
        "has_cv": bool(cv_text),
        "has_letter": bool(letter_text)
    }
