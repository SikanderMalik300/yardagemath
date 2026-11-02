/** Rebar Calculator formula (batch4 day5). A simple orthogonal grid for a flat slab. */
import { ceilCount } from "./units";

/**
 * Bar sizes. VERIFY nominal diameter (in) and weight (lb/ft) against ASTM A615 /
 * CRSI "Reinforcing Bars: Sizes and Weights": #3 0.375 in 0.376 lb, #4 0.500 in
 * 0.668 lb, #5 0.625 in 1.043 lb.
 */
export const REBAR_SIZES = {
  "3": { label: "#3", diameterIn: 0.375, lbPerFt: 0.376 },
  "4": { label: "#4", diameterIn: 0.5, lbPerFt: 0.668 },
  "5": { label: "#5", diameterIn: 0.625, lbPerFt: 1.043 },
} as const;
export type RebarSizeKey = keyof typeof REBAR_SIZES;

/** VERIFY: ACI 318 concrete cover for concrete cast against and exposed to earth. */
export const REBAR_COVER_IN = 3;
/** VERIFY: common ACI 318 tension lap length, in bar diameters. */
export const REBAR_LAP_DIAMETERS = 40;
export const REBAR_STICK_FT = 20;

export interface RebarInput {
  lengthFt: number;
  widthFt: number;
  spacingIn: number;
  barDiameterIn: number;
  lbPerFt: number;
  coverIn: number;
  stickFt: number;
  /** Lap length is lapDiameters x bar diameter (inches). */
  lapDiameters: number;
  pricePerStick: number;
}

export interface RebarDirection {
  bars: number;
  runFt: number;
  sticks: number;
  feet: number;
}

export interface RebarResult {
  /** Bars running the length of the slab (spaced across the width). */
  lengthDir: RebarDirection;
  /** Bars running the width of the slab (spaced across the length). */
  widthDir: RebarDirection;
  bars: number; // total bars both ways
  sticks: number; // total sticks to buy
  feet: number; // total linear feet, laps included
  weightLb: number;
  cost: number;
  lapFt: number;
}

/**
 * One direction: bars span across `spanIn`, each running `runLenIn` long.
 * bars = floor((span - 2*cover) / spacing) + 1; run = (runLen - 2*cover) / 12.
 */
export function computeDirection(
  spanIn: number,
  runLenIn: number,
  spacingIn: number,
  coverIn: number,
  stickFt: number,
  lapFt: number
): RebarDirection {
  const usableSpan = Math.max(0, spanIn - 2 * coverIn);
  const bars = spacingIn > 0 ? Math.floor(usableSpan / spacingIn) + 1 : 0;
  const runFt = Math.max(0, (runLenIn - 2 * coverIn) / 12);
  if (bars <= 0 || runFt <= 0 || stickFt <= 0) {
    return { bars: Math.max(0, bars), runFt, sticks: 0, feet: 0 };
  }
  if (runFt <= stickFt) {
    const barsPerStick = Math.max(1, Math.floor(stickFt / runFt));
    return { bars, runFt, sticks: ceilCount(bars / barsPerStick), feet: bars * runFt };
  }
  // Run is longer than one stick: splice sticks end to end with laps.
  const sticksPerRun = ceilCount((runFt - lapFt) / (stickFt - lapFt));
  return {
    bars,
    runFt,
    sticks: bars * sticksPerRun,
    feet: bars * (runFt + (sticksPerRun - 1) * lapFt),
  };
}

export function computeRebar(input: RebarInput): RebarResult {
  const lengthIn = Math.max(0, input.lengthFt) * 12;
  const widthIn = Math.max(0, input.widthFt) * 12;
  const lapFt = (input.lapDiameters * input.barDiameterIn) / 12;

  // Bars running the length are spaced across the width, and vice versa.
  const lengthDir = computeDirection(widthIn, lengthIn, input.spacingIn, input.coverIn, input.stickFt, lapFt);
  const widthDir = computeDirection(lengthIn, widthIn, input.spacingIn, input.coverIn, input.stickFt, lapFt);

  const sticks = lengthDir.sticks + widthDir.sticks;
  const feet = lengthDir.feet + widthDir.feet;
  const bars = lengthDir.bars + widthDir.bars;
  return {
    lengthDir,
    widthDir,
    bars,
    sticks,
    feet,
    weightLb: feet * input.lbPerFt,
    cost: sticks * input.pricePerStick,
    lapFt,
  };
}
