"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  computeCrushedStone,
  STONE_TYPES,
  STONE_PRICE_PER_TON,
  STONE_DEPTH_PRESETS,
  STONE_TRUCK_TONS,
  type StoneShape,
  type StoneTypeKey,
  type StoneInput,
} from "@/lib/formulas/crushedStone";
import { round } from "@/lib/formulas/units";
import { num } from "@/lib/analytics";
import { fmtInt, fmtUSD, fmtNumber } from "@/lib/format";
import { CalculatorShell } from "../CalculatorShell";
import { Field, NumberInput, Select, GroupLabel, FormGroupDivider } from "../Fields";
import { PrimaryResult, SecondaryResults, SecondaryItem } from "../Results";
import { ShowMath, MathLine } from "../ShowMath";
import { ResultActions } from "../ResultActions";
import { useFirstCalculate } from "../useCalcEvent";

const SLUG = "crushed-stone-calculator";

interface Area { shape: StoneShape; l: string; w: string; d: string; b: string; h: string; sqft: string; }
const newArea = (): Area => ({ shape: "rectangle", l: "12", w: "24", d: "10", b: "10", h: "8", sqft: "600" });

const SHAPE_OPTS = [
  { value: "rectangle", label: "Rectangle (L × W)" },
  { value: "circle", label: "Circle (diameter)" },
  { value: "triangle", label: "Triangle (base × height)" },
  { value: "area", label: "I know the square feet" },
];
const TYPE_OPTS = (Object.keys(STONE_TYPES) as StoneTypeKey[]).map((k) => ({ value: k, label: STONE_TYPES[k].label }));
const TRUCK_OPTS = [
  ...STONE_TRUCK_TONS.map((t) => ({ value: String(t), label: `${t} tons${t === 15 ? " (tandem)" : ""}` })),
  { value: "custom", label: "Custom" },
];

