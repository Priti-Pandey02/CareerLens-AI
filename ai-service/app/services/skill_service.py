from dataclasses import dataclass

from app.utils.text_utils import build_skill_pattern

# Canonical skill -> accepted textual aliases (all matched with boundary-safe regex).
# Add new skills or aliases here to extend coverage without changing extraction logic.
SKILL_DICTIONARY: dict[str, tuple[str, ...]] = {
    # Programming languages
    "Java": ("Java",),
    "Python": ("Python",),
    "C": ("C",),
    "C++": ("C++", "CPP"),
    "C#": ("C#", "C-Sharp"),
    "JavaScript": ("JavaScript", "JS"),
    "TypeScript": ("TypeScript", "TS"),
    "Go": ("Go", "Golang"),
    "SQL": ("SQL",),
    # Frontend
    "HTML": ("HTML", "HTML5"),
    "CSS": ("CSS", "CSS3"),
    "React": ("React", "React.js", "ReactJS"),
    "Angular": ("Angular", "AngularJS"),
    "Vue.js": ("Vue.js", "VueJS", "Vue"),
    "Next.js": ("Next.js", "NextJS"),
    "Tailwind CSS": ("Tailwind CSS", "TailwindCSS", "Tailwind"),
    "Bootstrap": ("Bootstrap",),
    # Backend
    "Node.js": ("Node.js", "NodeJS", "Node"),
    "Express.js": ("Express.js", "ExpressJS", "Express"),
    "FastAPI": ("FastAPI",),
    "Django": ("Django",),
    "Flask": ("Flask",),
    "Spring Boot": ("Spring Boot", "SpringBoot"),
    "REST API": ("REST API", "REST APIs", "RESTful API", "RESTful APIs"),
    "GraphQL": ("GraphQL",),
    # Databases
    "MongoDB": ("MongoDB", "Mongo"),
    "MySQL": ("MySQL",),
    "PostgreSQL": ("PostgreSQL", "Postgres"),
    "Redis": ("Redis",),
    "SQLite": ("SQLite",),
    # AI / ML
    "Machine Learning": ("Machine Learning", "ML"),
    "Deep Learning": ("Deep Learning", "DL"),
    "NLP": ("NLP", "Natural Language Processing"),
    "TensorFlow": ("TensorFlow",),
    "PyTorch": ("PyTorch",),
    "Scikit-learn": ("Scikit-learn", "scikit learn", "sklearn"),
    "Pandas": ("Pandas",),
    "NumPy": ("NumPy",),
    # Tools, Cloud & Software Engineering
    "Git": ("Git",),
    "GitHub": ("GitHub",),
    "Docker": ("Docker",),
    "Kubernetes": ("Kubernetes", "K8s"),
    "Linux": ("Linux",),
    "AWS": ("AWS", "Amazon Web Services"),
    "Azure": ("Azure", "Microsoft Azure"),
    "Google Cloud": ("Google Cloud", "GCP", "Google Cloud Platform"),
    "CI/CD": ("CI/CD", "CICD"),
    "Pytest": ("Pytest",),
    "Jest": ("Jest",),
}

# Defensible skill relationships for surfacing transferable/related skills.
# Related skills are NEVER counted as exact matches.
RELATED_SKILLS_MAP: dict[str, tuple[str, ...]] = {
    "JavaScript": ("TypeScript", "React", "Node.js", "Vue.js"),
    "TypeScript": ("JavaScript", "React", "Angular", "Next.js", "Node.js"),
    "Python": ("FastAPI", "Django", "Flask", "Machine Learning", "Scikit-learn", "Pytest"),
    "Java": ("Spring Boot",),
    "C": ("C++",),
    "C++": ("C",),
    "React": ("Next.js", "JavaScript", "TypeScript", "Tailwind CSS"),
    "Next.js": ("React", "TypeScript", "Node.js"),
    "Angular": ("TypeScript", "HTML", "CSS"),
    "Vue.js": ("JavaScript", "HTML", "CSS"),
    "Tailwind CSS": ("CSS", "Bootstrap"),
    "Bootstrap": ("CSS", "Tailwind CSS"),
    "Node.js": ("Express.js", "JavaScript", "TypeScript", "REST API"),
    "Express.js": ("Node.js", "REST API"),
    "FastAPI": ("Python", "REST API", "Flask", "Django"),
    "Django": ("Python", "Flask", "FastAPI", "PostgreSQL"),
    "Flask": ("Python", "FastAPI", "Django"),
    "Spring Boot": ("Java", "REST API"),
    "MongoDB": ("PostgreSQL", "MySQL", "Redis"),
    "MySQL": ("PostgreSQL", "SQL", "SQLite"),
    "PostgreSQL": ("MySQL", "SQL", "SQLite"),
    "SQL": ("PostgreSQL", "MySQL", "SQLite"),
    "Machine Learning": ("Deep Learning", "Scikit-learn", "NLP", "Python", "NumPy", "Pandas"),
    "Deep Learning": ("Machine Learning", "PyTorch", "TensorFlow"),
    "NLP": ("Machine Learning", "Scikit-learn", "Python"),
    "TensorFlow": ("PyTorch", "Deep Learning"),
    "PyTorch": ("TensorFlow", "Deep Learning"),
    "Scikit-learn": ("Machine Learning", "Python", "Pandas", "NumPy"),
    "Docker": ("Kubernetes", "Linux", "CI/CD"),
    "Kubernetes": ("Docker", "Linux", "AWS", "Azure", "Google Cloud"),
    "Git": ("GitHub", "CI/CD"),
    "GitHub": ("Git", "CI/CD"),
    "AWS": ("Azure", "Google Cloud", "Docker"),
    "Azure": ("AWS", "Google Cloud", "Docker"),
    "Google Cloud": ("AWS", "Azure", "Docker"),
    "Pytest": ("Python",),
    "Jest": ("JavaScript", "TypeScript", "React"),
}

_COMPILED_PATTERNS: dict[str, list[tuple[str, object]]] = {
    canonical: [(alias, build_skill_pattern(alias)) for alias in aliases]
    for canonical, aliases in SKILL_DICTIONARY.items()
}


@dataclass(frozen=True)
class ExtractedSkillEvidence:
    """Represents a canonical skill backed by explicit textual evidence."""

    skill: str
    matched_terms: tuple[str, ...]


def extract_skills_with_evidence(text: str) -> list[ExtractedSkillEvidence]:
    """Extract and normalize canonical skills from text, preserving matched aliases."""
    if not text or not text.strip():
        return []

    results: list[ExtractedSkillEvidence] = []
    for canonical, alias_patterns in _COMPILED_PATTERNS.items():
        matched_terms: list[str] = []
        for alias, pattern in alias_patterns:
            match = pattern.search(text)
            if match:
                matched_terms.append(match.group(0))

        if matched_terms:
            # Deduplicate matched surface forms while preserving order.
            unique_terms = tuple(dict.fromkeys(matched_terms))
            results.append(
                ExtractedSkillEvidence(skill=canonical, matched_terms=unique_terms)
            )

    return results


def extract_skills(text: str) -> list[str]:
    """Return a deduplicated list of canonical skills extracted from text."""
    return [item.skill for item in extract_skills_with_evidence(text)]
