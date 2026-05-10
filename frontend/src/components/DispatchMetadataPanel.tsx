import type { DispatchMetadata } from "../types/verification";

interface DispatchMetadataPanelProps {
  metadata: DispatchMetadata;
}

const rows: Array<keyof DispatchMetadata> = [
  "dispatch_ref",
  "dock_lane",
  "vehicle_id",
  "operator",
  "verification_time",
  "site",
];

const labels: Record<keyof DispatchMetadata, string> = {
  dispatch_ref: "Dispatch Ref",
  dock_lane: "Dock Lane",
  vehicle_id: "Vehicle ID",
  operator: "Operator",
  verification_time: "Verification Time",
  site: "Site / Warehouse",
};

export function DispatchMetadataPanel({ metadata }: DispatchMetadataPanelProps) {
  return (
    <div className="glass-panel rounded-[22px] p-5 shadow-panel">
      <div className="ops-label">Dispatch Metadata</div>
      <div className="mt-4 overflow-hidden rounded-[16px] border border-white/10">
        {rows.map((row) => (
          <div
            key={row}
            className="grid grid-cols-[140px_1fr] gap-3 border-b border-white/8 bg-white/[0.025] px-4 py-3 text-sm last:border-b-0"
          >
            <span className="text-slate-500">{labels[row]}</span>
            <span className="text-slate-200">{metadata[row]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

