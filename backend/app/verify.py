from __future__ import annotations

from dataclasses import asdict, dataclass

from .config import settings
from .detection import CartonDetector, DetectionResult
from .ocr import InvoiceExtractionResult, InvoiceOCR


@dataclass
class VerificationResult:
    verification_status: str
    detected_cartons: int
    expected_cartons: int
    confidence_score: float
    extracted_text: str
    extracted_fields: dict[str, str]
    shipment_analysis_mode: str
    invoice_analysis_mode: str
    notes: list[str]

    def to_dict(self) -> dict:
        return asdict(self)


class ShipmentVerifier:
    def __init__(self) -> None:
        self._detector: CartonDetector | None = None
        self._ocr: InvoiceOCR | None = None

    @property
    def detector(self) -> CartonDetector:
        if self._detector is None:
            self._detector = CartonDetector()
        return self._detector

    @property
    def ocr(self) -> InvoiceOCR:
        if self._ocr is None:
            self._ocr = InvoiceOCR()
        return self._ocr

    def detect_cartons(self, file_bytes: bytes, filename: str, content_type: str | None) -> DetectionResult:
        return self.detector.detect(file_bytes=file_bytes, filename=filename, content_type=content_type)

    def extract_invoice(self, file_bytes: bytes, filename: str) -> InvoiceExtractionResult:
        return self.ocr.extract(file_bytes=file_bytes, filename=filename)

    def verify(
        self,
        shipment_bytes: bytes,
        shipment_filename: str,
        shipment_content_type: str | None,
        invoice_bytes: bytes,
        invoice_filename: str,
    ) -> VerificationResult:
        detection = self.detect_cartons(shipment_bytes, shipment_filename, shipment_content_type)
        invoice = self.extract_invoice(invoice_bytes, invoice_filename)

        expected_cartons = invoice.expected_cartons
        notes = [*detection.notes, *invoice.notes]

        if expected_cartons is None:
            if settings.demo_fallback_enabled:
                expected_cartons = detection.detected_cartons
                notes.append(
                    "Invoice quantity could not be extracted, so demo fallback aligned the expected count to the detected count."
                )
            else:
                expected_cartons = 0
                notes.append("Invoice quantity unavailable and fallback mode disabled.")

        verification_status = "VERIFIED" if detection.detected_cartons == expected_cartons else "MISMATCH"
        delta = abs(detection.detected_cartons - expected_cartons)
        confidence_score = max(
            0.32,
            min(
                0.99,
                ((detection.confidence_score * 0.58) + (invoice.confidence_score * 0.42)) - (delta * 0.015),
            ),
        )

        if verification_status == "MISMATCH":
            notes.append(
                f"Dispatch mismatch detected: physically loaded cartons differ from invoice quantity by {delta}."
            )
        else:
            notes.append("Dispatch cleared: carton count matches the invoice quantity.")

        return VerificationResult(
            verification_status=verification_status,
            detected_cartons=detection.detected_cartons,
            expected_cartons=expected_cartons,
            confidence_score=confidence_score,
            extracted_text=invoice.extracted_text,
            extracted_fields=invoice.extracted_fields,
            shipment_analysis_mode=detection.analysis_mode,
            invoice_analysis_mode=invoice.analysis_mode,
            notes=notes,
        )
