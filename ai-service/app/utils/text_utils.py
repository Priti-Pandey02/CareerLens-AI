import re


def normalize_whitespace(text: str) -> str:
    """Collapse consecutive whitespace characters into single spaces."""
    if not text:
        return ""
    return re.sub(r"\s+", " ", text).strip()


def build_skill_pattern(term: str) -> re.Pattern[str]:
    """Build a boundary-safe regex pattern for matching a skill term or alias.

    Uses negative lookarounds on identifier/operator characters so short tokens
    like 'C' do not match inside 'C++', 'CSS', 'React', or 'Objective-C', while
    still allowing trailing sentence punctuation such as 'Docker.' or 'Node.'.
    """
    escaped = re.escape(term)
    return re.compile(
        rf"(?<![A-Za-z0-9_+#.-]){escaped}(?![A-Za-z0-9_+#-])(?!\.[A-Za-z0-9_])",
        re.IGNORECASE,
    )
