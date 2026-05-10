# VeriLoad Architecture

```mermaid
flowchart LR
    A["Warehouse operator uploads shipment media"] --> B["React + Vite frontend"]
    C["Operator uploads invoice image"] --> B
    B --> D["FastAPI verification API"]
    D --> E["Frame extraction (image or first video frame)"]
    E --> F["YOLOv8 carton detector"]
    D --> G["OCR engine (EasyOCR or Tesseract)"]
    G --> H["Regex quantity parser"]
    F --> I["Verification engine"]
    H --> I
    I --> J["VERIFIED or MISMATCH result"]
    J --> B
```

## Modules

- `frontend/`: Landing page, verification workspace, loading states, and result visualization.
- `backend/app/detection.py`: Shipment media decoding, first-frame extraction, YOLO pipeline, and fallback vision logic.
- `backend/app/ocr.py`: OCR extraction and invoice quantity parsing heuristics.
- `backend/app/verify.py`: Count reconciliation and confidence scoring.
- `backend/app/main.py`: API routes and operational boundary handling.

