import { describe, it, expect } from "vitest";
import { round } from "@/lib/formulas/units";
import { computeRebar, REBAR_SIZES, type RebarSizeKey } from "@/lib/formulas/rebar";

/**
 * Rebar Calculator - known-answer tests (batch4 day5).
 * #4 bars, 3 in cover, 20 ft sticks, lap 40 diameters (= 20 in for #4) unless noted.
 * Every worked example, reference-table value and FAQ number is asserted.
 */

const run = (
  lengthFt: number,
  widthFt: number,
  spacingIn: number,
  size: RebarSizeKey = "4",
  stickFt = 20,
  pricePerStick = 12.75
) => {
  const s = REBAR_SIZES[size];
  return computeRebar({
    lengthFt,
    widthFt,
    spacingIn,
    barDiameterIn: s.diameterIn,
    lbPerFt: s.lbPerFt,
    coverIn: 3,
    stickFt,
    lapDiameters: 40,
    pricePerStick,
  });
};

describe("rebar - known answers", () => {
  it("bar sizes: #3 0.375 in 0.376 lb, #4 0.500 in 0.668 lb, #5 0.625 in 1.043 lb", () => {
    expect([REBAR_SIZES["3"].diameterIn, REBAR_SIZES["3"].lbPerFt]).toEqual([0.375, 0.376]);
    expect([REBAR_SIZES["4"].diameterIn, REBAR_SIZES["4"].lbPerFt]).toEqual([0.5, 0.668]);
    expect([REBAR_SIZES["5"].diameterIn, REBAR_SIZES["5"].lbPerFt]).toEqual([0.625, 1.043]);
  });

  it("example 1: 20x20 ft, 18 in, #4 -> 14 bars each way, 19.5 ft runs, 28 sticks, 546 ft, 364.7 lb", () => {
    const r = run(20, 20, 18);
    expect(r.lengthDir.bars).toBe(14);
    expect(r.widthDir.bars).toBe(14);
    expect(round(r.lengthDir.runFt, 2)).toBe(19.5);
    expect(r.sticks).toBe(28);
    expect(round(r.feet, 2)).toBe(546);
    expect(round(r.weightLb, 1)).toBe(364.7);
  });

  it("example 2: 10x10 ft, 12 in, #4 -> 10 bars each way, 9.5 ft runs, 2 bars/stick, 10 sticks, 190 ft, 126.9 lb", () => {
    const r = run(10, 10, 12);
    expect(r.lengthDir.bars).toBe(10);
    expect(round(r.lengthDir.runFt, 2)).toBe(9.5);
    expect(r.sticks).toBe(10); // 5 per direction, 2 bars per 20 ft stick
    expect(round(r.feet, 2)).toBe(190);
    expect(round(r.weightLb, 1)).toBe(126.9);
  });

  it("example 3: 30x24 ft, 16 in, #4 -> 18 bars/29.5 ft/36 sticks + 23 bars/23.5 ft/46 sticks = 82 sticks, 1139.83 ft, 761.4 lb", () => {
    const r = run(30, 24, 16);
    // bars along the 30 ft length, spaced across the 24 ft width
    expect(r.lengthDir.bars).toBe(18);
    expect(round(r.lengthDir.runFt, 2)).toBe(29.5);
    expect(r.lengthDir.sticks).toBe(36);
    expect(round(r.lengthDir.feet, 2)).toBe(561);
    // bars along the 24 ft width, spaced across the 30 ft length
    expect(r.widthDir.bars).toBe(23);
    expect(round(r.widthDir.runFt, 2)).toBe(23.5);
    expect(r.widthDir.sticks).toBe(46);
    expect(round(r.widthDir.feet, 2)).toBe(578.83);
    expect(r.sticks).toBe(82);
    expect(round(r.feet, 2)).toBe(1139.83);
    expect(round(r.weightLb, 1)).toBe(761.4);
  });

  it("example 4: 12x12 ft, #3 at 12 in (lap 15 in) -> 12 bars each way, 11.5 ft runs, 24 sticks, 276 ft, 103.8 lb", () => {
    const r = run(12, 12, 12, "3");
    expect(r.lengthDir.bars).toBe(12);
    expect(round(r.lengthDir.runFt, 2)).toBe(11.5);
    expect(r.sticks).toBe(24);
    expect(round(r.feet, 2)).toBe(276);
    expect(round(r.weightLb, 1)).toBe(103.8);
    expect(round(r.lapFt * 12, 0)).toBe(15); // lap = 40 x 0.375 in = 15 in
  });

  it("reference table (#4, 3 in cover, 20 ft sticks): feet / sticks by slab and spacing", () => {
    // [L, W, [ [spacing, feet, sticks], ... ] ]
    const cases: [number, number, [number, number, number][]][] = [
      [10, 10, [[12, 190, 10], [16, 152, 8], [18, 133, 8], [24, 95, 6]]],
      [12, 12, [[12, 276, 24], [16, 207, 18], [18, 184, 16], [24, 138, 12]]],
      [20, 20, [[12, 780, 40], [16, 585, 30], [18, 546, 28], [24, 390, 20]]],
      [24, 24, [[12, 1208, 96], [16, 906, 72], [18, 805.33, 64], [24, 604, 48]]],
    ];
    for (const [L, W, rows] of cases) {
      for (const [spacing, feet, sticks] of rows) {
        const r = run(L, W, spacing);
        expect(round(r.feet, 2), `${L}x${W} @ ${spacing}in feet`).toBe(feet);
        expect(r.sticks, `${L}x${W} @ ${spacing}in sticks`).toBe(sticks);
      }
    }
  });

  it("24x24 at 18 in is 805.33 ft, shown as 805 in the table", () => {
    const r = run(24, 24, 18);
    expect(round(r.feet, 2)).toBe(805.33);
    expect(round(r.feet, 0)).toBe(805);
  });

  it("FAQ: a 10x10 slab needs about 10 sticks of 20 ft #4 at 12 in", () => {
    expect(run(10, 10, 12).sticks).toBe(10);
  });

  it("FAQ: weight per foot is 0.376 / 0.668 / 1.043 lb for #3 / #4 / #5", () => {
    expect(REBAR_SIZES["3"].lbPerFt).toBe(0.376);
    expect(REBAR_SIZES["4"].lbPerFt).toBe(0.668);
    expect(REBAR_SIZES["5"].lbPerFt).toBe(1.043);
  });

  it("FAQ: 40-diameter lap is about 15 in (#3), 20 in (#4), 25 in (#5)", () => {
    expect(round(run(12, 12, 12, "3").lapFt * 12, 0)).toBe(15);
    expect(round(run(20, 20, 18, "4").lapFt * 12, 0)).toBe(20);
    expect(round(run(24, 24, 24, "5").lapFt * 12, 0)).toBe(25);
  });

  it("cost = sticks x price per stick", () => {
    const r = run(20, 20, 18, "4", 20, 12.75);
    expect(r.sticks).toBe(28);
    expect(round(r.cost, 2)).toBe(round(28 * 12.75, 2));
  });

  it("10 ft sticks splice more often than 20 ft sticks on a long run", () => {
    const twenty = run(30, 24, 16, "4", 20);
    const ten = run(30, 24, 16, "4", 10);
    expect(ten.sticks).toBeGreaterThan(twenty.sticks);
  });

  it("zero / empty input is safe", () => {
    const z = run(0, 0, 18);
    expect(z.feet).toBe(0);
    expect(z.sticks).toBe(0);
    expect(z.weightLb).toBe(0);
    expect(z.cost).toBe(0);
  });
});
