import { LoaderCircle } from "lucide-react";

interface LoadingStepperProps {
  currentStep: string;
  isProcessing: boolean;
  stepIndex: number;
  steps: string[];
}

export function LoadingStepper({
  currentStep,
  isProcessing,
  stepIndex,
  steps,
}: LoadingStepperProps) {
  return (
    <div className="glass-panel rounded-[28px] p-6 shadow-panel">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl border border-brand-400/20 bg-brand-400/10 p-3 text-brand-300">
          <LoaderCircle className={isProcessing ? "animate-spin" : ""} size={20} />
        </div>
        <div>
          <div className="ops-label">Reconciliation Status</div>
          <div className="mt-1 font-display text-xl font-semibold text-white">{currentStep}</div>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {steps.map((step, index) => {
          const isDone = index < stepIndex;
          const isCurrent = index === stepIndex && isProcessing;
          return (
            <div
              key={step}
              className={`flex items-center gap-4 rounded-2xl border px-4 py-3 transition ${
                isCurrent
                  ? "border-brand-400/35 bg-brand-400/12 text-white"
                  : isDone
                    ? "border-white/10 bg-white/[0.045] text-slate-300"
                    : "border-white/8 bg-white/[0.02] text-slate-500"
              }`}
            >
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  isCurrent
                    ? "bg-brand-300 text-surface-950"
                    : isDone
                      ? "bg-white/12 text-white"
                      : "bg-white/8 text-slate-400"
                }`}
              >
                {index + 1}
              </div>
              <span className="text-sm">{step}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
