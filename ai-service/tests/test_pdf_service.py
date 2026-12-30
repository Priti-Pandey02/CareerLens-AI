import pymupdf
import pytest

from app.services.pdf_service import (
    MAX_PDF_SIZE_BYTES,
    PDFExtractionError,
    PDFValidationError,
    extract_text_from_pdf_bytes,
)


def _make_pdf_bytes(text: str | None = None) -> bytes:
    """Create an in-memory PDF document using PyMuPDF."""
    doc = pymupdf.open()
    page = doc.new_page()
    if text:
        page.insert_text((72, 72), text)
    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


def test_valid_pdf_extraction():
    pdf_bytes = _make_pdf_bytes("Synthetic Candidate\nSkills: Python, FastAPI, Docker")
    result = extract_text_from_pdf_bytes(
        file_bytes=pdf_bytes,
        filename="sample_resume.pdf",
        content_type="application/pdf",
    )
    assert result.page_count == 1
    assert "Python" in result.text
    assert "FastAPI" in result.text
    assert result.word_count > 0
    assert result.char_count == len(result.text)


def test_invalid_pdf_extension_rejected():
    pdf_bytes = _make_pdf_bytes("Hello")
    with pytest.raises(PDFValidationError, match="Only PDF files"):
        extract_text_from_pdf_bytes(file_bytes=pdf_bytes, filename="resume.docx")


def test_corrupted_pdf_bytes_rejected():
    with pytest.raises(PDFValidationError):
        extract_text_from_pdf_bytes(
            file_bytes=b"not a real pdf file",
            filename="broken.pdf",
            content_type="application/pdf",
        )


def test_oversized_pdf_rejected():
    oversized = b"%PDF-1.4\n" + (b"0" * (MAX_PDF_SIZE_BYTES + 1))
    with pytest.raises(PDFValidationError, match="5 MB"):
        extract_text_from_pdf_bytes(file_bytes=oversized, filename="large.pdf")


def test_empty_blank_pdf_raises_extraction_error():
    blank_pdf = _make_pdf_bytes(text=None)
    with pytest.raises(PDFExtractionError, match="No selectable text"):
        extract_text_from_pdf_bytes(
            file_bytes=blank_pdf,
            filename="blank.pdf",
            content_type="application/pdf",
        )
