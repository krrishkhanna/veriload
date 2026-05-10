import { Link, NavLink } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { LogoMark } from "./LogoMark";

const navItemClass = ({ isActive }: { isActive: boolean }) =>
  `transition-colors ${isActive ? "text-white" : "text-slate-400 hover:text-slate-200"}`;

export function NavBar() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/6 bg-surface-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0">
          <LogoMark />
        </Link>

        <div className="hidden items-center gap-4 md:flex">
          <div className="ops-chip border-brand-400/20 bg-brand-400/10 text-brand-300">Outbound QA Layer</div>
          <nav className="flex items-center gap-8 text-sm font-medium">
          <NavLink to="/" className={navItemClass}>
            Overview
          </NavLink>
          <NavLink to="/verify" className={navItemClass}>
            Verify Load
          </NavLink>
          </nav>
        </div>

        <Link
          to="/verify"
          className="inline-flex items-center gap-2 rounded-2xl border border-brand-400/35 bg-brand-400/12 px-4 py-2 text-sm font-semibold text-brand-300 transition hover:border-brand-300/60 hover:bg-brand-400/16 hover:text-white"
        >
          Start Verification
          <ArrowRight size={16} />
        </Link>
      </div>
    </header>
  );
}
