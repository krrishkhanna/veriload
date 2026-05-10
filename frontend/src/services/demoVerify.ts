import type { VerificationResponse } from "../types/verification";
import { normalizeVerificationResult } from "./normalizeVerification";

function parseCountFromFilename(file: File, fallback: number) {
  const matches = file.name.match(/\d{1,4}/g);
  if (!matches?.length) {
    return fallback;
  }

  const lastValue = Number(matches[matches.length - 1]);
  return Number.isFinite(lastValue) ? lastValue : fallback;
}

function inferDetectedCartons(shipmentFile: File, expectedCartons: number) {
  const filename = shipmentFile.name.toLowerCase();
  const hinted = parseCountFromFilename(shipmentFile, expectedCartons);

  if (filename.includes("mismatch") || filename.includes("extra") || filename.includes("over")) {
    return hinted + 1;
  }

  if (filename.includes("short") || filename.includes("less") || filename.includes("under")) {
    return Math.max(hinted - 1, 0);
  }

  return hinted;
}

export async function demoVerify(shipmentFile: File, invoiceFile: File): Promise<VerificationResponse> {
  const expectedCartons = parseCountFromFilename(invoiceFile, 28);
  const detectedCartons = inferDetectedCartons(shipmentFile, expectedCartons);
  const difference = detectedCartons - expectedCartons;
  const verified = difference === 0;
  const shipmentName = shipmentFile.name.toLowerCase();
  const forceLowConfidence = shipmentName.includes("blur") || shipmentName.includes("dark");
  const forceObstructed = shipmentName.includes("blocked") || shipmentName.includes("obstructed");
  const forceManualReview = shipmentName.includes("review");
  const forceOcrLow = invoiceFile.name.toLowerCase().includes("ocr-low");

  const confidence = forceObstructed
    ? 0.41
    : forceManualReview || forceLowConfidence || forceOcrLow
      ? 0.52
      : verified
        ? 0.88
        : 0.79;

  return normalizeVerificationResult({
    verification_status: verified ? "VERIFIED" : "MISMATCH",
    detected_cartons: detectedCartons,
    expected_cartons: expectedCartons,
    confidence_score: confidence,
    extracted_text: [
      "Dispatch Manifest",
      `Source file: ${invoiceFile.name}`,
      `Qty: ${expectedCartons}`,
      `Boxes: ${expectedCartons}`,
      "Mode: client-side demo fallback",
    ].join("\n"),
    extracted_fields: {
      qty: String(expectedCartons),
      boxes: String(expectedCartons),
      source_file: invoiceFile.name,
    },
    shipment_analysis_mode: forceObstructed ? "fallback-vision" : "demo-preview",
    invoice_analysis_mode: forceOcrLow ? "demo-preview" : "tesseract",
    notes: [
      "Frontend demo fallback was used because the verification API was unavailable in the current environment.",
      forceObstructed
        ? "Shipment media quality suggests the dock camera view may be obstructed."
        : "Uploads, previews, and verification states remain interactive so the product can still be reviewed end to end.",
      forceManualReview || forceLowConfidence || forceOcrLow
        ? "Confidence threshold not met. Manual validation path has been prepared."
        : verified
          ? "Demo result shows a cleared outbound dispatch packet."
          : "Demo result shows a carton mismatch so dispatch review is required.",
    ],
  }, shipmentFile.name, invoiceFile.name);
}
