from __future__ import annotations

from pydantic import BaseModel, Field


class DetectionResponse(BaseModel):
    detected_cartons: int = Field(..., ge=0)
    confidence_score: float = Field(..., ge=0.0, le=1.0)
    analysis_mode: str
    notes: list[str]


class InvoiceResponse(BaseModel):
    extracted_text: str
    expected_cartons: int | None = Field(default=None, ge=0)
    confidence_score: float = Field(..., ge=0.0, le=1.0)
    extracted_fields: dict[str, str]
    analysis_mode: str
    notes: list[str]


class VerificationResponse(BaseModel):
    verification_status: str
    detected_cartons: int = Field(..., ge=0)
    expected_cartons: int = Field(..., ge=0)
    confidence_score: float = Field(..., ge=0.0, le=1.0)
    extracted_text: str
    extracted_fields: dict[str, str]
    shipment_analysis_mode: str
    invoice_analysis_mode: str
    notes: list[str]


class HealthResponse(BaseModel):
    status: str
    environment: str

