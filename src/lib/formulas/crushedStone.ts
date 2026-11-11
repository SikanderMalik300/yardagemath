/** Crushed Stone Calculator formula (batch5 day1). Reuses the shared area + yard math; adds truckloads. */
import { areaSqFt, volumeCuFt, cubicYards, withWaste, tons as tonsFrom, type Shape } from "./volume";
import { ceilCount } from "./units";
import { DENSITY_TONS_PER_CUYD } from "../constants";

export type StoneShape = Shape | "area";

/**
 * Crushed stone sizes, each with a density in tons per cubic yard. Clean,
 * open-graded sizes (#57, #3, #8) share the #57 unit weight (1.40 t/yd3); dense
 * graded stone and fines (crusher run, screenings) share the heavier crusher-run
 * weight (1.50 t/yd3), matching the open-graded vs dense-graded split described by
 * Vulcan Materials and Luck Stone. VERIFY unit weights against the cited quarry /
 * supplier pages.
 */
export const STONE_TYPES = {
  s57: { label: "#57 (3/4 to 1 in)", density: DENSITY_TONS_PER_CUYD.crushedStone },
  crusherRun: { label: "Crusher run / #411 / dense grade", density: DENSITY_TONS_PER_CUYD.crusherRun },
  s3: { label: "#3 (1.5 to 2.5 in)", density: DENSITY_TONS_PER_CUYD.crushedStone },
  s8: { label: "#8 (3/8 to 1/2 in)", density: DENSITY_TONS_PER_CUYD.crushedStone },
  screenings: { label: "Stone dust / screenings", density: DENSITY_TONS_PER_CUYD.crusherRun },
  custom: { label: "Custom (lb per cu yd)", density: DENSITY_TONS_PER_CUYD.crushedStone },
} as const;
export type StoneTypeKey = keyof typeof STONE_TYPES;

/**
 * Default price per ton by size, the midpoint of the cited Gravel Monkey 2026
 * ranges: #57 / #3 / #8 use the 3/4 in crushed stone range $30-60 (midpoint $45);
 * crusher run uses $25-50 (midpoint $37.50). Gravel Monkey does not list stone
 * dust/screenings, so screenings uses the crusher run midpoint $37.50.
 */
export const STONE_PRICE_PER_TON: Record<StoneTypeKey, number> = {
  s57: 45,
  crusherRun: 37.5,
  s3: 45,
  s8: 45,
  screenings: 37.5,
  custom: 45,
};

export const STONE_DEPTH_PRESETS = [
  { label: "Top layer", depthIn: 2 },
  { label: "Path", depthIn: 3 },
  { label: "Driveway", depthIn: 4 },
  { label: "Base", depthIn: 6 },
] as const;

/** Truck sizes in tons. Default 14 (full-size). A full-size dump truck carries up
 * to about 14 tons, smaller trucks about 6.5 to 7.5 tons (Dirt Connections). */
export const STONE_TRUCK_TONS = [7, 14] as const;

export interface StoneArea {
  shape: StoneShape;
  lengthFt?: number;
  widthFt?: number;
  diameterFt?: number;
  baseFt?: number;
  heightFt?: number;
  directSqFt?: number;
}

export interface StoneInput {
  areas: StoneArea[];
  depthIn: number;
  wastePct: number;
  /** Density in tons per cubic yard (the component resolves the size, incl. a custom lb/yd entry). */
  densityTonsPerCuYd: number;
  truckTons: number;
  pricePerTon: number;
}

export interface StoneResult {
  areaSqFt: number;
  cubicFeet: number;
  cubicYards: number;
  tons: number; // before waste
  tonsWithWaste: number;
  coveragePerTon: number; // sq ft one ton covers at this depth
  truckloads: number;
  cost: number;
}

/** Area of one entry, in square feet. */
export function stoneArea(a: StoneArea): number {
  if (a.shape === "area") return Math.max(0, a.directSqFt ?? 0);
  return areaSqFt(a.shape, {
    length: a.lengthFt,
    width: a.widthFt,
    diameter: a.diameterFt,
    base: a.baseFt,
    height: a.heightFt,
  });
}

/** Square feet one ton covers at the given depth: (27 / density) / (depth / 12). */
export function coveragePerTon(depthIn: number, densityTonsPerCuYd: number): number {
  if (depthIn <= 0 || densityTonsPerCuYd <= 0) return 0;
  return (27 / densityTonsPerCuYd) / (depthIn / 12);
}

export function computeCrushedStone(input: StoneInput): StoneResult {
  const area = input.areas.reduce((sum, a) => sum + stoneArea(a), 0);
  const cuft = volumeCuFt(area, input.depthIn);
  const cuyd = cubicYards(cuft);
  const t = tonsFrom(cuyd, input.densityTonsPerCuYd);
  const tWaste = withWaste(t, input.wastePct);
  const truckloads = input.truckTons > 0 ? ceilCount(tWaste / input.truckTons) : 0;
  return {
    areaSqFt: area,
    cubicFeet: cuft,
    cubicYards: cuyd,
    tons: t,
    tonsWithWaste: tWaste,
    coveragePerTon: coveragePerTon(input.depthIn, input.densityTonsPerCuYd),
    truckloads,
    cost: tWaste * input.pricePerTon,
  };
}
