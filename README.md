# AI-Powered Job Search Web Application

An aesthetic, full-stack AI web application built with **React 18 (Vite)** and **Flask (Python 3)** to automate finding matching IT roles in Germany (Berlin, Brandenburg, Remote).

---

## 🎨 Features & Aesthetic
- **Signature Accent Theme**: `#c2ae90` (Warm Champagne Gold).
- **Drag & Drop Upload**: Upload your `CV.pdf` and `Motivation_Letter.pdf`.
- **Auto AI Extraction**: AI automatically extracts your primary skills, experience level, and target job titles.
- **LinkedIn Job Discovery**: Searches LinkedIn and German IT portals for matching roles.
- **Match Scoring (0-100%)**: Displays key matching skills, gap highlights, and direct **Apply on LinkedIn** buttons.

---

## 🚀 How to Run Locally

### 1. Install Dependencies
```bash
# Install backend Python packages
pip install -r backend/requirements.txt

# Install frontend React packages
cd frontend
npm install
```

### 2. Start the Backend API (Flask)
```bash
# From project root
python backend/app.py
```
*(Runs at `http://localhost:5000`)*

### 3. Start the Frontend Dev Server (React)
```bash
# In a new terminal window, from frontend directory:
cd frontend
npm run dev
```
*(Open `http://localhost:3000` in your browser)*
