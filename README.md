# CareerLens AI — Intelligent Resume & Job Matching Platform

CareerLens AI is a full-stack web platform that analyzes PDF resumes against job descriptions to deliver actionable, data-driven career insights.

## Core Capabilities

- **Overall Match Score**: Weighted evaluation combining skill overlap and semantic similarity.
- **Skill Gap Analysis**: Identifies **matched**, **missing**, and **related** skills.
- **Skill Coverage Percentage**: Measures how thoroughly a resume covers the target role's requirements.
- **Semantic Similarity**: Computes contextual alignment using TF-IDF vectorization and cosine similarity.
- **Personalized Recommendations**: Actionable suggestions to improve resume alignment for a specific role.
- **Saved Analysis History**: Authenticated users can store, revisit, and compare past resume analyses.

## Technology Stack

- **Frontend**: React.js, Vite, Tailwind CSS
- **Backend**: Node.js, Express.js, JWT, bcrypt
- **Database**: MongoDB, Mongoose
- **AI & NLP Service**: Python, FastAPI, PyMuPDF (`fitz`), scikit-learn (TF-IDF + Cosine Similarity)

## Repository Structure

```text
CareerLens-AI/
├── frontend/          # React.js + Vite + Tailwind CSS client application
├── backend/           # Node.js + Express.js API, authentication, and MongoDB models
├── ai-service/        # Python + FastAPI microservice for PDF parsing and NLP matching
├── docs/              # Architecture diagrams, API contracts, and setup guides
├── dataset/           # Synthetic/anonymized sample resumes, JDs, and skill taxonomies
├── .gitignore         # Git ignore rules for Node.js, Python, and environment files
├── .env.example       # Placeholder environment variables (no real secrets)
└── README.md          # Project overview and documentation
```

## High-Level Architecture

1. **Frontend (`frontend/`)** handles authentication, PDF upload, job description input, and interactive match reports.
2. **Backend (`backend/`)** manages user authentication (JWT + bcrypt), persists analysis history in MongoDB, and orchestrates requests to the AI service.
3. **AI Service (`ai-service/`)** extracts text from PDFs using PyMuPDF and computes TF-IDF cosine similarity and skill matching using scikit-learn.

## Deployment Target

- **Frontend (Vercel)**: Root `frontend`, Build `npm run build`, Output `dist`, SPA rewrite in [frontend/vercel.json](frontend/vercel.json).
- **Backend (Render)**: Root `backend`, Build `npm install`, Start `npm start`, Health `/api/health`. See [backend/README.md](backend/README.md).
- **AI Service (Render)**: Root `ai-service`, Build `pip install -r requirements.txt`, Start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, Health `/health`. See [ai-service/README.md](ai-service/README.md).
- **Database**: MongoDB Atlas (`MONGODB_URI`).