export function CrushedStoneCalculator() {
  const [areas, setAreas] = useState<Area[]>([newArea()]);
  const [type, setType] = useState<StoneTypeKey>("s57");
  const [customLb, setCustomLb] = useState("2800");
  const [depth, setDepth] = useState("4");
  const [waste, setWaste] = useState("5");
  const [truck, setTruck] = useState("15");
  const [customTruck, setCustomTruck] = useState("12");
  const [price, setPrice] = useState(String(STONE_PRICE_PER_TON.s57));

  const density = type === "custom" ? num(customLb) / 2000 : STONE_TYPES[type].density;
  const truckTons = truck === "custom" ? num(customTruck) : num(truck);

  // When the stone size changes, reset the price to that size's default.
  const onType = (v: string) => {
    const k = v as StoneTypeKey;
    setType(k);
    setPrice(String(STONE_PRICE_PER_TON[k]));
  };

  const result = useMemo(() => {
    const input: StoneInput = {
      areas: areas.map((r) => ({
        shape: r.shape,
        lengthFt: num(r.l), widthFt: num(r.w), diameterFt: num(r.d), baseFt: num(r.b), heightFt: num(r.h), directSqFt: num(r.sqft),
      })),
      depthIn: num(depth),
      wastePct: num(waste),
      densityTonsPerCuYd: density,
      truckTons,
      pricePerTon: num(price),
    };
    return computeCrushedStone(input);
  }, [areas, depth, waste, density, truckTons, price]);

  useFirstCalculate(SLUG, JSON.stringify({ areas, type, customLb, depth, waste, truck, price }));

  const update = (i: number, patch: Partial<Area>) => setAreas(areas.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const add = () => setAreas([...areas, newArea()]);
  const remove = (i: number) => setAreas(areas.length > 1 ? areas.filter((_, idx) => idx !== i) : areas);
  const reset = () => {
    setAreas([newArea()]); setType("s57"); setCustomLb("2800"); setDepth("4"); setWaste("5");
    setTruck("15"); setCustomTruck("12"); setPrice(String(STONE_PRICE_PER_TON.s57));
  };

  const summary = `Crushed stone: ${fmtNumber(round(result.tonsWithWaste, 2))} tons (${fmtNumber(round(result.cubicYards, 2))} cu yd) of ${STONE_TYPES[type].label} with ${waste}% waste, ${fmtInt(result.truckloads)} truckload${result.truckloads === 1 ? "" : "s"}. Cost ${fmtUSD(result.cost)}., yardagemath.com/${SLUG}/`;

  return (
    <div>
      <CalculatorShell
        left={
          <div>
            <GroupLabel>Areas</GroupLabel>
            {areas.map((a, i) => (
              <div key={i} style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "0.75rem", marginBottom: "0.75rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--text-secondary)" }}>Area {i + 1}</span>
                  <button type="button" className="button-secondary" onClick={() => remove(i)} aria-label={`Remove area ${i + 1}`} style={{ minHeight: 40, padding: "0 0.625rem" }} disabled={areas.length === 1}>✕</button>
                </div>
                <Field label="Shape" htmlFor={`shape-${i}`}>
                  <Select id={`shape-${i}`} value={a.shape} onChange={(v) => update(i, { shape: v as StoneShape })} options={SHAPE_OPTS} />
                </Field>
                {a.shape === "rectangle" && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                    <Field label="Length (ft)" htmlFor={`l-${i}`}><NumberInput id={`l-${i}`} value={a.l} onChange={(v) => update(i, { l: v })} suffix="ft" /></Field>
                    <Field label="Width (ft)" htmlFor={`w-${i}`}><NumberInput id={`w-${i}`} value={a.w} onChange={(v) => update(i, { w: v })} suffix="ft" /></Field>
                  </div>
                )}
                {a.shape === "circle" && (
                  <Field label="Diameter (ft)" htmlFor={`d-${i}`}><NumberInput id={`d-${i}`} value={a.d} onChange={(v) => update(i, { d: v })} suffix="ft" /></Field>
                )}
                {a.shape === "triangle" && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                    <Field label="Base (ft)" htmlFor={`b-${i}`}><NumberInput id={`b-${i}`} value={a.b} onChange={(v) => update(i, { b: v })} suffix="ft" /></Field>
                    <Field label="Height (ft)" htmlFor={`h-${i}`}><NumberInput id={`h-${i}`} value={a.h} onChange={(v) => update(i, { h: v })} suffix="ft" /></Field>
                  </div>
                )}
                {a.shape === "area" && (
                  <Field label="Area (sq ft)" htmlFor={`a-${i}`}><NumberInput id={`a-${i}`} value={a.sqft} onChange={(v) => update(i, { sqft: v })} suffix="sq ft" /></Field>
                )}
              </div>
            ))}
            <button type="button" className="button-secondary" onClick={add}>+ Add another area</button>

            <FormGroupDivider />
            <GroupLabel>Stone, depth &amp; truck</GroupLabel>
            <Field label="Stone size" htmlFor="type" hint="Quarries sell crushed stone by number, like #57 or #411 (crusher run).">
              <Select id="type" value={type} onChange={onType} options={TYPE_OPTS} />
            </Field>
            {type === "custom" && (
              <Field label="Custom weight (lb per cu yd)" htmlFor="customlb"><NumberInput id="customlb" value={customLb} onChange={setCustomLb} suffix="lb/yd" /></Field>
            )}
            <Field label="Depth (inches)" htmlFor="depth" hint="2 in top layer, 4 in driveway surface, 6 in base.">
              <NumberInput id="depth" value={depth} onChange={setDepth} suffix="in" />
            </Field>
            <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
              {STONE_DEPTH_PRESETS.map((p) => (
                <button
                  key={p.depthIn}
                  type="button"
                  className="button-secondary"
                  aria-pressed={depth === String(p.depthIn)}
                  onClick={() => setDepth(String(p.depthIn))}
                  style={{ minHeight: 40, padding: "0 0.75rem", borderColor: depth === String(p.depthIn) ? "var(--brand)" : undefined, color: depth === String(p.depthIn) ? "var(--brand)" : undefined }}
                >
                  {p.label} ({p.depthIn} in)
                </button>
              ))}
            </div>
            <Field label="Waste (%)" htmlFor="waste"><NumberInput id="waste" value={waste} onChange={setWaste} suffix="%" /></Field>
            <Field label="Truck size" htmlFor="truck" hint="A tandem dump truck carries about 13 to 15 tons.">
              <Select id="truck" value={truck} onChange={setTruck} options={TRUCK_OPTS} />
            </Field>
            {truck === "custom" && (
              <Field label="Custom truck (tons)" htmlFor="ctruck"><NumberInput id="ctruck" value={customTruck} onChange={setCustomTruck} suffix="tons" /></Field>
            )}
            <Field label="Price per ton" htmlFor="price"><NumberInput id="price" value={price} onChange={setPrice} suffix="$/ton" /></Field>
          </div>
        }
        right={
          <div>
            <PrimaryResult
              label="Crushed stone to order"
              value={fmtNumber(round(result.tonsWithWaste, 2))}
              unit="tons"
              sub={`${fmtNumber(round(result.tons, 2))} tons before waste (${fmtNumber(round(result.cubicYards, 2))} cu yd) · ${fmtInt(result.truckloads)} truckload${result.truckloads === 1 ? "" : "s"}.`}
            />
            <SecondaryResults>
              <SecondaryItem label="Tons before waste" value={`${fmtNumber(round(result.tons, 2))} tons`} />
              <SecondaryItem label="Cubic yards" value={`${fmtNumber(round(result.cubicYards, 2))} cu yd`} />
              <SecondaryItem label="Cubic feet" value={`${fmtNumber(round(result.cubicFeet, 1))} cu ft`} />
              <SecondaryItem label="Coverage per ton" value={`${fmtInt(result.coveragePerTon)} sq ft`} />
              <SecondaryItem label="Truckloads" value={fmtInt(result.truckloads)} />
              <SecondaryItem label="Estimated cost" value={fmtUSD(result.cost)} />
            </SecondaryResults>

            <p style={{ fontSize: "0.875rem", marginTop: "0.75rem" }}>
              Buying gravel for a path, driveway or patio?{" "}
              <Link href="/gravel-calculator/" prefetch={false}>Use the Gravel Calculator.</Link>
            </p>

            <ShowMath>
              <MathLine>area = {fmtNumber(round(result.areaSqFt, 1))} sq ft</MathLine>
              <MathLine>cu ft = {fmtNumber(round(result.areaSqFt, 1))} × ({depth} ÷ 12) = {fmtNumber(round(result.cubicFeet, 2))}</MathLine>
              <MathLine>cu yd = {fmtNumber(round(result.cubicFeet, 2))} ÷ 27 = {fmtNumber(round(result.cubicYards, 2))}</MathLine>
              <MathLine>tons = {fmtNumber(round(result.cubicYards, 2))} × {fmtNumber(round(density, 2))} = {fmtNumber(round(result.tons, 2))}</MathLine>
              <MathLine>+ {waste}% waste = {fmtNumber(round(result.tonsWithWaste, 2))} tons</MathLine>
              <MathLine>loads = ceil({fmtNumber(round(result.tonsWithWaste, 2))} ÷ {fmtNumber(truckTons, 0)}) = {fmtInt(result.truckloads)}</MathLine>
            </ShowMath>

            <ResultActions
              slug={SLUG}
              getSummary={() => summary}
              getShareParams={() => ({ type, depth, waste, truck })}
              onReset={reset}
            />
          </div>
        }
      />
    </div>
  );
}
