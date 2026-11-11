import { describe, it, expect } from "vitest";
import { round } from "@/lib/formulas/units";
import {
  computeCrushedStone,
  coveragePerTon,
  STONE_TYPES,
  STONE_PRICE_PER_TON,
  type StoneInput,
} from "@/lib/formulas/crushedStone";

/**
 * Crushed Stone Calculator - known-answer tests (batch5 day1).
 * Shared densities: #57 = 1.40 t/yd3, crusher run = 1.50 t/yd3. 5% waste, 15 t truck.
 * Every worked example, reference-table value and FAQ number is asserted.
 */

const S57 = STONE_TYPES.s57.density; // 1.40
const CR = STONE_TYPES.crusherRun.density; // 1.50

const base: Omit<StoneInput, "areas" | "densityTonsPerCuYd" | "depthIn"> = {
  wastePct: 5,
  truckTons: 14,
  pricePerTon: STONE_PRICE_PER_TON.s57,
};
const run = (sqft: number, depthIn: number, density: number, over: Partial<StoneInput> = {}) =>
  computeCrushedStone({ ...base, areas: [{ shape: "area", directSqFt: sqft }], depthIn, densityTonsPerCuYd: density, ...over });

describe("crushed stone - known answers", () => {
  it("shared densities: #57 = 1.40, crusher run = 1.50 t/yd3", () => {
    expect(S57).toBe(1.4);
    expect(CR).toBe(1.5);
  });

  it("clean sizes share 1.40; dense graded and fines share 1.50", () => {
    expect(STONE_TYPES.s3.density).toBe(1.4);
    expect(STONE_TYPES.s8.density).toBe(1.4);
    expect(STONE_TYPES.screenings.density).toBe(1.5);
  });

  it("example 1: 12x24 ft driveway top, #57, 4 in -> 96 cu ft, 3.56 cu yd, 4.98 t, 5.23 with waste, 1 load", () => {
    const r = run(12 * 24, 4, S57);
    expect(round(r.cubicFeet, 2)).toBe(96);
    expect(round(r.cubicYards, 2)).toBe(3.56);
    expect(round(r.tons, 2)).toBe(4.98);
    expect(round(r.tonsWithWaste, 2)).toBe(5.23);
    expect(r.truckloads).toBe(1);
  });

  it("example 2: 12x24 ft base, crusher run, 6 in -> 144 cu ft, 5.33 cu yd, 8.00 t, 8.40 with waste, 1 load at 14 t", () => {
    const r = run(12 * 24, 6, CR);
    expect(round(r.cubicFeet, 2)).toBe(144);
    expect(round(r.cubicYards, 2)).toBe(5.33);
    expect(round(r.tons, 2)).toBe(8);
    expect(round(r.tonsWithWaste, 2)).toBe(8.4);
    expect(r.truckloads).toBe(1); // 8.40 / 14 -> 1
  });

  it("example 3: 10x10 ft path, #57, 3 in -> 25 cu ft, 0.93 cu yd, 1.30 t, 1.36 with waste", () => {
    const r = run(10 * 10, 3, S57);
    expect(round(r.cubicFeet, 2)).toBe(25);
    expect(round(r.cubicYards, 2)).toBe(0.93);
    expect(round(r.tons, 2)).toBe(1.3);
    expect(round(r.tonsWithWaste, 2)).toBe(1.36);
  });

  it("example 4: 1,000 sq ft parking, crusher run, 4 in -> 333.33 cu ft, 12.35 cu yd, 18.52 t, 19.44 with waste, 2 loads", () => {
    const r = run(1000, 4, CR);
    expect(round(r.cubicFeet, 2)).toBe(333.33);
    expect(round(r.cubicYards, 2)).toBe(12.35);
    expect(round(r.tons, 2)).toBe(18.52);
    expect(round(r.tonsWithWaste, 2)).toBe(19.44);
    expect(r.truckloads).toBe(2);
  });

  it("example 5: coverage of 1 ton, #57 = 115.7 / 77.1 / 57.9 / 38.6 sq ft at 2/3/4/6 in", () => {
    expect(round(coveragePerTon(2, S57), 1)).toBe(115.7);
    expect(round(coveragePerTon(3, S57), 1)).toBe(77.1);
    expect(round(coveragePerTon(4, S57), 1)).toBe(57.9);
    expect(round(coveragePerTon(6, S57), 1)).toBe(38.6);
  });

  it("example 5: coverage of 1 ton, crusher run = 108 / 72 / 54 / 36 sq ft", () => {
    expect(round(coveragePerTon(2, CR), 0)).toBe(108);
    expect(round(coveragePerTon(3, CR), 0)).toBe(72);
    expect(round(coveragePerTon(4, CR), 0)).toBe(54);
    expect(round(coveragePerTon(6, CR), 0)).toBe(36);
  });

  it("FAQ: a ton of #57 covers about 116 / 77 / 58 sq ft at 2 / 3 / 4 in; crusher run about 54 at 4 in", () => {
    expect(round(coveragePerTon(2, S57), 0)).toBe(116);
    expect(round(coveragePerTon(3, S57), 0)).toBe(77);
    expect(round(coveragePerTon(4, S57), 0)).toBe(58);
    expect(round(coveragePerTon(4, CR), 0)).toBe(54);
  });

  it("reference table: tons of #57 (1.40 t/yd3, before waste) by area and depth", () => {
    // [sqft, [ [depth, tons], ... ]]
    const cases: [number, [number, number][]][] = [
      [100, [[2, 0.86], [3, 1.3], [4, 1.73], [6, 2.59]]],
      [250, [[2, 2.16], [3, 3.24], [4, 4.32], [6, 6.48]]],
      [500, [[2, 4.32], [3, 6.48], [4, 8.64], [6, 12.96]]],
      [1000, [[2, 8.64], [3, 12.96], [4, 17.28], [6, 25.93]]],
    ];
    for (const [sqft, rows] of cases) {
      for (const [depth, tons] of rows) {
        expect(round(run(sqft, depth, S57).tons, 2), `${sqft} sq ft @ ${depth} in`).toBe(tons);
      }
    }
  });

  it("FAQ: 12x24 ft at 4 in of #57 is about 5 tons", () => {
    expect(Math.round(run(12 * 24, 4, S57).tons)).toBe(5);
  });

  it("truckloads use ceilCount on tons with waste (default 14 t full-size truck)", () => {
    expect(run(12 * 24, 4, S57).truckloads).toBe(1); // 5.23 / 14 -> 1
    expect(run(12 * 24, 6, CR).truckloads).toBe(1); // 8.40 / 14 -> 1
    expect(run(1000, 4, CR).truckloads).toBe(2); // 19.44 / 14 = 1.39 -> 2
    expect(run(1000, 4, CR, { truckTons: 7 }).truckloads).toBe(3); // 19.44 / 7 = 2.78 -> 3
  });

  it("just over a full load rounds up: 14.01 tons gives 2 truckloads at 14 t", () => {
    const r = run(772, 4, S57); // 772 sq ft, 4 in, #57 -> 14.01 tons with waste
    expect(round(r.tonsWithWaste, 2)).toBe(14.01);
    expect(r.truckloads).toBe(2);
  });

  it("default prices are the cited midpoints: #57/#3/#8 $45, crusher run and screenings $37.50", () => {
    expect(STONE_PRICE_PER_TON.s57).toBe(45);
    expect(STONE_PRICE_PER_TON.s3).toBe(45);
    expect(STONE_PRICE_PER_TON.s8).toBe(45);
    expect(STONE_PRICE_PER_TON.crusherRun).toBe(37.5);
    expect(STONE_PRICE_PER_TON.screenings).toBe(37.5);
  });

  it("cost = tons with waste x price per ton", () => {
    // #57 default $45: 5.23 t with waste -> about $235
    const s57 = run(12 * 24, 4, S57, { pricePerTon: STONE_PRICE_PER_TON.s57 });
    expect(round(s57.cost, 0)).toBe(235);
    // crusher run default $37.50: 8.40 t with waste -> $315
    const cr = run(12 * 24, 6, CR, { pricePerTon: STONE_PRICE_PER_TON.crusherRun });
    expect(round(cr.cost, 2)).toBe(315);
  });

  it("zero / empty input is safe", () => {
    const z = computeCrushedStone({ ...base, areas: [], depthIn: 4, densityTonsPerCuYd: S57 });
    expect(z.tons).toBe(0);
    expect(z.tonsWithWaste).toBe(0);
    expect(z.truckloads).toBe(0);
    expect(z.cost).toBe(0);
  });
});
