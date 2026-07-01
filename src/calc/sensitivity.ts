import { calc } from "./engine";
import type { Scenario } from "./types";

export interface SensitivityRow {
  label: string;
  low: number;
  high: number;
  baseline: number;
  delta: number;
}

type Getter = (s: Scenario) => number;
type Setter = (s: Scenario, v: number) => Scenario;

const DRIVERS: { label: string; get: Getter; set: Setter; deltaPct: number }[] = [
  {
    label: "Ticket-Volumen",
    get: (s) => s.benefit.ticketVolumePa,
    set: (s, v) => ({ ...s, benefit: { ...s.benefit, ticketVolumePa: v } }),
    deltaPct: 0.2,
  },
  {
    label: "Zeitreduktion",
    get: (s) => s.benefit.timeReductionPct,
    set: (s, v) => ({ ...s, benefit: { ...s.benefit, timeReductionPct: v } }),
    deltaPct: 0.2,
  },
  {
    label: "Kostensatz €/min",
    get: (s) => s.benefit.costPerMinEur,
    set: (s, v) => ({ ...s, benefit: { ...s.benefit, costPerMinEur: v } }),
    deltaPct: 0.2,
  },
  {
    label: "Bearbeitungszeit",
    get: (s) => s.benefit.ticketTimeMin,
    set: (s, v) => ({ ...s, benefit: { ...s.benefit, ticketTimeMin: v } }),
    deltaPct: 0.2,
  },
  {
    label: "Implementierungskosten",
    get: (s) => s.cost.implCostY1,
    set: (s, v) => ({ ...s, cost: { ...s.cost, implCostY1: v } }),
    deltaPct: 0.2,
  },
  {
    label: "Lizenzkosten €/User·Monat",
    get: (s) => s.cost.licensePerUserPerMonth,
    set: (s, v) => ({ ...s, cost: { ...s.cost, licensePerUserPerMonth: v } }),
    deltaPct: 0.2,
  },
  {
    label: "Admin-Aufwand",
    get: (s) => s.cost.adminCostBase * s.cost.adminOverheadPct,
    set: (s, v) => {
      const factor = v / (s.cost.adminCostBase * s.cost.adminOverheadPct || 1);
      return {
        ...s,
        cost: { ...s.cost, adminOverheadPct: s.cost.adminOverheadPct * factor },
      };
    },
    deltaPct: 0.2,
  },
  {
    label: "Diskontsatz",
    get: (s) => s.roi.discountRate,
    set: (s, v) => ({ ...s, roi: { ...s.roi, discountRate: v } }),
    deltaPct: 0.5,
  },
];

export function tornado(scenario: Scenario): SensitivityRow[] {
  const baseline = calc(scenario).npv;
  const rows = DRIVERS.map((d) => {
    const base = d.get(scenario);
    const lowVal = base * (1 - d.deltaPct);
    const highVal = base * (1 + d.deltaPct);
    const low = calc(d.set(scenario, lowVal)).npv;
    const high = calc(d.set(scenario, highVal)).npv;
    return {
      label: d.label,
      low,
      high,
      baseline,
      delta: Math.abs(high - low),
    };
  });
  return rows.sort((a, b) => b.delta - a.delta);
}
