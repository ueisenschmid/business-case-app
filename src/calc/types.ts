export type BenefitType = "cost_saving" | "revenue_increase";

export interface BenefitInputs {
  ticketTimeMin: number;
  timeReductionPct: number;
  ticketVolumePa: number;
  costPerMinEur: number;
  benefitType: BenefitType;
}

export interface CostInputs {
  serviceUsers: number;
  licensePerUserPerMonth: number;
  adminCostBase: number;
  adminOverheadPct: number;
  implCostY1: number;
}

export interface RoiInputs {
  horizonYears: number;
  discountRate: number;
  grossMargin: number;
  adoptionRates: number[];
}

export interface Scenario {
  name: string;
  benefit: BenefitInputs;
  cost: CostInputs;
  roi: RoiInputs;
}

export interface YearRow {
  year: number;
  benefit: number;
  implCost: number;
  runningCost: number;
  totalCost: number;
  profitLoss: number;
  cumCost: number;
  cumProfitLoss: number;
  roiPct: number;
  discountedPl: number;
}

export interface CalcResult {
  annualBenefit: number;
  years: YearRow[];
  npv: number;
  irr: number | null;
  paybackYears: number | null;
  roiFinalPct: number;
  totalBenefit: number;
  totalCost: number;
}
