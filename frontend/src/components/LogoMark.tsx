export function LogoMark() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-surface-800 shadow-panel">
        <div className="absolute inset-0 rounded-2xl bg-[linear-gradient(180deg,rgba(255,255,255,0.04),transparent)]" />
        <div className="relative grid h-5 w-5 grid-cols-2 gap-1">
          <span className="rounded-[3px] border border-brand-300/80 bg-brand-400/25" />
          <span className="rounded-[3px] border border-brand-300/80 bg-brand-400/15" />
          <span className="rounded-[3px] border border-brand-300/80 bg-brand-400/15" />
          <span className="rounded-[3px] border border-brand-300/80 bg-brand-400/25" />
        </div>
        <div className="absolute bottom-2 right-2 h-2.5 w-2.5 rounded-full bg-success" />
      </div>
      <div>
        <div className="font-display text-lg font-bold tracking-tight text-white">VeriLoad</div>
        <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Outbound Control</div>
      </div>
    </div>
  );
}
