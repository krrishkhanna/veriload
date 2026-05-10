import type {
  DetectionResponse,
  InvoiceResponse,
  VerificationResponse,
} from "../types/verification";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

async function postFile<T>(
  path: string,
  fieldName: string,
  file: File,
  extraFields?: Record<string, string>,
): Promise<T> {
  const formData = new FormData();
  formData.append(fieldName, file);

  if (extraFields) {
    Object.entries(extraFields).forEach(([key, value]) => {
      formData.append(key, value);
    });
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || "Request failed");
  }

  return (await response.json()) as T;
}

export const api = {
  detectCartons(file: File) {
    return postFile<DetectionResponse>("/detect-cartons", "shipment_file", file);
  },
  extractInvoice(file: File) {
    return postFile<InvoiceResponse>("/extract-invoice", "invoice_file", file);
  },
  verify(shipmentFile: File, invoiceFile: File) {
    const formData = new FormData();
    formData.append("shipment_file", shipmentFile);
    formData.append("invoice_file", invoiceFile);

    return fetch(`${API_BASE_URL}/verify`, {
      method: "POST",
      body: formData,
    }).then(async (response) => {
      if (!response.ok) {
        throw new Error((await response.text()) || "Verification failed");
      }

      return (await response.json()) as VerificationResponse;
    });
  },
};

