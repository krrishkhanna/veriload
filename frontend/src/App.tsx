import { Route, Routes } from "react-router-dom";
import { NavBar } from "./components/NavBar";
import { LandingPage } from "./pages/LandingPage";
import { VerifyPage } from "./pages/VerifyPage";

function Footer() {
  return (
    <footer className="border-t border-white/6">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-sm text-slate-400 sm:px-6 lg:px-8 md:flex-row md:items-center md:justify-between">
        <div>VeriLoad helps warehouse teams verify outbound carton counts before dispatch.</div>
        <div>Designed around Indian logistics lanes, challans, and dock-level dispatch checks.</div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <div className="min-h-screen text-slate-50">
      <NavBar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/verify" element={<VerifyPage />} />
      </Routes>
      <Footer />
    </div>
  );
}
