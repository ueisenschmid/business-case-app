import type {
  BenefitInputs,
  CalcResult,
  CostInputs,
  RoiInputs,
  Scenario,
  YearRow,
} from "./types";

export function calcAnnualBenefit(b: BenefitInputs): number {
  return b.ticketTimeMin * b.timeReductionPct * b.ticketVolumePa * b.costPerMinEur;
}

export function calcLicenseCostPa(c: CostInputs): number {
  return c.serviceUsers * c.licensePerUserPerMonth * 12;
}

export function calcAdminCostPa(c: CostInputs): number {
  return c.adminCostBase * c.adminOverheadPct;
}

export function calcRunningCost(c: CostInputs, yearIdx: number): number {
  const license = calcLicenseCostPa(c);
  const admin = yearIdx === 0 ? 0 : calcAdminCostPa(c);
  return license + admin;
}

export function calcImplCost(c: CostInputs, yearIdx: number): number {
  return yearIdx === 0 ? c.implCostY1 : 0;
}

export function calcExpectedBenefit(
  b: BenefitInputs,
  r: RoiInputs,
  yearIdx: number,
): number {
  const raw = calcAnnualBenefit(b);
  const adoption = r.adoptionRates[yearIdx] ?? 1;
  if (b.benefitType === "revenue_increase") {
    return r.grossMargin * adoption * raw;
  }
  return adoption * raw;
}

function npv(values: number[], rate: number): number {
  return values.reduce((acc, v, i) => acc + v / Math.pow(1 + rate, i + 1), 0);
}

function irr(cashFlows: number[]): number | null {
  const f = (rate: number) =>
    cashFlows.reduce((s, cf, i) => s + cf / Math.pow(1 + rate, i), 0);
  let low = -0.9;
  let high = 10;
  const fLow = f(low);
  const fHigh = f(high);
  if (fLow * fHigh > 0) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (low + high) / 2;
    const fMid = f(mid);
    if (Math.abs(fMid) < 1e-6) return mid;
    if (fLow * fMid < 0) high = mid;
    else low = mid;
  }
  return (low + high) / 2;
}

function paybackYears(years: YearRow[]): number | null {
  for (let i = 0; i < years.length; i++) {
    const y = years[i];
    if (y.cumProfitLoss >= 0) {
      const prevCum = i === 0 ? 0 : years[i - 1].cumProfitLoss;
      const gap = y.cumProfitLoss - prevCum;
      if (gap <= 0) return i + 1;
      const fraction = -prevCum / gap;
      return i + fraction;
    }
  }
  return null;
}

export function calc(scenario: Scenario): CalcResult {
  const { benefit, cost, roi } = scenario;
  const annualBenefit = calcAnnualBenefit(benefit);
  const years: YearRow[] = [];

  let cumCost = 0;
  let cumPl = 0;

  for (let i = 0; i < roi.horizonYears; i++) {
    const expBenefit = calcExpectedBenefit(benefit, roi, i);
    const implCost = calcImplCost(cost, i);
    const runningCost = calcRunningCost(cost, i);
    const totalCost = implCost + runningCost;
    const pl = expBenefit - totalCost;
    cumCost += totalCost;
    cumPl += pl;
    const roiPct = cumCost > 0 ? cumPl / cumCost : 0;
    const discountedPl = pl / Math.pow(1 + roi.discountRate, i + 1);

    years.push({
      year: i + 1,
      benefit: expBenefit,
      implCost,
      runningCost,
      totalCost,
      profitLoss: pl,
      cumCost,
      cumProfitLoss: cumPl,
      roiPct,
      discountedPl,
    });
  }

  const plStream = years.map((y) => y.profitLoss);
  const npvVal = npv(plStream, roi.discountRate);
  const irrVal = irr([-years[0].totalCost + years[0].benefit, ...plStream.slice(1)]);

  return {
    annualBenefit,
    years,
    npv: npvVal,
    irr: irrVal,
    paybackYears: paybackYears(years),
    roiFinalPct: years[years.length - 1]?.roiPct ?? 0,
    totalBenefit: years.reduce((s, y) => s + y.benefit, 0),
    totalCost: years.reduce((s, y) => s + y.totalCost, 0),
  };
}

export function defaultAdoption(horizonYears: number): number[] {
  const arr = new Array(horizonYears).fill(1);
  arr[0] = 0.25;
  return arr;
}

export function defaultScenario(horizonYears = 5): Scenario {
  return {
    name: "Base Case",
    benefit: {
      ticketTimeMin: 10,
      timeReductionPct: 0.26,
      ticketVolumePa: 82000,
      costPerMinEur: 0.5,
      benefitType: "cost_saving",
    },
    cost: {
      serviceUsers: 10,
      licensePerUserPerMonth: 75,
      adminCostBase: 80000,
      adminOverheadPct: 0.5,
      implCostY1: 80000,
    },
    roi: {
      horizonYears,
      discountRate: 0.05,
      grossMargin: 0.4,
      adoptionRates: defaultAdoption(horizonYears),
    },
  };
}
