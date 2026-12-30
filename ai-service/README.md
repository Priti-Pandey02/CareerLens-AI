# CareerLens AI — Python AI Service

FastAPI microservice for in-memory PDF resume parsing, skill normalization, TF-IDF cosine similarity, and explainable job matching.

## Implemented Capabilities

- **PDF Text Extraction (`app/services/pdf_service.py`)**: Validates PDF signature/type and max size (5 MB), extracts text in-memory with PyMuPDF (no permanent file storage), and handles blank/scanned/corrupted PDFs cleanly.
- **Skill Extraction & Normalization (`app/services/skill_service.py`)**: Boundary-safe regex extraction over an extensible skill dictionary with alias normalization (e.g., `JS` → `JavaScript`, `ML` → `Machine Learning`), deduplication, and explicit textual evidence.
- **Matching & Scoring (`app/services/matching_service.py`)**: Computes matched/missing/related skills, skill coverage (`(matched / total_required) * 100`), baseline lexical similarity (`TfidfVectorizer` + `cosine_similarity`), and overall match score (`0.60 * skill_coverage + 0.40 * semantic_similarity`).
- **Explainable Recommendations (`app/services/recommendation_service.py`)**: Generates evidence-grounded recommendations for missing, related, and matched skills plus phrasing alignment.

## API Endpoints

### `GET /health`
Returns service health status:
```json
{
  "success": true,
  "message": "CareerLens AI Python AI Service is running!"
}
```

### `POST /extract-skills`
Accepts multipart form-data with `resume` (PDF file, max 5 MB) and returns normalized skills, textual evidence, and PDF metadata.

```powershell
curl.exe -X POST "http://127.0.0.1:8000/extract-skills" `
  -F "resume=@path\to\resume.pdf"
```

### `POST /analyze`
Accepts multipart form-data with `resume` (PDF file, max 5 MB) and `job_description` (text), returning match score, skill coverage, semantic similarity, matched/missing/related skills, and recommendations.

```powershell
curl.exe -X POST "http://127.0.0.1:8000/analyze" `
  -F "resume=@path\to\resume.pdf" `
  -F "job_description=Looking for a Python FastAPI developer with Docker and PostgreSQL."
```

## Local Setup & Testing (Windows PowerShell)

```powershell
cd ai-service
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Run automated tests:

```powershell
cd ai-service
.\.venv\Scripts\python.exe -m pytest -v
```

## Render Deployment

- **Root Directory**: `ai-service`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path**: `/health`

### Environment Variables on Render
- `AI_SERVICE_API_KEY` — shared secret matching the Express backend (protects `/analyze` and `/extract-skills`)
- `CORS_ORIGINS` — allowed origins (e.g., your deployed backend/frontend URL)
- `LOG_LEVEL=info`
