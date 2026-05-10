import { ArrowRight, Boxes, ClipboardList, FileSearch, ShieldAlert, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { DashboardStrip } from "../components/DashboardStrip";

const queueRows = [
  ["VRL-2026-1481", "Lane 04", "MH04KU1842", "45 / 44", "Hold"],
  ["VRL-2026-1482", "Lane 11", "DL1LV9021", "28 / 28", "Release"],
  ["VRL-2026-1483", "Lane 07", "KA51TR4480", "17 / 17", "Release"],
];

export function LandingPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <section className="space-y-4">
        <div className="rounded-[20px] border border-white/10 bg-white/[0.03] px-4 py-4">
          <div className="ops-label">VeriLoad Overview</div>
          <div className="mt-2 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
                Validate outbound shipments before dispatch
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-400">
                VeriLoad is a dispatch reconciliation tool that compares truck-loading media against the invoice or
                dispatch manifest. It is designed for warehouse operators and dispatch managers who need a reliable
                release decision before a vehicle exits the dock.
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/verify"
                  className="inline-flex items-center justify-center gap-2 rounded-[14px] bg-white px-5 py-3 text-sm font-bold text-surface-950 transition hover:translate-y-[-1px]"
                >
                  Open Verification Workspace
                  <ArrowRight size={16} />
                </Link>
                <div className="inline-flex items-center rounded-[14px] border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-300">
                  Dispatch reconciliation using media and manifest data
                </div>
              </div>
            </div>

            <div className="rounded-[18px] border border-white/10 bg-white/[0.025] p-4">
              <div className="ops-label">Operational Scope</div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  ["Input", "Shipment media + manifest"],
                  ["Processing", "First-frame image analysis"],
                  ["Output", "Release, hold, or review"],
                  ["Fallback", "Manual review when confidence is low"],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-[14px] border border-white/10 bg-white/[0.03] px-4 py-3">
                    <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{label}</div>
                    <div className="mt-2 text-sm text-white">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <DashboardStrip
          items={[
            { label: "Today's Verifications", value: "42" },
            { label: "Mismatch Alerts", value: "5", tone: "danger" },
            { label: "Manual Reviews", value: "3", tone: "warning" },
            { label: "Dispatch Accuracy", value: "97.6%", tone: "success" },
          ]}
        />
      </section>

      <section className="mt-5 grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="glass-panel rounded-[22px] p-5 shadow-panel">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="ops-label">Active Queue</div>
              <h2 className="mt-2 text-2xl font-semibold text-white">Outbound verification board</h2>
            </div>
            <div className="rounded-full border border-success/20 bg-success/10 px-3 py-1 text-xs font-semibold text-success">
              Live
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-[16px] border border-white/10">
            <div className="grid grid-cols-[1.2fr_0.7fr_0.9fr_0.8fr_auto] gap-3 border-b border-white/8 bg-white/[0.03] px-4 py-3 text-[11px] uppercase tracking-[0.16em] text-slate-500">
              <span>Dispatch Ref</span>
              <span>Lane</span>
              <span>Vehicle</span>
              <span>Count</span>
              <span>Action</span>
            </div>
            {queueRows.map(([ref, lane, vehicle, count, action]) => (
              <div
                key={ref}
                className="grid grid-cols-[1.2fr_0.7fr_0.9fr_0.8fr_auto] gap-3 border-b border-white/8 px-4 py-4 text-sm last:border-b-0"
              >
                <span className="text-white">{ref}</span>
                <span className="text-slate-300">{lane}</span>
                <span className="text-slate-300">{vehicle}</span>
                <span className="text-slate-300">{count}</span>
                <span className={action === "Hold" ? "text-danger" : "text-success"}>{action}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-[22px] p-5 shadow-panel">
          <div className="ops-label">System Flow</div>
          <div className="mt-4 space-y-3">
            {[
              {
                title: "Shipment media intake",
                copy: "Operator uploads a truck-loading image or short clip from the active dock lane.",
                icon: Truck,
              },
              {
                title: "Manifest extraction",
                copy: "OCR reads the invoice or dispatch manifest and extracts carton quantity fields.",
                icon: FileSearch,
              },
              {
                title: "Reconciliation decision",
                copy: "Detected cartons are matched against manifest quantity and routed to release, hold, or manual review.",
                icon: ClipboardList,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-[16px] border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-[12px] border border-white/10 bg-white/[0.03] p-2 text-brand-300">
                      <Icon size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">{item.title}</div>
                      <p className="mt-1 text-sm leading-7 text-slate-400">{item.copy}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mt-5 grid gap-5 lg:grid-cols-3">
        {[
          {
            title: "Mismatch handling",
            copy: "When carton counts do not match the manifest quantity, the system recommends a dispatch hold and surfaces the exact discrepancy.",
            icon: ShieldAlert,
          },
          {
            title: "Manifest quantity control",
            copy: "Document parsing focuses on operational fields such as Qty, Boxes, and Total instead of generic OCR output.",
            icon: Boxes,
          },
          {
            title: "Manual review fallback",
            copy: "If media quality or manifest confidence is weak, VeriLoad routes the dispatch packet into a manual validation path.",
            icon: FileSearch,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="glass-panel rounded-[22px] p-5 shadow-panel">
              <div className="rounded-[12px] border border-white/10 bg-white/[0.03] p-2 text-brand-300 w-fit">
                <Icon size={18} />
              </div>
              <h3 className="mt-4 text-xl font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-400">{item.copy}</p>
            </div>
          );
        })}
      </section>
    </main>
  );
}
