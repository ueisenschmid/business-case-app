import type { RoiInputs } from "../../calc/types";
import { NumberField } from "../NumberField";
import { defaultAdoption } from "../../calc/engine";

interface Props {
  value: RoiInputs;
  onChange: (v: RoiInputs) => void;
}

export function AssumptionsPanel({ value, onChange }: Props) {
  const set = <K extends keyof RoiInputs>(k: K, v: RoiInputs[K]) =>
    onChange({ ...value, [k]: v });

  const changeHorizon = (h: number) => {
    const clamped = Math.max(3, Math.min(10, Math.round(h)));
    const rates = defaultAdoption(clamped);
    for (let i = 0; i < Math.min(clamped, value.adoptionRates.length); i++) {
      rates[i] = value.adoptionRates[i];
    }
    onChange({ ...value, horizonYears: clamped, adoptionRates: rates });
  };

  const setAdoption = (i: number, v: number) => {
    const arr = [...value.adoptionRates];
    arr[i] = v;
    set("adoptionRates", arr);
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Annahmen & ROI-Parameter</h3>
        <p className="text-sm text-slate-500">
          Zeithorizont, Diskontierung und Adoptionskurve.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <NumberField
          label="Zeithorizont"
          value={value.horizonYears}
          onChange={changeHorizon}
          suffix="Jahre"
          min={3}
          max={10}
          step={1}
        />
        <NumberField
          label="Diskontsatz"
          value={value.discountRate}
          onChange={(v) => set("discountRate", v)}
          suffix="%"
          asPercent
          min={0}
          max={50}
        />
        <NumberField
          label="Bruttomarge"
          value={value.grossMargin}
          onChange={(v) => set("grossMargin", v)}
          suffix="%"
          asPercent
          min={0}
          max={100}
          hint="Wird nur angewendet, wenn Impact-Typ = Revenue Increase."
        />
      </div>

      <div>
        <div className="label mb-2">Adoption pro Jahr</div>
        <div className="grid grid-cols-5 gap-3">
          {value.adoptionRates.map((r, i) => (
            <NumberField
              key={i}
              label={`Jahr ${i + 1}`}
              value={r}
              onChange={(v) => setAdoption(i, v)}
              suffix="%"
              asPercent
              min={0}
              max={100}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
