import pymupdf
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def _create_in_memory_pdf(text: str | None) -> bytes:
    doc = pymupdf.open()
    page = doc.new_page()
    if text:
        page.insert_text((72, 72), text)
    data = doc.tobytes()
    doc.close()
    return data


def test_health_endpoint_preserved():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {
        "success": True,
        "message": "CareerLens AI Python AI Service is running!",
    }


def test_extract_skills_endpoint():
    pdf_bytes = _create_in_memory_pdf(
        "Synthetic Resume\nSkills: Python, JS, React, Docker, ML"
    )
    response = client.post(
        "/extract-skills",
        files={"resume": ("resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["success"] is True
    assert "Python" in payload["skills"]
    assert "JavaScript" in payload["skills"]
    assert "React" in payload["skills"]
    assert "Docker" in payload["skills"]
    assert "Machine Learning" in payload["skills"]
    assert payload["total_skills"] == len(payload["skills"])
    assert payload["metadata"]["page_count"] == 1


def test_analyze_endpoint_success():
    pdf_bytes = _create_in_memory_pdf(
        "Synthetic Resume\nSkills: Python, FastAPI, Docker, Git"
    )
    response = client.post(
        "/analyze",
        files={"resume": ("resume.pdf", pdf_bytes, "application/pdf")},
        data={
            "job_description": "Hiring Backend Engineer with Python, FastAPI, PostgreSQL, and Docker."
        },
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["success"] is True
    assert payload["skill_coverage_available"] is True
    assert payload["overall_score_available"] is True
    assert payload["skill_coverage"] == 75.0
    assert payload["matched_skills"] == ["Python", "FastAPI", "Docker"]
    assert payload["missing_skills"] == ["PostgreSQL"]
    assert isinstance(payload["semantic_similarity"], float)
    assert "TfidfVectorizer" in payload["similarity_method_note"]
    assert len(payload["recommendations"]) > 0
    assert payload["metadata"]["page_count"] == 1


def test_analyze_endpoint_rejects_blank_job_description():
    pdf_bytes = _create_in_memory_pdf("Python developer")
    response = client.post(
        "/analyze",
        files={"resume": ("resume.pdf", pdf_bytes, "application/pdf")},
        data={"job_description": "   "},
    )
    assert response.status_code == 400


def test_extract_skills_rejects_empty_pdf():
    blank_pdf = _create_in_memory_pdf(None)
    response = client.post(
        "/extract-skills",
        files={"resume": ("blank.pdf", blank_pdf, "application/pdf")},
    )
    assert response.status_code == 422


def test_extract_skills_rejects_zero_byte_pdf():
    response = client.post(
        "/extract-skills",
        files={"resume": ("empty.pdf", b"", "application/pdf")},
    )
    assert response.status_code == 400


def test_analyze_rejects_corrupted_pdf():
    response = client.post(
        "/analyze",
        files={"resume": ("bad.pdf", b"corrupted", "application/pdf")},
        data={"job_description": "Python FastAPI"},
    )
    assert response.status_code == 400


def test_analyze_returns_null_scores_when_jd_has_no_recognized_skills():
    pdf_bytes = _create_in_memory_pdf("Python, FastAPI, Docker")
    response = client.post(
        "/analyze",
        files={"resume": ("resume.pdf", pdf_bytes, "application/pdf")},
        data={"job_description": "Looking for a motivated team player with strong communication."},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["skill_coverage_available"] is False
    assert payload["skill_coverage"] is None
    assert payload["overall_score_available"] is False
    assert payload["overall_match_score"] is None
