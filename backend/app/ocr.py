from __future__ import annotations

import importlib
import re
from dataclasses import dataclass
from typing import Any

import numpy as np

try:
    import cv2
except ImportError as exc:  # pragma: no cover
    raise RuntimeError("OpenCV is required for VeriLoad OCR preprocessing.") from exc

QUANTITY_PATTERNS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"(?:qty|quantity)\s*[:\-]?\s*(\d{1,4})", re.IGNORECASE), "qty"),
    (re.compile(r"(?:boxes?|cartons?|packages?)\s*[:\-]?\s*(\d{1,4})", re.IGNORECASE), "boxes"),
    (re.compile(r"(?:total\s+boxes?|total\s+cartons?|total)\s*[:\-]?\s*(\d{1,4})", re.IGNORECASE), "total"),
    (re.compile(r"(\d{1,4})\s*(?:boxes?|cartons?|packages?|pcs|units?)", re.IGNORECASE), "units"),
]


@dataclass
class InvoiceExtractionResult:
    extracted_text: str
    expected_cartons: int | None
    confidence_score: float
    extracted_fields: dict[str, str]
    analysis_mode: str
    notes: list[str]


class InvoiceOCR:
    def __init__(self) -> None:
        self._reader: Any | None = None
        self._pytesseract: Any | None = None
        self._engine_note: str | None = None
        self._runtime_notes: list[str] = []

        easyocr_module = self._optional_import("easyocr")
        pytesseract_module = self._optional_import("pytesseract")

        if easyocr_module is not None:
            try:
                self._reader = easyocr_module.Reader(["en"], gpu=False)
                self._engine_note = "EasyOCR initialized for invoice text extraction."
            except Exception:
                self._reader = None
                self._engine_note = "EasyOCR could not initialize locally; using the next available OCR fallback."
        if self._reader is None and pytesseract_module is not None:
            self._pytesseract = pytesseract_module
            self._engine_note = "EasyOCR unavailable; using Tesseract OCR fallback."
        if self._reader is None and self._pytesseract is None:
            self._engine_note = "No OCR engine available; using demo-safe filename heuristics."

    def extract(self, file_bytes: bytes, filename: str) -> InvoiceExtractionResult:
        self._runtime_notes = []
        image = self._decode_image(file_bytes)
        extracted_text = self._run_ocr(image).strip()
        fields, quantity, parse_notes = self._parse_fields(extracted_text, filename)
        notes = [self._engine_note] if self._engine_note else []
        notes.extend(self._runtime_notes)
        notes.extend(parse_notes)

        if quantity is None and filename:
            filename_quantity = self._quantity_from_filename(filename)
            if filename_quantity is not None:
                quantity = filename_quantity
                fields["filename_hint"] = str(filename_quantity)
                notes.append("Quantity recovered from invoice filename because OCR could not find a numeric carton field.")

        confidence = 0.88 if self._reader is not None else 0.74 if self._pytesseract is not None else 0.45
        if quantity is None:
            confidence = max(0.32, confidence - 0.28)

        return InvoiceExtractionResult(
            extracted_text=extracted_text,
            expected_cartons=quantity,
            confidence_score=confidence,
            extracted_fields=fields,
            analysis_mode="easyocr" if self._reader is not None else "tesseract" if self._pytesseract is not None else "demo-fallback",
            notes=notes,
        )

    def _optional_import(self, module_name: str) -> Any | None:
        try:
            return importlib.import_module(module_name)
        except ImportError:
            return None

    def _decode_image(self, file_bytes: bytes) -> np.ndarray:
        np_buffer = np.frombuffer(file_bytes, dtype=np.uint8)
        image = cv2.imdecode(np_buffer, cv2.IMREAD_COLOR)
        if image is None:
            raise ValueError("Uploaded invoice image could not be decoded.")
        return image

    def _run_ocr(self, image: np.ndarray) -> str:
        prepared = self._preprocess(image)
        if self._reader is not None:
            try:
                lines = self._reader.readtext(prepared, detail=0, paragraph=True)
                return "\n".join(line.strip() for line in lines if line.strip())
            except Exception:
                self._runtime_notes.append("EasyOCR failed at runtime; falling back to the next available extraction path.")

        if self._pytesseract is not None:
            try:
                return self._pytesseract.image_to_string(prepared)
            except Exception:
                self._runtime_notes.append("Tesseract runtime was unavailable; invoice quantity fallback heuristics were used.")

        return ""

    def _preprocess(self, image: np.ndarray) -> np.ndarray:
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        denoised = cv2.bilateralFilter(gray, 9, 75, 75)
        _, thresholded = cv2.threshold(denoised, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        return thresholded

    def _parse_fields(self, text: str, filename: str) -> tuple[dict[str, str], int | None, list[str]]:
        fields: dict[str, str] = {}
        notes: list[str] = []

        if not text.strip():
            notes.append("OCR returned no invoice text; attempting fallback quantity inference.")
            return fields, None, notes

        compact_text = re.sub(r"[|]", " ", text)
        for pattern, field_name in QUANTITY_PATTERNS:
            match = pattern.search(compact_text)
            if match:
                value = match.group(1)
                fields[field_name] = value
                notes.append(f"Parsed invoice carton quantity from the '{field_name}' field.")
                return fields, int(value), notes

        numeric_tokens = [int(value) for value in re.findall(r"\b\d{1,4}\b", compact_text)]
        if numeric_tokens:
            likely_quantity = min(max(numeric_tokens), 9999)
            fields["best_guess"] = str(likely_quantity)
            notes.append("Using best-guess numeric quantity because no explicit Qty/Boxes field was found.")
            return fields, likely_quantity, notes

        notes.append(f"No invoice quantity fields matched in {filename}.")
        return fields, None, notes

    def _quantity_from_filename(self, filename: str) -> int | None:
        matches = re.findall(r"(\d{1,4})", filename)
        if not matches:
            return None
        return int(matches[-1])
