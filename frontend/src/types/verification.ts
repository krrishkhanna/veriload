export type VerificationStatus = "VERIFIED" | "MISMATCH";
export type OperationalStatus =
  | "VERIFIED"
  | "MISMATCH"
  | "MANUAL REVIEW REQUIRED"
  | "CAMERA OBSTRUCTED"
  | "OCR CONFIDENCE LOW";

export interface DispatchMetadata {
  dispatch_ref: string;
  dock_lane: string;
  vehicle_id: string;
  operator: string;
  verification_time: string;
  site: string;
}

export interface EventLogEntry {
  time: string;
  message: string;
  tone: "info" | "success" | "warning" | "danger";
}

export interface DetectionResponse {
  detected_cartons: number;
  confidence_score: number;
  analysis_mode: string;
  notes: string[];
}

export interface InvoiceResponse {
  extracted_text: string;
  expected_cartons: number | null;
  confidence_score: number;
  extracted_fields: Record<string, string>;
  analysis_mode: string;
  notes: string[];
}

export interface VerificationResponse {
  verification_status: VerificationStatus;
  detected_cartons: number;
  expected_cartons: number;
  confidence_score: number;
  extracted_text: string;
  extracted_fields: Record<string, string>;
  shipment_analysis_mode: string;
  invoice_analysis_mode: string;
  notes: string[];
  operational_status?: OperationalStatus;
  recommended_action?: string;
  difference?: number;
  dispatch_metadata?: DispatchMetadata;
  event_log?: EventLogEntry[];
}

export interface UploadPreview {
  file: File | null;
  previewUrl: string | null;
}
