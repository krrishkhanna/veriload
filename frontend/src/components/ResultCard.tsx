import {
  AlertTriangle,
  BadgeCheck,
  Boxes,
  CameraOff,
  FileText,
  ScanSearch,
  ShieldAlert,
} from "lucide-react";
import type { ReactNode } from "react";
import type { UploadPreview, VerificationResponse } from "../types/verification";
import { DispatchMetadataPanel } from "./DispatchMetadataPanel";
import { EventLogFeed } from "./EventLogFeed";

interface ResultCardProps {
  invoice: UploadPreview;
  result: VerificationResponse;
  shipment: UploadPreview;
}

function PreviewTile({
  title,
  preview,
}: {
  title: string;
  preview: UploadPreview;
}) {
  if (!preview.previewUrl || !preview.file) {
    return (
      <div className="rounded-[16px] border border-white/10 bg-white/[0.02] p-4 text-sm text-slate-500">
        {title} not available
      </div>
    );
  }

  const isVideo = preview.file.type.startsWith("video/");

  return (
    <div className="rounded-[16px] border border-white/10 bg-white/[0.02] p-4">
      <div className="mb-3 text-[11px] uppercase tracking-[0.18em] text-slate-500">{title}</div>
      {isVideo ? (
        <video className="max-h-56 w-full rounded-xl object-cover" src={preview.previewUrl} controls />
      ) : (
        <img className="max-h-56 w-full rounded-xl object-cover" src={preview.previewUrl} alt={title} />
      )}
    </div>
  );
}

function SummaryCell({
  label,
  value,
  icon,
  emphasis,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  emphasis?: "neutral" | "success" | "warning" | "danger";
}) {
  return (
    <div className="rounded-[16px] border border-white/10 bg-white/[0.025] px-4 py-4">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-slate-500">
        <span className="text-brand-300">{icon}</span>
        {label}
      </div>
      <div
        className={`mt-3 text-2xl font-semibold ${
          emphasis === "success"
            ? "text-success"
            : emphasis === "warning"
              ? "text-warning"
              : emphasis === "danger"
                ? "text-danger"
                : "text-white"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function statusConfig(result: VerificationResponse) {
  switch (result.operational_status) {
    case "VERIFIED":
      return {
        icon: <BadgeCheck size={22} />,
        toneClass: "border-success/30 bg-[linear-gradient(180deg,rgba(18,40,26,0.92),rgba(14,24,18,0.96))]",
        badgeClass: "bg-success/12 text-success border-success/30",
        title: "Dispatch Reconciliation Completed",
        headline: "Outbound shipment validated",
      };
    case "MISMATCH":
      return {
        icon: <ShieldAlert size={22} />,
        toneClass: "border-danger/32 bg-[linear-gradient(180deg,rgba(52,18,24,0.92),rgba(26,11,15,0.98))]",
        badgeClass: "bg-danger/12 text-danger border-danger/30",
        title: "Dispatch Reconciliation Completed",
        headline: "Dispatch Hold Recommended",
      };
    case "CAMERA OBSTRUCTED":
      return {
        icon: <CameraOff size={22} />,
        toneClass: "border-warning/32 bg-[linear-gradient(180deg,rgba(54,38,18,0.92),rgba(29,20,11,0.98))]",
        badgeClass: "bg-warning/12 text-warning border-warning/30",
        title: "Dispatch Reconciliation Completed",
        headline: "Camera Obstructed",
      };
    case "OCR CONFIDENCE LOW":
      return {
        icon: <ScanSearch size={22} />,
        toneClass: "border-warning/32 bg-[linear-gradient(180deg,rgba(54,38,18,0.92),rgba(29,20,11,0.98))]",
        badgeClass: "bg-warning/12 text-warning border-warning/30",
        title: "Dispatch Reconciliation Completed",
        headline: "OCR Confidence Low",
      };
    default:
      return {
        icon: <AlertTriangle size={22} />,
        toneClass: "border-warning/32 bg-[linear-gradient(180deg,rgba(54,38,18,0.92),rgba(29,20,11,0.98))]",
        badgeClass: "bg-warning/12 text-warning border-warning/30",
        title: "Dispatch Reconciliation Completed",
        headline: "Manual Review Required",
      };
  }
}

export function ResultCard({ invoice, result, shipment }: ResultCardProps) {
  const difference = result.difference ?? result.detected_cartons - result.expected_cartons;
  const config = statusConfig(result);

  return (
    <section className={`rounded-[24px] border p-5 shadow-panel sm:p-6 ${config.toneClass}`}>
      <div className="grid gap-5 xl:grid-cols-[1.12fr_0.88fr]">
        <div className="space-y-5">
          <div className="rounded-[18px] border border-white/10 bg-black/10 px-4 py-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">{config.title}</div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/[0.05] p-3 text-white">
                    {config.icon}
                  </div>
                  <div>
                    <h3 className="text-3xl font-semibold text-white">{config.headline}</h3>
                    <p className="mt-1 text-sm text-slate-300">{result.recommended_action}</p>
                  </div>
                </div>
              </div>
              <div className={`rounded-full border px-3 py-1 text-xs font-semibold ${config.badgeClass}`}>
                {result.operational_status}
              </div>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <SummaryCell label="Detected Cartons" value={`${result.detected_cartons}`} icon={<Boxes size={16} />} />
            <SummaryCell label="Manifest Quantity" value={`${result.expected_cartons}`} icon={<FileText size={16} />} />
            <SummaryCell
              label="Difference"
              value={difference > 0 ? `+${difference}` : `${difference}`}
              icon={<AlertTriangle size={16} />}
              emphasis={difference === 0 ? "success" : "danger"}
            />
            <SummaryCell
              label="Confidence"
              value={`${(result.confidence_score * 100).toFixed(0)}%`}
              icon={<BadgeCheck size={16} />}
              emphasis={result.confidence_score < 0.55 ? "warning" : "neutral"}
            />
            <SummaryCell
              label="Recommended Action"
              value={result.operational_status === "VERIFIED" ? "Release" : "Hold"}
              icon={<ShieldAlert size={16} />}
              emphasis={result.operational_status === "VERIFIED" ? "success" : "warning"}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <PreviewTile title="Shipment Media" preview={shipment} />
            <PreviewTile title="Manifest / Invoice" preview={invoice} />
          </div>

          <div className="grid gap-4 lg:grid-cols-[0.92fr_1.08fr]">
            <div className="rounded-[18px] border border-white/10 bg-white/[0.025] p-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Manifest OCR Output</div>
              <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap text-sm leading-7 text-slate-300">
                {result.extracted_text || "No manifest text extracted from the provided document."}
              </pre>
            </div>
            <div className="rounded-[18px] border border-white/10 bg-white/[0.025] p-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Operational Notes</div>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                {result.notes.map((note, index) => (
                  <li key={`${note}-${index}`} className="rounded-[12px] bg-white/[0.03] px-3 py-2">
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result.dispatch_metadata ? <DispatchMetadataPanel metadata={result.dispatch_metadata} /> : null}
          {result.event_log ? <EventLogFeed events={result.event_log} /> : null}
        </div>
      </div>
    </section>
  );
}
