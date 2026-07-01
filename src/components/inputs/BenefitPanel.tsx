import type { BenefitInputs } from "../../calc/types";
import { NumberField } from "../NumberField";
import { calcAnnualBenefit } from "../../calc/engine";
import { fmtEur } from "../../calc/format";

interface Props {
  value: BenefitInputs;
  onChange: (v: BenefitInputs) => void;
}

export function BenefitPanel({ value, onChange }: Props) {
  const set = <K extends keyof BenefitInputs>(k: K, v: BenefitInputs[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Nutzenanalyse</h3>
        <p className="text-sm text-slate-500">
          Kalkulation des jährlichen Business-Value nach dem multiplikativen Modell.
        </p>
      </div>

      <label className="block">
        <span className="label">Impact-Typ</span>
        <select
          className="input mt-1"
          value={value.benefitType}
          onChange={(e) => set("benefitType", e.target.value as BenefitInputs["benefitType"])}
        >
          <option value="cost_saving">Cost Saving p.a.</option>
          <option value="revenue_increase">Revenue Increase p.a.</option>
        </select>
        <span className="mt-1 block text-xs text-slate-400">
          Revenue Increase wendet zusätzlich die Bruttomarge an.
        </span>
      </label>

      <div className="grid grid-cols-2 gap-4">
        <NumberField
          label="Bearbeitungszeit pro Ticket"
          value={value.ticketTimeMin}
          onChange={(v) => set("ticketTimeMin", v)}
          suffix="min"
          min={0}
        />
        <NumberField
          label="Zeitreduktion durch Technologie"
          value={value.timeReductionPct}
          onChange={(v) => set("timeReductionPct", v)}
          suffix="%"
          asPercent
          min={0}
          max={100}
        />
        <NumberField
          label="Ticket-Volumen pro Jahr"
          value={value.ticketVolumePa}
          onChange={(v) => set("ticketVolumePa", v)}
          suffix="/ Jahr"
          min={0}
        />
        <NumberField
          label="Kostensatz"
          value={value.costPerMinEur}
          onChange={(v) => set("costPerMinEur", v)}
          suffix="€/min"
          min={0}
        />
      </div>

      <div className="rounded-lg bg-brand-50 border border-brand-100 px-4 py-3">
        <div className="label">Jährlicher Bruttonutzen</div>
        <div className="text-2xl font-semibold text-brand-900 mt-1">
          {fmtEur(calcAnnualBenefit(value))}
        </div>
        <div className="text-xs text-slate-500 mt-1">
          = {value.ticketTimeMin} min × {(value.timeReductionPct * 100).toFixed(0)}% ×{" "}
          {value.ticketVolumePa.toLocaleString("de-DE")} ×{" "}
          {value.costPerMinEur.toFixed(2)} €/min
        </div>
      </div>
    </div>
  );
}
