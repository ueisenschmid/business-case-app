import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CalcResult, Scenario } from "../calc/types";
import { tornado } from "../calc/sensitivity";
import { fmtEur, fmtPct, fmtYears } from "../calc/format";

interface Props {
  scenario: Scenario;
  result: CalcResult;
}

function KpiCard({
  label,
  value,
  tone = "default",
  hint,
}: {
  label: string;
  value: string;
  tone?: "positive" | "negative" | "default";
  hint?: string;
}) {
  const toneClass =
    tone === "positive"
      ? "text-emerald-600"
      : tone === "negative"
        ? "text-rose-600"
        : "text-slate-900";
  return (
    <div className="card">
      <div className="label">{label}</div>
      <div className={`mt-2 text-2xl font-semibold ${toneClass}`}>{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-400">{hint}</div>}
    </div>
  );
}

export function Dashboard({ scenario, result }: Props) {
  const chartData = result.years.map((y) => ({
    year: `J${y.year}`,
    Nutzen: Math.round(y.benefit),
    Kosten: Math.round(-y.totalCost),
    "P/L": Math.round(y.profitLoss),
    "Kum. P/L": Math.round(y.cumProfitLoss),
    "ROI %": +(y.roiPct * 100).toFixed(1),
  }));

  const tornadoData = tornado(scenario).map((r) => ({
    label: r.label,
    low: Math.round(r.low - r.baseline),
    high: Math.round(r.high - r.baseline),
  }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          label="NPV"
          value={fmtEur(result.npv)}
          tone={result.npv >= 0 ? "positive" : "negative"}
          hint={`bei ${fmtPct(scenario.roi.discountRate)} Diskontsatz`}
        />
        <KpiCard
          label="IRR"
          value={result.irr == null ? "—" : fmtPct(result.irr)}
        />
        <KpiCard
          label="Payback"
          value={fmtYears(result.paybackYears)}
          tone={
            result.paybackYears != null && result.paybackYears < scenario.roi.horizonYears
              ? "positive"
              : "negative"
          }
        />
        <KpiCard
          label={`ROI nach ${scenario.roi.horizonYears}J`}
          value={fmtPct(result.roiFinalPct)}
          tone={result.roiFinalPct >= 0 ? "positive" : "negative"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card">
          <div className="mb-3">
            <h4 className="font-semibold text-slate-900">Nutzen vs. Kosten pro Jahr</h4>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="year" />
              <YAxis tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
              <Tooltip
                formatter={(v) => fmtEur(Math.abs(Number(v)))}
                labelFormatter={(l) => l}
              />
              <Legend />
              <ReferenceLine y={0} stroke="#94a3b8" />
              <Bar dataKey="Nutzen" fill="#22c55e" />
              <Bar dataKey="Kosten" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="mb-3">
            <h4 className="font-semibold text-slate-900">Kumulierter Cashflow</h4>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="year" />
              <YAxis tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
              <Tooltip formatter={(v) => fmtEur(Number(v))} />
              <ReferenceLine y={0} stroke="#94a3b8" />
              <Line
                type="monotone"
                dataKey="Kum. P/L"
                stroke="#2b4fe0"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="mb-3">
          <h4 className="font-semibold text-slate-900">Jahresübersicht</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-200">
                <th className="py-2 pr-4">Jahr</th>
                <th className="py-2 pr-4 text-right">Nutzen</th>
                <th className="py-2 pr-4 text-right">Impl.</th>
                <th className="py-2 pr-4 text-right">Laufend</th>
                <th className="py-2 pr-4 text-right">Gesamtkosten</th>
                <th className="py-2 pr-4 text-right">P/L</th>
                <th className="py-2 pr-4 text-right">Kum. P/L</th>
                <th className="py-2 pr-4 text-right">ROI</th>
              </tr>
            </thead>
            <tbody>
              {result.years.map((y) => (
                <tr key={y.year} className="border-b border-slate-100">
                  <td className="py-2 pr-4 font-medium">Jahr {y.year}</td>
                  <td className="py-2 pr-4 text-right">{fmtEur(y.benefit)}</td>
                  <td className="py-2 pr-4 text-right">{fmtEur(y.implCost)}</td>
                  <td className="py-2 pr-4 text-right">{fmtEur(y.runningCost)}</td>
                  <td className="py-2 pr-4 text-right">{fmtEur(y.totalCost)}</td>
                  <td
                    className={`py-2 pr-4 text-right font-medium ${
                      y.profitLoss >= 0 ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {fmtEur(y.profitLoss)}
                  </td>
                  <td
                    className={`py-2 pr-4 text-right ${
                      y.cumProfitLoss >= 0 ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {fmtEur(y.cumProfitLoss)}
                  </td>
                  <td className="py-2 pr-4 text-right">{fmtPct(y.roiPct)}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-slate-300 font-semibold">
                <td className="py-2 pr-4">Summe</td>
                <td className="py-2 pr-4 text-right">{fmtEur(result.totalBenefit)}</td>
                <td className="py-2 pr-4 text-right"></td>
                <td className="py-2 pr-4 text-right"></td>
                <td className="py-2 pr-4 text-right">{fmtEur(result.totalCost)}</td>
                <td
                  className={`py-2 pr-4 text-right ${
                    result.totalBenefit - result.totalCost >= 0
                      ? "text-emerald-600"
                      : "text-rose-600"
                  }`}
                >
                  {fmtEur(result.totalBenefit - result.totalCost)}
                </td>
                <td></td>
                <td className="py-2 pr-4 text-right">{fmtPct(result.roiFinalPct)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="mb-3">
          <h4 className="font-semibold text-slate-900">Sensitivitätsanalyse (±20% NPV-Impact)</h4>
          <p className="text-xs text-slate-500 mt-1">
            Zeigt, wie stark ein Parameter den NPV verändert, wenn er um ±20% vom Basiswert
            abweicht. Der stärkste Hebel steht oben.
          </p>
        </div>
        <ResponsiveContainer width="100%" height={Math.max(220, tornadoData.length * 34)}>
          <BarChart data={tornadoData} layout="vertical" stackOffset="sign">
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              type="number"
              tickFormatter={(v) => `${Math.round(v / 1000)}k`}
            />
            <YAxis type="category" dataKey="label" width={180} />
            <Tooltip formatter={(v) => fmtEur(Number(v))} />
            <ReferenceLine x={0} stroke="#0f172a" />
            <Bar dataKey="low" stackId="s" fill="#ef4444">
              {tornadoData.map((_, i) => (
                <Cell key={i} />
              ))}
            </Bar>
            <Bar dataKey="high" stackId="s" fill="#22c55e" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
