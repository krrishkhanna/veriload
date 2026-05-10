interface DashboardStripProps {
  items: Array<{
    label: string;
    value: string;
    tone?: "default" | "success" | "warning" | "danger";
  }>;
}

export function DashboardStrip({ items }: DashboardStripProps) {
  return (
    <div className="grid gap-3 md:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-[18px] border border-white/10 bg-white/[0.03] px-4 py-4">
          <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{item.label}</div>
          <div
            className={`mt-2 text-2xl font-semibold ${
              item.tone === "success"
                ? "text-success"
                : item.tone === "warning"
                  ? "text-warning"
                  : item.tone === "danger"
                    ? "text-danger"
                    : "text-white"
            }`}
          >
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
}

