import { describe, expect, it } from "vitest";
import { calc, calcAnnualBenefit, defaultScenario } from "./engine";

describe("engine matches Excel reference values", () => {
  it("annual benefit = 106,600 EUR (10 × 0.26 × 82000 × 0.5)", () => {
    const s = defaultScenario(5);
    expect(calcAnnualBenefit(s.benefit)).toBeCloseTo(106600, 2);
  });

  it("Year 1: benefit with 25% adoption = 26,650 EUR", () => {
    const s = defaultScenario(5);
    const r = calc(s);
    expect(r.years[0].benefit).toBeCloseTo(26650, 2);
  });

  it("Year 1 total cost = impl 80k + license 9k = 89k, admin only from Y2", () => {
    const s = defaultScenario(5);
    const r = calc(s);
    expect(r.years[0].totalCost).toBeCloseTo(89000, 2);
    expect(r.years[1].totalCost).toBeCloseTo(49000, 2);
  });

  it("Year 1 P/L = -62,350, Year 2-5 P/L = 57,600", () => {
    const s = defaultScenario(5);
    const r = calc(s);
    expect(r.years[0].profitLoss).toBeCloseTo(-62350, 2);
    expect(r.years[1].profitLoss).toBeCloseTo(57600, 2);
    expect(r.years[4].profitLoss).toBeCloseTo(57600, 2);
  });

  it("Cumulated PL after Y5 = 168,050", () => {
    const s = defaultScenario(5);
    const r = calc(s);
    expect(r.years[4].cumProfitLoss).toBeCloseTo(168050, 2);
  });

  it("Payback ≈ 2.08 years", () => {
    const s = defaultScenario(5);
    const r = calc(s);
    expect(r.paybackYears).not.toBeNull();
    expect(r.paybackYears!).toBeGreaterThan(2);
    expect(r.paybackYears!).toBeLessThan(2.15);
  });

  it("Final ROI ~59%", () => {
    const s = defaultScenario(5);
    const r = calc(s);
    expect(r.roiFinalPct).toBeGreaterThan(0.58);
    expect(r.roiFinalPct).toBeLessThan(0.60);
  });
});
