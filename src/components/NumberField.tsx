interface Props {
  label: string;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
  hint?: string;
  asPercent?: boolean;
}

export function NumberField({
  label,
  value,
  onChange,
  suffix,
  step,
  min,
  max,
  hint,
  asPercent,
}: Props) {
  const displayValue = asPercent ? value * 100 : value;
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="mt-1 flex items-center gap-2">
        <input
          type="number"
          className="input"
          value={Number.isFinite(displayValue) ? displayValue : ""}
          step={step ?? (asPercent ? 1 : "any")}
          min={min}
          max={max}
          onChange={(e) => {
            const raw = parseFloat(e.target.value);
            if (Number.isNaN(raw)) {
              onChange(0);
              return;
            }
            onChange(asPercent ? raw / 100 : raw);
          }}
        />
        {suffix && <span className="text-sm text-slate-500 shrink-0">{suffix}</span>}
      </div>
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}
