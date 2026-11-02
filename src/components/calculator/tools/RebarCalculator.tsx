"use client";

import { useMemo, useState } from "react";
import {
  computeRebar,
  REBAR_SIZES,
  REBAR_COVER_IN,
  REBAR_LAP_DIAMETERS,
  type RebarSizeKey,
} from "@/lib/formulas/rebar";
import { round } from "@/lib/formulas/units";
import { num } from "@/lib/analytics";
import { PRICES } from "@/lib/constants";
import { fmtInt, fmtUSD, fmtNumber } from "@/lib/format";
import { CalculatorShell } from "../CalculatorShell";
import { Field, NumberInput, Select, GroupLabel, FormGroupDivider, FeetInches } from "../Fields";
import { PrimaryResult, SecondaryResults, SecondaryItem } from "../Results";
import { ShowMath, MathLine } from "../ShowMath";
import { ResultActions } from "../ResultActions";
import { useFirstCalculate } from "../useCalcEvent";

const SLUG = "rebar-calculator";

const SIZE_OPTS = (Object.keys(REBAR_SIZES) as RebarSizeKey[]).map((k) => ({
  value: k,
  label: `${REBAR_SIZES[k].label} (${REBAR_SIZES[k].diameterIn} in, ${REBAR_SIZES[k].lbPerFt} lb/ft)`,
}));
const SPACING_OPTS = [
  { value: "12", label: "12 in on center" },
  { value: "16", label: "16 in on center" },
  { value: "18", label: "18 in on center" },
  { value: "24", label: "24 in on center" },
  { value: "custom", label: "Custom" },
];
const STICK_OPTS = [
  { value: "20", label: "20 ft" },
  { value: "10", label: "10 ft" },
  { value: "custom", label: "Custom" },
];

