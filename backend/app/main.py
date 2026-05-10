from __future__ import annotations

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .schemas import DetectionResponse, HealthResponse, InvoiceResponse, VerificationResponse
from .verify import ShipmentVerifier

app = FastAPI(title=settings.app_name)
verifier = ShipmentVerifier()

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _safe_filename(upload_file: UploadFile) -> str:
    return upload_file.filename or "upload.bin"


@app.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(status="ok", environment=settings.environment)


@app.post("/detect-cartons", response_model=DetectionResponse)
async def detect_cartons(shipment_file: UploadFile = File(...)) -> DetectionResponse:
    try:
        file_bytes = await shipment_file.read()
        result = verifier.detect_cartons(file_bytes, _safe_filename(shipment_file), shipment_file.content_type)
        return DetectionResponse(
            detected_cartons=result.detected_cartons,
            confidence_score=result.confidence_score,
            analysis_mode=result.analysis_mode,
            notes=result.notes,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - boundary error handling
        raise HTTPException(status_code=500, detail=f"Carton detection failed: {exc}") from exc


@app.post("/extract-invoice", response_model=InvoiceResponse)
async def extract_invoice(invoice_file: UploadFile = File(...)) -> InvoiceResponse:
    try:
        file_bytes = await invoice_file.read()
        result = verifier.extract_invoice(file_bytes, _safe_filename(invoice_file))
        return InvoiceResponse(
            extracted_text=result.extracted_text,
            expected_cartons=result.expected_cartons,
            confidence_score=result.confidence_score,
            extracted_fields=result.extracted_fields,
            analysis_mode=result.analysis_mode,
            notes=result.notes,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail=f"Invoice OCR failed: {exc}") from exc


@app.post("/verify", response_model=VerificationResponse)
async def verify(
    shipment_file: UploadFile = File(...),
    invoice_file: UploadFile = File(...),
) -> VerificationResponse:
    try:
        shipment_bytes = await shipment_file.read()
        invoice_bytes = await invoice_file.read()
        result = verifier.verify(
            shipment_bytes=shipment_bytes,
            shipment_filename=_safe_filename(shipment_file),
            shipment_content_type=shipment_file.content_type,
            invoice_bytes=invoice_bytes,
            invoice_filename=_safe_filename(invoice_file),
        )
        return VerificationResponse(**result.to_dict())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail=f"Verification failed: {exc}") from exc

