from dataclasses import dataclass

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.services.skill_service import RELATED_SKILLS_MAP, extract_skills_with_evidence

SKILL_COVERAGE_WEIGHT = 0.60
SEMANTIC_SIMILARITY_WEIGHT = 0.40

SIMILARITY_METHOD_NOTE = (
    "Baseline lexical similarity computed using scikit-learn TfidfVectorizer "
    "and cosine similarity. This is a lexical overlap method, not an "
    "embedding-based model and not a validated prediction of hiring success."
)


@dataclass(frozen=True)
class RelatedSkillMatch:
    """Represents a missing required skill bridged by related resume skills."""

    required_skill: str
    related_resume_skills: list[str]
    reason: str


@dataclass(frozen=True)
class MatchAnalysisResult:
    """Complete structured comparison between a resume and job description."""

    resume_skills: list[str]
    job_skills: list[str]
    matched_skills: list[str]
    missing_skills: list[str]
    related_skills: list[RelatedSkillMatch]
    total_required_skills: int
    total_matched_skills: int
    skill_coverage: float | None
    skill_coverage_available: bool
    skill_coverage_note: str | None
    semantic_similarity: float
    similarity_method_note: str
    overall_match_score: float | None
    overall_score_available: bool
    overall_score_note: str | None


def compute_tfidf_similarity(resume_text: str, job_description: str) -> float:
    """Compute baseline lexical similarity (0-100) using TF-IDF and cosine similarity."""
    if not resume_text or not resume_text.strip():
        return 0.0
    if not job_description or not job_description.strip():
        return 0.0

    vectorizer = TfidfVectorizer(stop_words="english")
    try:
        tfidf_matrix = vectorizer.fit_transform([resume_text, job_description])
    except ValueError:
        # Occurs when both documents contain only stop words or no valid tokens.
        return 0.0

    similarity = float(cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0])
    clamped = max(0.0, min(1.0, similarity))
    return round(clamped * 100, 2)


def _find_related_skills(
    missing_skills: list[str], resume_skills_set: set[str]
) -> list[RelatedSkillMatch]:
    """Identify defensible related skills in the resume for missing JD skills."""
    related_matches: list[RelatedSkillMatch] = []

    for missing in missing_skills:
        candidates = RELATED_SKILLS_MAP.get(missing, ())
        supporting = [skill for skill in candidates if skill in resume_skills_set]
        if supporting:
            joined = ", ".join(supporting)
            related_matches.append(
                RelatedSkillMatch(
                    required_skill=missing,
                    related_resume_skills=supporting,
                    reason=(
                        f"Your resume shows {joined}, which is closely related to "
                        f"the required skill {missing}."
                    ),
                )
            )

    return related_matches


def analyze_resume_against_job(
    resume_text: str, job_description: str
) -> MatchAnalysisResult:
    """Run skill matching, coverage, TF-IDF similarity, and overall scoring."""
    resume_evidence = extract_skills_with_evidence(resume_text)
    job_evidence = extract_skills_with_evidence(job_description)

    resume_skills = [item.skill for item in resume_evidence]
    job_skills = [item.skill for item in job_evidence]

    resume_skills_set = set(resume_skills)
    matched_skills = [skill for skill in job_skills if skill in resume_skills_set]
    missing_skills = [skill for skill in job_skills if skill not in resume_skills_set]
    related_skills = _find_related_skills(missing_skills, resume_skills_set)

    total_required_skills = len(job_skills)
    total_matched_skills = len(matched_skills)

    if total_required_skills == 0:
        skill_coverage = None
        skill_coverage_available = False
        skill_coverage_note = (
            "Skill coverage is unavailable because no recognized technical skills "
            "were detected in the job description."
        )
    else:
        skill_coverage = round(
            (total_matched_skills / total_required_skills) * 100, 2
        )
        skill_coverage_available = True
        skill_coverage_note = None

    semantic_similarity = compute_tfidf_similarity(resume_text, job_description)

    if skill_coverage is None:
        overall_match_score = None
        overall_score_available = False
        overall_score_note = (
            "Overall match score is unavailable because skill coverage could not "
            "be calculated without recognized job description skills."
        )
    else:
        overall_match_score = round(
            (SKILL_COVERAGE_WEIGHT * skill_coverage)
            + (SEMANTIC_SIMILARITY_WEIGHT * semantic_similarity),
            2,
        )
        overall_score_available = True
        overall_score_note = None

    return MatchAnalysisResult(
        resume_skills=resume_skills,
        job_skills=job_skills,
        matched_skills=matched_skills,
        missing_skills=missing_skills,
        related_skills=related_skills,
        total_required_skills=total_required_skills,
        total_matched_skills=total_matched_skills,
        skill_coverage=skill_coverage,
        skill_coverage_available=skill_coverage_available,
        skill_coverage_note=skill_coverage_note,
        semantic_similarity=semantic_similarity,
        similarity_method_note=SIMILARITY_METHOD_NOTE,
        overall_match_score=overall_match_score,
        overall_score_available=overall_score_available,
        overall_score_note=overall_score_note,
    )