export function RebarCalculator() {
  const [lenFt, setLenFt] = useState("20");
  const [lenIn, setLenIn] = useState("0");
  const [widFt, setWidFt] = useState("20");
  const [widIn, setWidIn] = useState("0");
  const [size, setSize] = useState<RebarSizeKey>("4");
  const [spacing, setSpacing] = useState("18");
  const [customSpacing, setCustomSpacing] = useState("14");
  const [cover, setCover] = useState(String(REBAR_COVER_IN));
  const [stick, setStick] = useState("20");
  const [customStick, setCustomStick] = useState("16");
  const [price, setPrice] = useState(String(PRICES.rebar20ftBar));

  const spacingIn = spacing === "custom" ? num(customSpacing) : num(spacing);
  const stickFt = stick === "custom" ? num(customStick) : num(stick);
  const bar = REBAR_SIZES[size];

  const result = useMemo(
    () =>
      computeRebar({
        lengthFt: num(lenFt) + num(lenIn) / 12,
        widthFt: num(widFt) + num(widIn) / 12,
        spacingIn,
        barDiameterIn: bar.diameterIn,
        lbPerFt: bar.lbPerFt,
        coverIn: num(cover),
        stickFt,
        lapDiameters: REBAR_LAP_DIAMETERS,
        pricePerStick: num(price),
      }),
    [lenFt, lenIn, widFt, widIn, spacingIn, bar, cover, stickFt, price]
  );

  useFirstCalculate(SLUG, JSON.stringify({ lenFt, lenIn, widFt, widIn, size, spacing, stick, price }));

  const reset = () => {
    setLenFt("20"); setLenIn("0"); setWidFt("20"); setWidIn("0"); setSize("4");
    setSpacing("18"); setCustomSpacing("14"); setCover(String(REBAR_COVER_IN));
    setStick("20"); setCustomStick("16"); setPrice(String(PRICES.rebar20ftBar));
  };

  const lapIn = round(result.lapFt * 12, 0);
  const widSpanIn = num(widFt) * 12 + num(widIn);
  const summary = `Rebar: ${fmtInt(result.sticks)} sticks of ${fmtNumber(stickFt, 0)} ft ${bar.label}, ${fmtNumber(round(result.feet, 0))} linear ft, about ${fmtNumber(round(result.weightLb, 0))} lb. Cost ${fmtUSD(result.cost)}., yardagemath.com/${SLUG}/`;

  return (
    <div>
      <CalculatorShell
        left={
          <div>
            <GroupLabel>Slab size</GroupLabel>
            <FeetInches idBase="len" label="Length" feet={lenFt} inches={lenIn} onFeet={setLenFt} onInches={setLenIn} />
            <FeetInches idBase="wid" label="Width" feet={widFt} inches={widIn} onFeet={setWidFt} onInches={setWidIn} />
            <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", margin: "-0.25rem 0 0" }}>
              For an L-shaped slab, split it into rectangles and add them up.
            </p>

            <FormGroupDivider />
            <GroupLabel>Bar &amp; spacing</GroupLabel>
            <Field label="Bar size" htmlFor="size">
              <Select id="size" value={size} onChange={(v) => setSize(v as RebarSizeKey)} options={SIZE_OPTS} />
            </Field>
            <Field label="Spacing" htmlFor="spacing" hint="Same spacing both ways. Driveways and patios often use 12 to 18 in.">
              <Select id="spacing" value={spacing} onChange={setSpacing} options={SPACING_OPTS} />
            </Field>
            {spacing === "custom" && (
              <Field label="Custom spacing (in)" htmlFor="csp"><NumberInput id="csp" value={customSpacing} onChange={setCustomSpacing} suffix="in" /></Field>
            )}
            <Field label="Edge cover (in)" htmlFor="cover" hint="Concrete between the bars and the slab edge. 3 in is typical against earth.">
              <NumberInput id="cover" value={cover} onChange={setCover} suffix="in" />
            </Field>

            <FormGroupDivider />
            <GroupLabel>Sticks &amp; price</GroupLabel>
            <Field label="Stick length" htmlFor="stick" hint="Bars come in 20 ft sticks; 10 ft is common too.">
              <Select id="stick" value={stick} onChange={setStick} options={STICK_OPTS} />
            </Field>
            {stick === "custom" && (
              <Field label="Custom stick (ft)" htmlFor="cst"><NumberInput id="cst" value={customStick} onChange={setCustomStick} suffix="ft" /></Field>
            )}
            <Field label="Price per stick (optional)" htmlFor="price"><NumberInput id="price" value={price} onChange={setPrice} suffix="$/stick" /></Field>
          </div>
        }
        right={
          <div>
            <PrimaryResult
              label="Rebar to buy"
              value={fmtInt(result.sticks)}
              unit={`sticks of ${fmtNumber(stickFt, 0)} ft`}
              sub={`${fmtNumber(round(result.feet, 0))} linear ft of ${bar.label}, about ${fmtNumber(round(result.weightLb, 0))} lb.`}
            />
            <SecondaryResults>
              <SecondaryItem label="Bars (length way)" value={fmtInt(result.lengthDir.bars)} />
              <SecondaryItem label="Bars (width way)" value={fmtInt(result.widthDir.bars)} />
              <SecondaryItem label="Linear feet" value={`${fmtNumber(round(result.feet, 0))} ft`} />
              <SecondaryItem label="Weight" value={`${fmtNumber(round(result.weightLb, 0))} lb`} />
              <SecondaryItem label="Cost" value={fmtUSD(result.cost)} />
            </SecondaryResults>

            <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", marginTop: "0.75rem" }}>
              Lap splice {lapIn} in ({REBAR_LAP_DIAMETERS} bar diameters), added only where a run is longer than one stick.
            </p>

            <ShowMath>
              <MathLine>bars (length way) = floor(({fmtNumber(widSpanIn, 0)} - 2 x {cover}) ÷ {fmtNumber(spacingIn, 2)}) + 1 = {fmtInt(result.lengthDir.bars)}</MathLine>
              <MathLine>run = {fmtNumber(round(result.lengthDir.runFt, 2))} ft, {fmtInt(result.lengthDir.sticks)} sticks this way</MathLine>
              <MathLine>bars (width way) = {fmtInt(result.widthDir.bars)}, run {fmtNumber(round(result.widthDir.runFt, 2))} ft, {fmtInt(result.widthDir.sticks)} sticks</MathLine>
              <MathLine>total = {fmtInt(result.sticks)} sticks, {fmtNumber(round(result.feet, 2))} ft, weight = {fmtNumber(round(result.feet, 2))} x {bar.lbPerFt} = {fmtNumber(round(result.weightLb, 1))} lb</MathLine>
            </ShowMath>

            <ResultActions
              slug={SLUG}
              getSummary={() => summary}
              getShareParams={() => ({ l: lenFt, w: widFt, size, sp: spacing, st: stick })}
              onReset={reset}
            />
          </div>
        }
      />
    </div>
  );
}
