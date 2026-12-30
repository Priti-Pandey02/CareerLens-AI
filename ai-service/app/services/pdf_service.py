from dataclasses import dataclass

import pymupdf

from app.utils.text_utils import normalize_whitespace

MAX_PDF_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
PDF_MAGIC_HEADER = b"%PDF-"


class PDFValidationError(ValueError):
    """Raised when an uploaded file fails PDF type, size, or format validation."""


class PDFExtractionError(ValueError):
    """Raised when a valid PDF yields no extractable text (e.g. empty or scanned)."""


@dataclass(frozen=True)
class PDFExtractionResult:
    """Extracted text and safe, non-PII metadata from an in-memory PDF."""

    text: str
    page_count: int
    char_count: int
    word_count: int


def extract_text_from_pdf_bytes(
    file_bytes: bytes,
    filename: str | None = None,
    content_type: str | None = None,
) -> PDFExtractionResult:
    """Validate and extract text from PDF bytes in memory using PyMuPDF.

    Never writes the uploaded file to disk and never logs personal resume text.
    """
    if filename is not None and not filename.lower().endswith(".pdf"):
        raise PDFValidationError("Only PDF files (.pdf) are supported.")

    if content_type is not None and content_type not in (
        "application/pdf",
        "application/x-pdf",
        "application/octet-stream",
    ):
        raise PDFValidationError(
            "Invalid content type. Only application/pdf files are accepted."
        )

    if not file_bytes:
        raise PDFValidationError("Uploaded PDF file is empty (0 bytes).")

    if len(file_bytes) > MAX_PDF_SIZE_BYTES:
        raise PDFValidationError("PDF file exceeds the maximum allowed size of 5 MB.")

    if not file_bytes.lstrip().startswith(PDF_MAGIC_HEADER):
        raise PDFValidationError("Invalid PDF file signature.")

    try:
        doc = pymupdf.open(stream=file_bytes, filetype="pdf")
    except Exception as exc:
        raise PDFValidationError("Corrupted or unreadable PDF file.") from exc

    try:
        page_count = doc.page_count
        if page_count == 0:
            raise PDFExtractionError("The uploaded PDF contains no pages.")

        page_texts: list[str] = []
        for page in doc:
            extracted = page.get_text("text") or ""
            if extracted.strip():
                page_texts.append(extracted)
    finally:
        doc.close()

    combined_text = normalize_whitespace("\n".join(page_texts))
    if not combined_text:
        raise PDFExtractionError(
            "No selectable text could be extracted from the PDF. "
            "Scanned or image-only PDFs are not supported without OCR."
        )

    return PDFExtractionResult(
        text=combined_text,
        page_count=page_count,
        char_count=len(combined_text),
        word_count=len(combined_text.split()),
    )
