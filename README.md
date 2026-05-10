# VeriLoad

**Live Demo:** https://krrishkhanna.github.io/veriload/
**Repository:** https://github.com/krrishkhanna/veriload

**Prevent dispatch errors before trucks leave.**

VeriLoad is a production-style AI shipment verification MVP for warehouses and dispatch centers in India. It compares what is physically loaded into a truck against what the invoice says should be loaded, helping operators catch mismatches before a vehicle leaves the gate.

![VeriLoad landing placeholder](./docs/screenshots/landing-placeholder.svg)

## Why this matters

Indian warehouse operations still rely heavily on manual counting, paper manifests, invoice photos, and WhatsApp coordination. That creates a fragile dispatch checkpoint where carton mismatches, leakage, disputes, and loading mistakes are discovered too late.

VeriLoad introduces a lightweight verification layer right before dispatch:

- Upload a shipment image or short loading video
- Upload an invoice or delivery challan image
- Detect and count cartons with a YOLOv8-ready pipeline
- Extract invoice quantities through OCR
- Return a clear **VERIFIED** or **MISMATCH** dispatch status

## Problem

Outbound dispatch errors are expensive because they affect:

- Inventory accuracy
- Truck turnaround time
- Customer confidence
- Retailer dispute resolution
- Supervisor productivity on the warehouse floor

Manual reconciliation is slow and brittle, especially when operations are running across multiple lanes and time-sensitive departures.

## Solution

VeriLoad gives dispatch teams a mobile-first verification workflow:

1. Capture shipment proof from the loading area
2. Read carton quantity from the invoice
3. Compare physical vs expected counts
4. Stop mismatch risk before the truck exits

This MVP is intentionally narrow, believable, and startup-ready: it focuses on one painful workflow and solves it cleanly.

## Core Features

- Premium dark SaaS-style frontend built with React + Vite + TailwindCSS
- Landing page with startup-quality messaging and logistics-focused positioning
- Verification workspace with shipment upload, invoice upload, and live processing states
- YOLOv8-ready carton detection pipeline with fallback contour estimation
- OCR-based invoice extraction using EasyOCR or Tesseract
- Regex heuristics for parsing carton quantity fields like `Qty`, `Boxes`, and `Total`
- Unified `/verify` endpoint for recruiter-friendly demo flow
- Demo-safe fallback mode when local AI dependencies or weights are unavailable
- Clean modular backend architecture with reusable services

## Tech Stack

### Frontend

- React 18
- Vite
- TailwindCSS
- TypeScript

### Backend

- FastAPI
- Python 3.10+
- Uvicorn

### AI / Vision

- YOLOv8 via `ultralytics`
- OpenCV
- EasyOCR
- Tesseract fallback
- PyAV for first-frame video processing

## Product Flow

1. User opens the VeriLoad dashboard
2. User uploads:
   - a loading image or short loading video
   - an invoice or delivery challan image
3. Backend extracts the first frame if a video is uploaded
4. Detection service counts cartons
5. OCR service extracts invoice text and quantity
6. Verification engine compares counts and generates a dispatch decision
7. Frontend renders:
   - shipment preview
   - invoice preview
   - extracted invoice text
   - detected cartons
   - expected cartons
   - confidence score
   - VERIFIED or MISMATCH result

## Architecture

See the detailed markdown diagram in [docs/architecture.md](./docs/architecture.md).

```mermaid
flowchart LR
    A["Shipment image or video"] --> B["FastAPI API"]
    C["Invoice image"] --> B
    B --> D["Frame extraction"]
    D --> E["YOLOv8-ready detector"]
    B --> F["OCR extraction"]
    F --> G["Regex quantity parser"]
    E --> H["Verification engine"]
    G --> H
    H --> I["VERIFIED / MISMATCH response"]
    I --> J["React verification UI"]
```

## Repository Structure

```text
veriload/
├── backend/
│   ├── app/
│   │   ├── config.py
│   │   ├── detection.py
│   │   ├── main.py
│   │   ├── ocr.py
│   │   ├── schemas.py
│   │   └── verify.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── architecture.md
│   └── screenshots/
└── README.md
```

## API Endpoints

- `POST /detect-cartons`
- `POST /extract-invoice`
- `POST /verify`
- `GET /health`

## Local Setup

### 1. Clone and prepare the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

Backend runs at `http://localhost:8000`.

### 2. Start the frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Demo Flow

1. Open the landing page
2. Click **Launch Verification**
3. Upload a truck loading image or a short video
4. Upload the invoice or challan image
5. Click **Process Shipment**
6. Review the carton comparison result

## Screenshots

Landing page placeholder:

![Landing placeholder](./docs/screenshots/landing-placeholder.svg)

Verification workspace placeholder:

![Verification placeholder](./docs/screenshots/verification-placeholder.svg)

Result state placeholder:

![Result placeholder](./docs/screenshots/result-placeholder.svg)

## Demo and Recruiter Notes

- The backend is wired for YOLOv8 and OCR, but ships with a fallback mode so the MVP remains demoable without custom carton weights.
- For best carton detection performance, place fine-tuned carton weights at `backend/models/carton_yolov8.pt`.
- If OCR dependencies are missing, the app can still demonstrate the flow using fallback heuristics and filename-based quantity hints.

## Scalability Roadmap

- Fine-tune carton detection on Indian warehouse imagery for higher box-count precision
- Add multi-frame video aggregation instead of first-frame-only counting
- Support multilingual invoice OCR for English + Hindi regional dispatch paperwork
- Introduce operator review queues for low-confidence shipments
- Add dispatch audit trails and ERP/WMS integrations

## Future AI Improvements

- Train a carton-specific YOLOv8 or RT-DETR model on varied warehouse camera angles
- Add invoice field extraction with document layout understanding
- Detect partial loads, occlusions, and double-stacked carton scenarios
- Use confidence-aware escalation for human review before dispatch sign-off
- Extend the system to pallet-level and SKU-level validation

## Why VeriLoad is startup-worthy

VeriLoad solves a clear, operationally painful problem with a narrow and compelling workflow. It is easy to demo, believable as a first logistics AI product, and positioned like an early-stage B2B operations startup rather than a classroom prototype.
