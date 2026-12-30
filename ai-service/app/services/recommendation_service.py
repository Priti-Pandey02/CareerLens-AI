from dataclasses import dataclass

from app.services.matching_service import MatchAnalysisResult


@dataclass(frozen=True)
class RecommendationItem:
    """Explainable, evidence-backed recommendation for resume improvement."""

    category: str
    title: str
    reason: str
    priority: str


def generate_recommendations(analysis: MatchAnalysisResult) -> list[RecommendationItem]:
    """Generate actionable recommendations grounded strictly in analysis evidence."""
    recommendations: list[RecommendationItem] = []

    if not analysis.skill_coverage_available:
        recommendations.append(
            RecommendationItem(
                category="input_quality",
                title="Provide a more detailed technical job description",
                reason=(
                    "No recognized technical skills were found in the job description, "
                    "so skill coverage and overall match score could not be computed."
                ),
                priority="high",
            )
        )
        return recommendations

    related_by_required = {
        item.required_skill: item for item in analysis.related_skills
    }

    # 1. Related skills to strengthen (transferable foundation already exists)
    for related in analysis.related_skills:
        joined = ", ".join(related.related_resume_skills)
        recommendations.append(
            RecommendationItem(
                category="related_skill",
                title=f"Bridge {joined} experience to {related.required_skill}",
                reason=(
                    f"The job description requests {related.required_skill}. "
                    f"Your resume already includes {joined}, making {related.required_skill} "
                    "a practical next skill to learn or demonstrate."
                ),
                priority="high",
            )
        )

    # 2. Missing skills without a direct related skill in the resume
    unbridged_missing = [
        skill for skill in analysis.missing_skills if skill not in related_by_required
    ]
    if unbridged_missing:
        skills_list = ", ".join(unbridged_missing)
        recommendations.append(
            RecommendationItem(
                category="missing_skill",
                title=f"Build foundational skills in: {skills_list}",
                reason=(
                    f"These skills appear in the job description ({skills_list}) "
                    "but were not detected in your resume text."
                ),
                priority="high",
            )
        )

    # 3. Matched skills to highlight
    if analysis.matched_skills:
        matched_list = ", ".join(analysis.matched_skills)
        recommendations.append(
            RecommendationItem(
                category="matched_skill",
                title=f"Highlight your proven {matched_list} experience",
                reason=(
                    f"Your resume already matches {analysis.total_matched_skills} of "
                    f"{analysis.total_required_skills} required skills ({matched_list}). "
                    "Emphasizing measurable project outcomes using these skills "
                    "strengthens role alignment without adding unverified claims."
                ),
                priority="medium",
            )
        )

    # 4. Lexical alignment feedback based on TF-IDF similarity
    if analysis.semantic_similarity < 35.0:
        recommendations.append(
            RecommendationItem(
                category="resume_alignment",
                title="Align resume phrasing with the target role's terminology",
                reason=(
                    f"The baseline TF-IDF lexical similarity is {analysis.semantic_similarity}%. "
                    "Where genuinely applicable to your real experience, incorporate "
                    "specific domain terms and responsibilities from the job description."
                ),
                priority="medium",
            )
        )

    return recommendations
