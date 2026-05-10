import { ArrowRight, RefreshCcw, ShieldAlert } from "lucide-react";
import { DashboardStrip } from "../components/DashboardStrip";
import { DispatchMetadataPanel } from "../components/DispatchMetadataPanel";
import { EventLogFeed } from "../components/EventLogFeed";
import { FileDropzone } from "../components/FileDropzone";
import { LoadingStepper } from "../components/LoadingStepper";
import { ResultCard } from "../components/ResultCard";
import { useVerification } from "../hooks/useVerification";

export function VerifyPage() {
  const {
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
    steps,
  } = useVerification();

  const dashboardItems = [
    { label: "Today's Verifications", value: "42" },
    { label: "Mismatch Alerts", value: "5", tone: "danger" as const },
    { label: "Manual Reviews", value: "3", tone: "warning" as const },
    { label: "Dispatch Accuracy", value: "97.6%", tone: "success" as const },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <section className="space-y-4">
        <div className="rounded-[20px] border border-white/10 bg-white/[0.03] px-4 py-4">
          <div className="ops-label">Dispatch Reconciliation</div>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
                Validate outbound shipments before dispatch
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-400">
                Dispatch reconciliation using media and manifest data. Upload the truck-loading evidence and the
                manifest image, then review the carton count against the dispatch quantity before the vehicle is
                released from dock.
              </p>
            </div>
            <div className="grid gap-1 text-right text-[11px] uppercase tracking-[0.16em] text-slate-500">
              <span>Processing: in-memory</span>
              <span>Video policy: first frame</span>
              <span>Fallback path: enabled</span>
            </div>
          </div>
        </div>

        <DashboardStrip items={dashboardItems} />
      </section>

      <section className="mt-5 grid gap-5 xl:grid-cols-[1.06fr_0.94fr]">
        <div className="space-y-5">
          <div className="glass-panel rounded-[22px] p-5 shadow-panel">
            <div className="grid gap-3 md:grid-cols-3">
              {[
                ["Shipment Media", "Loading image or short video"],
                ["Manifest Input", "Invoice or dispatch challan"],
                ["Decision Output", "Release, hold, or manual review"],
              ].map(([title, copy]) => (
                <div key={title} className="rounded-[16px] border border-white/10 bg-white/[0.03] px-4 py-4">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{title}</div>
                  <div className="mt-2 text-sm text-slate-300">{copy}</div>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-4">
              <FileDropzone
                acceptedTypes="image/*,video/*"
                helperText="Truck-loading media captured from the outbound dock lane"
                label="Shipment Media"
                file={shipment.file}
                previewUrl={shipment.previewUrl}
                onFileSelect={(file, previewUrl) => setUpload("shipment", file, previewUrl)}
              />

              <FileDropzone
                acceptedTypes="image/*"
                helperText="Invoice or dispatch manifest used for release verification"
                label="Manifest / Invoice"
                file={invoice.file}
                previewUrl={invoice.previewUrl}
                onFileSelect={(file, previewUrl) => setUpload("invoice", file, previewUrl)}
              />
            </div>

            {error ? (
              <div className="mt-5 flex items-start gap-3 rounded-[16px] border border-danger/30 bg-danger/10 px-4 py-4 text-sm text-red-100">
                <ShieldAlert className="mt-0.5 shrink-0 text-danger" size={18} />
                <span>{error}</span>
              </div>
            ) : null}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={!canProcess}
                onClick={() => void processVerification()}
                className="inline-flex items-center justify-center gap-2 rounded-[14px] bg-white px-5 py-3 text-sm font-bold text-surface-950 transition hover:translate-y-[-1px] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isProcessing ? "Running Reconciliation..." : "Run Reconciliation"}
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => {
                  setUpload("shipment", null, null);
                  setUpload("invoice", null, null);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-[14px] border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-brand-400/30 hover:bg-brand-400/[0.05]"
              >
                <RefreshCcw size={16} />
                Clear Inputs
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          {result?.dispatch_metadata ? (
            <DispatchMetadataPanel metadata={result.dispatch_metadata} />
          ) : (
            <div className="glass-panel rounded-[22px] p-5 shadow-panel">
              <div className="ops-label">Dispatch Metadata</div>
              <div className="mt-4 rounded-[16px] border border-dashed border-white/10 px-4 py-8 text-sm text-slate-500">
                Dispatch reference, dock lane, vehicle ID, operator, verification time, and site details will populate
                after processing starts.
              </div>
            </div>
          )}

          <LoadingStepper
            currentStep={currentStep}
            isProcessing={isProcessing}
            stepIndex={stepIndex}
            steps={steps}
          />

          {result?.event_log ? (
            <EventLogFeed events={result.event_log} />
          ) : (
            <div className="glass-panel rounded-[22px] p-5 shadow-panel">
              <div className="ops-label">Event Log</div>
              <div className="mt-4 rounded-[16px] border border-dashed border-white/10 px-4 py-8 text-sm text-slate-500">
                Event entries appear as the verification run progresses and when reconciliation is completed.
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mt-5">
        {result ? (
          <ResultCard invoice={invoice} result={result} shipment={shipment} />
        ) : (
          <div className="glass-panel rounded-[22px] border border-dashed border-white/10 p-6 shadow-panel">
            <div className="ops-label">Result Output</div>
            <div className="mt-3 text-2xl font-semibold text-white">Awaiting dispatch reconciliation</div>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-400">
              After the run completes, this section will show detected cartons, manifest quantity, difference,
              confidence, recommended action, event log details, and the outbound release recommendation.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
