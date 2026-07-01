const eur = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const eurCents = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 2,
});
const pct = new Intl.NumberFormat("de-DE", {
  style: "percent",
  maximumFractionDigits: 1,
});
const num = new Intl.NumberFormat("de-DE");

export const fmtEur = (v: number) => eur.format(v);
export const fmtEurCents = (v: number) => eurCents.format(v);
export const fmtPct = (v: number) => pct.format(v);
export const fmtNum = (v: number) => num.format(v);
export const fmtYears = (v: number | null) =>
  v == null ? "—" : `${v.toFixed(2)} Jahre`;
