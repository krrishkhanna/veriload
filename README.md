# VeriLoad

**Live Demo:** https://krrishkhanna.github.io/veriload/  
**Repository:** https://github.com/krrishkhanna/veriload

**Dispatch reconciliation for outbound warehouse operations.**

VeriLoad is a warehouse dispatch verification tool built for a very specific checkpoint: before a truck leaves the dock, does the carton count in the loading media actually match the quantity on the invoice or dispatch manifest?

The project is framed around outbound operations in India, where dispatch teams still work with paper challans, invoice photos, manual counts, and WhatsApp coordination. The goal here is not to simulate a broad warehouse platform. It is to make one dispatch decision more reliable.

![VeriLoad landing placeholder](./docs/screenshots/landing-placeholder.svg)

## Why this matters

Indian warehouse operations still rely heavily on manual counting, paper manifests, invoice photos, and WhatsApp coordination. That creates a fragile dispatch checkpoint where carton mismatches, leakage, disputes, and loading mistakes are discovered too late.

VeriLoad introduces a lightweight verification layer right before dispatch:

- Upload a shipment image or short loading video
- Upload an invoice or delivery challan image
- Count visible cartons with a YOLOv8-ready detection pipeline
- Extract quantity from invoice text through OCR
- Return a clear dispatch outcome before vehicle release

## Problem

Outbound dispatch errors are expensive because they affect:

- Inventory accuracy
- Truck turnaround time
- Customer confidence
- Retailer dispute resolution
- Supervisor productivity on the warehouse floor

Manual reconciliation is slow and brittle, especially when operations are running across multiple lanes and time-sensitive departures.

## Solution

VeriLoad gives dispatch teams a simple operational validation workflow:

1. Capture shipment proof from the loading area
2. Read carton quantity from the invoice
3. Compare physical vs expected counts
4. Stop mismatch risk before the truck exits

## Core Features

- React frontend for upload, processing, and dispatch result review
- FastAPI backend with separate detection, OCR, and verification modules
- YOLOv8-ready carton detection pipeline with contour-based fallback
- OCR extraction using EasyOCR or Tesseract
- Regex parsing for invoice fields such as `Qty`, `Boxes`, and `Total`
- First-frame video handling for short loading clips
- Fallback verification mode so the product remains usable without custom model weights
- Static operational preview for quick review and portfolio/demo use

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

## Current Scope

- No database
- No authentication
- In-memory processing only
- Video processing is limited to the first frame
- Best results come from cleaner loading images and clearly visible manifest quantities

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

## Implementation Notes

- The backend is wired for YOLOv8 and OCR, but it can fall back gracefully when custom carton weights are not available.
- For stronger carton detection performance, place fine-tuned carton weights at `backend/models/carton_yolov8.pt`.
- OCR output is parsed with simple heuristics, so invoice formatting still matters.
- The static preview exists so the interface can be reviewed quickly even when the full stack is not running locally.

## Roadmap

- Fine-tune carton detection on Indian warehouse imagery for higher box-count precision
- Add multi-frame video aggregation instead of first-frame-only counting
- Support multilingual invoice OCR for English + Hindi regional dispatch paperwork
- Introduce operator review queues for low-confidence shipments
- Add dispatch audit trails and ERP/WMS integrations

## Future Improvements

- Train a carton-specific YOLOv8 or RT-DETR model on varied warehouse camera angles
- Add invoice field extraction with document layout understanding
- Detect partial loads, occlusions, and double-stacked carton scenarios
- Use confidence-aware escalation for human review before dispatch sign-off
- Extend the system to pallet-level and SKU-level validation
