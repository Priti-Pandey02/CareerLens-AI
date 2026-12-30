import hmac
import os

from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, UploadFile, status

from app.models.schemas import (
    AnalyzeResponse,
    ExtractSkillsResponse,
    PDFMetadata,
    RecommendationResponseItem,
    RelatedSkillItem,
    SkillEvidenceItem,
)
from app.services.matching_service import analyze_resume_against_job
from app.services.pdf_service import (
    PDFExtractionError,
    PDFExtractionResult,
    PDFValidationError,
    extract_text_from_pdf_bytes,
)
from app.services.recommendation_service import generate_recommendations
from app.services.skill_service import extract_skills_with_evidence

router = APIRouter(tags=["Analysis"])


def _verify_service_api_key(
    x_api_key: str | None = Header(default=None, alias="X-API-Key"),
) -> None:
    """Enforce X-API-Key when AI_SERVICE_API_KEY is configured."""
    expected_key = os.getenv("AI_SERVICE_API_KEY", "").strip()
    if not expected_key:
        return
    if not x_api_key or not hmac.compare_digest(x_api_key, expected_key):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unauthorized AI service request.",
        )


async def _read_and_extract_pdf(resume: UploadFile) -> PDFExtractionResult:
    """Read an uploaded PDF into memory and extract text safely."""
    file_bytes = await resume.read()
    try:
        return extract_text_from_pdf_bytes(
            file_bytes=file_bytes,
            filename=resume.filename,
            content_type=resume.content_type,
        )
    except PDFValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except PDFExtractionError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=str(exc),
        ) from exc


@router.post(
    "/extract-skills",
    response_model=ExtractSkillsResponse,
    dependencies=[Depends(_verify_service_api_key)],
)
async def extract_skills_endpoint(
    resume: UploadFile = File(..., description="Resume PDF file (max 5 MB)."),
) -> ExtractSkillsResponse:
    """Extract and normalize technical skills from an uploaded PDF resume."""
    extraction = await _read_and_extract_pdf(resume)
    evidence = extract_skills_with_evidence(extraction.text)

    return ExtractSkillsResponse(
        success=True,
        skills=[item.skill for item in evidence],
        skill_evidence=[
            SkillEvidenceItem(skill=item.skill, matched_terms=list(item.matched_terms))
            for item in evidence
        ],
        total_skills=len(evidence),
        metadata=PDFMetadata(
            page_count=extraction.page_count,
            char_count=extraction.char_count,
            word_count=extraction.word_count,
        ),
    )


@router.post(
    "/analyze",
    response_model=AnalyzeResponse,
    dependencies=[Depends(_verify_service_api_key)],
)
async def analyze_endpoint(
    resume: UploadFile = File(..., description="Resume PDF file (max 5 MB)."),
    job_description: str = Form(..., description="Target job description text."),
) -> AnalyzeResponse:
    """Analyze a PDF resume against a job description."""
    if not job_description or not job_description.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Job description text must not be empty.",
        )

    extraction = await _read_and_extract_pdf(resume)
    analysis = analyze_resume_against_job(
        resume_text=extraction.text,
        job_description=job_description,
    )
    recommendations = generate_recommendations(analysis)

    return AnalyzeResponse(
        success=True,
        overall_match_score=analysis.overall_match_score,
        overall_score_available=analysis.overall_score_available,
        overall_score_note=analysis.overall_score_note,
        skill_coverage=analysis.skill_coverage,
        skill_coverage_available=analysis.skill_coverage_available,
        skill_coverage_note=analysis.skill_coverage_note,
        semantic_similarity=analysis.semantic_similarity,
        similarity_method_note=analysis.similarity_method_note,
        matched_skills=analysis.matched_skills,
        missing_skills=analysis.missing_skills,
        related_skills=[
            RelatedSkillItem(
                required_skill=item.required_skill,
                related_resume_skills=item.related_resume_skills,
                reason=item.reason,
            )
            for item in analysis.related_skills
        ],
        resume_skills=analysis.resume_skills,
        job_skills=analysis.job_skills,
        total_required_skills=analysis.total_required_skills,
        total_matched_skills=analysis.total_matched_skills,
        recommendations=[
            RecommendationResponseItem(
                category=rec.category,
                title=rec.title,
                reason=rec.reason,
                priority=rec.priority,
            )
            for rec in recommendations
        ],
        metadata=PDFMetadata(
            page_count=extraction.page_count,
            char_count=extraction.char_count,
            word_count=extraction.word_count,
        ),
    )
