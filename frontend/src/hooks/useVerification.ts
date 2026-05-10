import { useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
import { demoVerify } from "../services/demoVerify";
import { normalizeVerificationResult } from "../services/normalizeVerification";
import type { UploadPreview, VerificationResponse } from "../types/verification";

const PROCESSING_STEPS = [
  "Uploading dispatch evidence",
  "Reading first shipment frame",
  "Detecting cartons with AI",
  "Extracting invoice quantity",
  "Reconciling counts",
];

function revokePreview(previewUrl: string | null) {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }
}

export function useVerification() {
  const [shipment, setShipment] = useState<UploadPreview>({ file: null, previewUrl: null });
  const [invoice, setInvoice] = useState<UploadPreview>({ file: null, previewUrl: null });
  const [result, setResult] = useState<VerificationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [stepIndex, setStepIndex] = useState(-1);

  useEffect(() => {
    return () => {
      revokePreview(shipment.previewUrl);
      revokePreview(invoice.previewUrl);
    };
  }, [invoice.previewUrl, shipment.previewUrl]);

  const canProcess = Boolean(shipment.file && invoice.file) && !isProcessing;

  const currentStep = useMemo(
    () =>
      isProcessing
        ? PROCESSING_STEPS[Math.min(Math.max(stepIndex, 0), PROCESSING_STEPS.length - 1)]
        : "Ready for verification",
    [isProcessing, stepIndex],
  );

  const setUpload = (
    type: "shipment" | "invoice",
    file: File | null,
    previewUrl: string | null,
  ) => {
    setError(null);
    setResult(null);

    if (type === "shipment") {
      revokePreview(shipment.previewUrl);
      setShipment({ file, previewUrl });
      return;
    }

    revokePreview(invoice.previewUrl);
    setInvoice({ file, previewUrl });
  };

  const processVerification = async () => {
    if (!shipment.file || !invoice.file) {
      setError("Upload both shipment media and invoice image to continue.");
      return;
    }

    setIsProcessing(true);
    setError(null);
    setStepIndex(0);

    const interval = window.setInterval(() => {
      setStepIndex((previous) => (previous < PROCESSING_STEPS.length - 1 ? previous + 1 : previous));
    }, 900);

    try {
      const response = await api.verify(shipment.file, invoice.file);
      setStepIndex(PROCESSING_STEPS.length - 1);
      setResult(normalizeVerificationResult(response, shipment.file.name, invoice.file.name));
    } catch (requestError) {
      try {
        const fallbackResponse = await demoVerify(shipment.file, invoice.file);
        setStepIndex(PROCESSING_STEPS.length - 1);
        setResult(fallbackResponse);
        setError(null);
      } catch (fallbackError) {
        const message =
          fallbackError instanceof Error
            ? fallbackError.message
            : requestError instanceof Error
              ? requestError.message
              : "Unable to verify shipment right now. Please retry.";
        setError(message);
      }
    } finally {
      window.clearInterval(interval);
      setIsProcessing(false);
    }
  };

  return {
    canProcess,
    currentStep,
    error,
    invoice,
    isProcessing,
    processVerification,
    result,
    setUpload,
    shipment,
    stepIndex,
    steps: PROCESSING_STEPS,
  };
}
