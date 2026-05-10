import type {
  DispatchMetadata,
  EventLogEntry,
  OperationalStatus,
  VerificationResponse,
} from "../types/verification";

const SITES = ["Bhiwandi DC", "Sanjay Gandhi Hub", "NH48 Crossdock", "Nagpur Sort Center"];
const OPERATORS = ["A. Yadav", "R. Singh", "M. Shaikh", "P. Nair"];
const LANES = ["Lane 02", "Lane 04", "Lane 07", "Lane 11"];
const VEHICLES = ["MH04KU1842", "DL1LV9021", "KA51TR4480", "RJ14GX7212"];

function hashSeed(input: string) {
  return input.split("").reduce((total, char) => total + char.charCodeAt(0), 0);
}

function selectFrom<T>(values: T[], seed: number) {
  return values[seed % values.length];
}

function buildDispatchMetadata(shipmentName: string, invoiceName: string): DispatchMetadata {
  const seed = hashSeed(`${shipmentName}:${invoiceName}`);
  const date = new Date();
  const refNumber = String(1100 + (seed % 7900)).padStart(4, "0");

  return {
    dispatch_ref: `VRL-${date.getFullYear()}-${refNumber}`,
    dock_lane: selectFrom(LANES, seed),
    vehicle_id: selectFrom(VEHICLES, seed + 1),
    operator: selectFrom(OPERATORS, seed + 2),
    verification_time: date.toLocaleString([], {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }),
    site: selectFrom(SITES, seed + 3),
  };
}

function deriveOperationalStatus(result: VerificationResponse): OperationalStatus {
  const difference = Math.abs(result.detected_cartons - result.expected_cartons);
  const lowConfidence = result.confidence_score < 0.55;
  const weakOcr = result.extracted_text.trim().length === 0 || result.invoice_analysis_mode === "demo-preview";

  if (result.detected_cartons === 0 && result.shipment_analysis_mode === "fallback-vision") {
    return "CAMERA OBSTRUCTED";
  }

  if (result.verification_status === "MISMATCH") {
    return difference >= 1 ? "MISMATCH" : "MANUAL REVIEW REQUIRED";
  }

  if (lowConfidence) {
    return "MANUAL REVIEW REQUIRED";
  }

  if (weakOcr && result.confidence_score < 0.7) {
    return "OCR CONFIDENCE LOW";
  }

  return "VERIFIED";
}

function deriveRecommendedAction(status: OperationalStatus, difference: number) {
  switch (status) {
    case "VERIFIED":
      return "Outbound shipment validated";
    case "MISMATCH":
      return `${Math.abs(difference)} carton discrepancy detected. Hold dispatch for manual review.`;
    case "MANUAL REVIEW REQUIRED":
      return "Manual validation required. Confidence threshold not met.";
    case "CAMERA OBSTRUCTED":
      return "Retake loading media from dock lane. Camera view did not support reliable reconciliation.";
    case "OCR CONFIDENCE LOW":
      return "Manifest OCR confidence is low. Recheck the document before release.";
    default:
      return "Review dispatch packet manually.";
  }
}

function buildEventLog(
  metadata: DispatchMetadata,
  result: VerificationResponse,
  status: OperationalStatus,
): EventLogEntry[] {
  const difference = Math.abs(result.detected_cartons - result.expected_cartons);
  const currentTime = new Date();
  const at = (minutesAgo: number) =>
    new Date(currentTime.getTime() - minutesAgo * 60 * 1000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

  const finalMessage =
    status === "VERIFIED"
      ? "Outbound shipment validated"
      : status === "MISMATCH"
        ? `${difference} carton discrepancy detected`
        : status === "CAMERA OBSTRUCTED"
          ? "Camera view insufficient for reliable count"
          : status === "OCR CONFIDENCE LOW"
            ? "Manifest OCR completed with low confidence"
            : "Manual validation required. Confidence threshold not met.";

  return [
    { time: at(4), message: `Loading media received from ${metadata.dock_lane}`, tone: "info" },
    { time: at(3), message: "Carton detection completed", tone: "info" },
    { time: at(2), message: "Manifest OCR completed", tone: status === "OCR CONFIDENCE LOW" ? "warning" : "info" },
    {
      time: at(0),
      message: finalMessage,
      tone: status === "VERIFIED" ? "success" : status === "MISMATCH" ? "danger" : "warning",
    },
  ];
}

export function normalizeVerificationResult(
  result: VerificationResponse,
  shipmentName: string,
  invoiceName: string,
): VerificationResponse {
  const difference = result.detected_cartons - result.expected_cartons;
  const dispatch_metadata = result.dispatch_metadata ?? buildDispatchMetadata(shipmentName, invoiceName);
  const operational_status = result.operational_status ?? deriveOperationalStatus(result);
  const recommended_action =
    result.recommended_action ?? deriveRecommendedAction(operational_status, difference);
  const event_log = result.event_log ?? buildEventLog(dispatch_metadata, result, operational_status);

  return {
    ...result,
    difference,
    dispatch_metadata,
    operational_status,
    recommended_action,
    event_log,
  };
}
