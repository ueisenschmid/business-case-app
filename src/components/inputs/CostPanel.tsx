import type { CostInputs } from "../../calc/types";
import { NumberField } from "../NumberField";
import { calcAdminCostPa, calcLicenseCostPa } from "../../calc/engine";
import { fmtEur } from "../../calc/format";

interface Props {
  value: CostInputs;
  onChange: (v: CostInputs) => void;
}

export function CostPanel({ value, onChange }: Props) {
  const set = <K extends keyof CostInputs>(k: K, v: CostInputs[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Kosten</h3>
        <p className="text-sm text-slate-500">
          Einmalige Implementierung + laufende Lizenz- und Betriebskosten.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <NumberField
          label="Implementierung Jahr 1"
          value={value.implCostY1}
          onChange={(v) => set("implCostY1", v)}
          suffix="€"
          min={0}
        />
        <NumberField
          label="Service-User (Lizenzen)"
          value={value.serviceUsers}
          onChange={(v) => set("serviceUsers", v)}
          suffix="Nutzer"
          min={0}
        />
        <NumberField
          label="Lizenz pro Nutzer / Monat"
          value={value.licensePerUserPerMonth}
          onChange={(v) => set("licensePerUserPerMonth", v)}
          suffix="€"
          min={0}
        />
        <NumberField
          label="Admin-Basiskosten p.a."
          value={value.adminCostBase}
          onChange={(v) => set("adminCostBase", v)}
          suffix="€"
          min={0}
        />
        <NumberField
          label="Admin-Overhead"
          value={value.adminOverheadPct}
          onChange={(v) => set("adminOverheadPct", v)}
          suffix="%"
          asPercent
          min={0}
          max={200}
          hint="Anteil der Basiskosten, der als jährlicher Admin-Aufwand anfällt (ab Jahr 2)."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-lg bg-slate-100 border border-slate-200 px-4 py-3">
          <div className="label">Lizenzkosten p.a.</div>
          <div className="text-xl font-semibold text-slate-800 mt-1">
            {fmtEur(calcLicenseCostPa(value))}
          </div>
        </div>
        <div className="rounded-lg bg-slate-100 border border-slate-200 px-4 py-3">
          <div className="label">Admin-Aufwand p.a. (ab Y2)</div>
          <div className="text-xl font-semibold text-slate-800 mt-1">
            {fmtEur(calcAdminCostPa(value))}
          </div>
        </div>
      </div>
    </div>
  );
}
