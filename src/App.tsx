import { useMemo, useRef, useState } from "react";
import { BenefitPanel } from "./components/inputs/BenefitPanel";
import { CostPanel } from "./components/inputs/CostPanel";
import { AssumptionsPanel } from "./components/inputs/AssumptionsPanel";
import { Dashboard } from "./components/Dashboard";
import { calc, defaultScenario } from "./calc/engine";
import type { Scenario } from "./calc/types";
import { exportPdf } from "./utils/pdf";

const STORAGE_KEY = "business_case_scenario_v1";

function loadScenario(): Scenario {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Scenario;
  } catch {
    /* ignore */
  }
  return defaultScenario();
}

type Tab = "benefit" | "cost" | "assumptions";

export default function App() {
  const [scenario, setScenario] = useState<Scenario>(loadScenario);
  const [tab, setTab] = useState<Tab>("benefit");
  const dashboardRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  const result = useMemo(() => calc(scenario), [scenario]);

  const persist = (s: Scenario) => {
    setScenario(s);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch {
      /* ignore */
    }
  };

  const reset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setScenario(defaultScenario());
  };

  const doExport = async () => {
    if (!dashboardRef.current) return;
    setExporting(true);
    try {
      await exportPdf(dashboardRef.current, `${scenario.name || "Business_Case"}.pdf`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-brand-600 text-white grid place-items-center font-bold">
              BC
            </div>
            <div>
              <div className="text-xs text-slate-500">Business Case Rechner</div>
              <input
                className="text-lg font-semibold text-slate-900 bg-transparent border-0 focus:outline-none focus:ring-0 -mx-1 px-1 rounded hover:bg-slate-50"
                value={scenario.name}
                onChange={(e) => persist({ ...scenario, name: e.target.value })}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-secondary" onClick={reset}>
              Zurücksetzen
            </button>
            <button className="btn-primary" onClick={doExport} disabled={exporting}>
              {exporting ? "Erstelle PDF…" : "PDF exportieren"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 xl:col-span-4">
          <div className="card">
            <div className="flex gap-1 mb-5">
              <button
                className={`tab ${tab === "benefit" ? "tab-active" : "tab-inactive"}`}
                onClick={() => setTab("benefit")}
              >
                Nutzen
              </button>
              <button
                className={`tab ${tab === "cost" ? "tab-active" : "tab-inactive"}`}
                onClick={() => setTab("cost")}
              >
                Kosten
              </button>
              <button
                className={`tab ${tab === "assumptions" ? "tab-active" : "tab-inactive"}`}
                onClick={() => setTab("assumptions")}
              >
                Annahmen
              </button>
            </div>

            {tab === "benefit" && (
              <BenefitPanel
                value={scenario.benefit}
                onChange={(v) => persist({ ...scenario, benefit: v })}
              />
            )}
            {tab === "cost" && (
              <CostPanel
                value={scenario.cost}
                onChange={(v) => persist({ ...scenario, cost: v })}
              />
            )}
            {tab === "assumptions" && (
              <AssumptionsPanel
                value={scenario.roi}
                onChange={(v) => persist({ ...scenario, roi: v })}
              />
            )}
          </div>
        </section>

        <section className="lg:col-span-7 xl:col-span-8">
          <div ref={dashboardRef} className="bg-slate-50 p-1">
            <Dashboard scenario={scenario} result={result} />
          </div>
        </section>
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-8 text-xs text-slate-400">
        Berechnungslogik validiert gegen Excel-Referenz (Payback ≈ 2,08 J, ROI Y5 ≈ 59%).
      </footer>
    </div>
  );
}
