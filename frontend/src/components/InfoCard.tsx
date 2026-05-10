import type { ReactNode } from "react";

interface InfoCardProps {
  title: string;
  description: string;
  icon: ReactNode;
}

export function InfoCard({ title, description, icon }: InfoCardProps) {
  return (
    <div className="glass-panel rounded-3xl p-6 shadow-panel transition duration-300 hover:-translate-y-1 hover:border-brand-400/25">
      <div className="mb-5 inline-flex rounded-2xl border border-white/10 bg-white/5 p-3 text-brand-300">
        {icon}
      </div>
      <h3 className="font-display text-xl font-semibold text-white">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-slate-300">{description}</p>
    </div>
  );
}

