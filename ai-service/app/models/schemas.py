from pydantic import BaseModel, Field


class PDFMetadata(BaseModel):
    page_count: int
    char_count: int
    word_count: int


class SkillEvidenceItem(BaseModel):
    skill: str
    matched_terms: list[str]


class ExtractSkillsResponse(BaseModel):
    success: bool = True
    skills: list[str]
    skill_evidence: list[SkillEvidenceItem]
    total_skills: int
    metadata: PDFMetadata


class RelatedSkillItem(BaseModel):
    required_skill: str
    related_resume_skills: list[str]
    reason: str


class RecommendationResponseItem(BaseModel):
    category: str
    title: str
    reason: str
    priority: str


class AnalyzeResponse(BaseModel):
    success: bool = True
    overall_match_score: float | None = Field(
        default=None,
        description="Weighted score: 0.60 * skill_coverage + 0.40 * semantic_similarity, or null if unavailable.",
    )
    overall_score_available: bool
    overall_score_note: str | None = None
    skill_coverage: float | None = None
    skill_coverage_available: bool
    skill_coverage_note: str | None = None
    semantic_similarity: float
    similarity_method_note: str
    matched_skills: list[str]
    missing_skills: list[str]
    related_skills: list[RelatedSkillItem]
    resume_skills: list[str]
    job_skills: list[str]
    total_required_skills: int
    total_matched_skills: int
    recommendations: list[RecommendationResponseItem]
    metadata: PDFMetadata
