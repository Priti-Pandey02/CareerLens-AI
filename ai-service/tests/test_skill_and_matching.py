from app.services.matching_service import (
    analyze_resume_against_job,
    compute_tfidf_similarity,
)
from app.services.recommendation_service import generate_recommendations
from app.services.skill_service import extract_skills


def test_skill_extraction_and_alias_normalization():
    text = (
        "Experienced with JS, TS, ML, sklearn, Postgres, GCP, and Node. "
        "Built RESTful APIs with FastAPI."
    )
    skills = extract_skills(text)
    assert "JavaScript" in skills
    assert "TypeScript" in skills
    assert "Machine Learning" in skills
    assert "Scikit-learn" in skills
    assert "PostgreSQL" in skills
    assert "Google Cloud" in skills
    assert "Node.js" in skills
    assert "REST API" in skills
    assert "FastAPI" in skills


def test_duplicate_skill_prevention():
    text = "JavaScript, JS, React, React.js, ReactJS, Python, Python"
    skills = extract_skills(text)
    assert skills.count("JavaScript") == 1
    assert skills.count("React") == 1
    assert skills.count("Python") == 1


def test_no_incorrect_substring_matches():
    text = "React, CSS, Docker, TypeScript, MongoDB, Django, Google Cloud, Scikit-learn"
    skills = extract_skills(text)
    # 'C' must not match inside CSS, React, Docker, TypeScript, Scikit-learn
    assert "C" not in skills
    # 'Java' must not match inside JavaScript (not even present here, or if JavaScript is present)
    assert "Java" not in skills
    # 'Go' must not match inside MongoDB, Django, Google Cloud
    assert "Go" not in skills

    js_only = extract_skills("Built frontend apps with JavaScript and TypeScript.")
    assert "Java" not in js_only
    assert "JavaScript" in js_only


def test_skill_coverage_and_overall_match_score():
    resume_text = "Backend developer skilled in Python, FastAPI, Docker, and Git."
    jd_text = "Looking for Python, FastAPI, PostgreSQL, and Docker."

    result = analyze_resume_against_job(resume_text, jd_text)

    assert result.total_required_skills == 4
    assert result.total_matched_skills == 3
    assert result.matched_skills == ["Python", "FastAPI", "Docker"]
    assert result.missing_skills == ["PostgreSQL"]
    assert result.skill_coverage_available is True
    assert result.skill_coverage == 75.0

    expected_overall = round((0.60 * 75.0) + (0.40 * result.semantic_similarity), 2)
    assert result.overall_score_available is True
    assert result.overall_match_score == expected_overall
    assert 0.0 <= result.semantic_similarity <= 100.0


def test_related_skills_not_counted_as_exact_matches():
    resume_text = "Built services using Express.js, MongoDB, and JavaScript."
    jd_text = "Required: Node.js, TypeScript, Express.js."

    result = analyze_resume_against_job(resume_text, jd_text)

    assert result.matched_skills == ["Express.js"]
    assert "Node.js" in result.missing_skills
    assert "TypeScript" in result.missing_skills
    assert result.total_matched_skills == 1
    assert result.skill_coverage == round((1 / 3) * 100, 2)

    related_required = {item.required_skill for item in result.related_skills}
    assert "Node.js" in related_required
    assert "TypeScript" in related_required


def test_job_description_without_recognized_skills_returns_unavailable_scores():
    resume_text = "Software engineer with Python and React experience."
    jd_text = "Seeking a collaborative team player with strong communication skills."

    result = analyze_resume_against_job(resume_text, jd_text)

    assert result.total_required_skills == 0
    assert result.skill_coverage_available is False
    assert result.skill_coverage is None
    assert result.overall_score_available is False
    assert result.overall_match_score is None
    assert result.skill_coverage_note is not None
    assert result.overall_score_note is not None


def test_tfidf_similarity_handles_empty_and_relevant_text():
    assert compute_tfidf_similarity("", "Python FastAPI") == 0.0
    assert compute_tfidf_similarity("the and or", "is a an") == 0.0

    high = compute_tfidf_similarity(
        "Python FastAPI REST API backend engineer with Docker",
        "Seeking Python FastAPI backend engineer for REST API and Docker",
    )
    low = compute_tfidf_similarity(
        "Python FastAPI REST API backend engineer with Docker",
        "Graphic designer specializing in print typography and illustration",
    )
    assert high > low
    assert 0.0 <= low <= 100.0
    assert 0.0 <= high <= 100.0


def test_recommendation_generation():
    resume_text = "Developer experienced in Python, Express.js, and Git."
    jd_text = "Need Python, Node.js, and Kubernetes."

    analysis = analyze_resume_against_job(resume_text, jd_text)
    recs = generate_recommendations(analysis)

    categories = {rec.category for rec in recs}
    assert "related_skill" in categories  # Express.js -> Node.js
    assert "missing_skill" in categories  # Kubernetes
    assert "matched_skill" in categories  # Python
    for rec in recs:
        assert rec.reason
        assert rec.title
