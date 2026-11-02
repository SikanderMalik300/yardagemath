/**
 * constants.ts — every user-facing number lives here with a source + date.
 * (build-spec A0.8, A6, A7 "How We Calculate")
 *
 * Values flagged `VERIFY` are industry/manufacturer figures the owner must
 * re-confirm against the cited source before relying on them commercially.
 * Prices are national-average ESTIMATES for planning, not quotes.
 * Checked: 2026-10-07.
 *
 * The /how-we-calculate/ page is generated partly from the metadata here.
 */

export interface SourcedValue {
  value: number;
  unit: string;
  /** Short human label for the How We Calculate table. */
  label: string;
  /** Where the figure comes from. */
  source: string;
  sourceUrl?: string;
  checked: string; // ISO date
  verify?: boolean;
}

/* =========================================================================
   Material densities — US tons per cubic yard
   ========================================================================= */
export const DENSITY_TONS_PER_CUYD = {
  gravel: 1.4, // VERIFY: common landscape-supply figure for 3/4" gravel
  crushedStone: 1.4, // VERIFY
  sand: 1.35, // VERIFY
  topsoil: 1.1, // VERIFY: screened topsoil, varies with moisture
  mulch: 0.3, // VERIFY: bark mulch is light and highly variable
  concreteWet: 2.0, // VERIFY: wet ready-mix ~4000 lb/cu yd
  riverRock: 1.35, // VERIFY: a little lighter than crushed stone
  crusherRun: 1.5, // VERIFY: crusher run / road base packs denser than clean stone
  decomposedGranite: 1.3, // VERIFY
  compost: 0.6, // VERIFY
  ripRap: 1.5, // VERIFY: varies by stone class / state DOT tables
} as const;

export type MaterialKey = keyof typeof DENSITY_TONS_PER_CUYD;

/** Kebab-case slug for a material key, so internal code names never appear in the DOM. */
export function materialSlug(key: string): string {
  return key.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

/** Human-readable labels for materials (never show internal code names to users). */
export const MATERIAL_LABELS: Record<MaterialKey, string> = {
  gravel: "Gravel",
  crushedStone: "Crushed stone",
  sand: "Sand",
  topsoil: "Topsoil",
  mulch: "Mulch",
  concreteWet: "Concrete (wet)",
  riverRock: "River rock",
  crusherRun: "Crusher run / road base",
  decomposedGranite: "Decomposed granite",
  compost: "Compost",
  ripRap: "Riprap",
};

/** Density sources for the How We Calculate page. */
export const DENSITY_SOURCES: Record<string, { source: string; sourceUrl: string }> = {
  general: {
    source:
      "Densities are nominal, dry, loose values aggregated from landscape-supply yards and USDA/engineering references. Bulk density varies with moisture and material; confirm tonnage with your supplier.",
    sourceUrl: "https://www.nrcs.usda.gov/",
  },
};

/* =========================================================================
   Bag sizes (cubic feet of loose material per bag)
   ========================================================================= */
export const BAG_SIZE_CUFT = {
  mulch: 2, // 2 cu ft bag (most common retail mulch bag)
  gravel: 0.5, // 0.5 cu ft bag (~50 lb)
  soil: 0.75, // 0.75 cu ft bag (~40 lb) — also 1.0 cu ft sold
  soil1: 1.0,
  compost: 1, // 1 cu ft bag
  sand: 0.5, // 0.5 cu ft play-sand bag (~50 lb)
} as const;

/* =========================================================================
   Concrete bag yields — cubic feet of mixed concrete per bag
   VERIFY against the bag label (Quikrete / Sakrete concrete mix).
   ========================================================================= */
export const CONCRETE_BAG_YIELD_CUFT = {
  lb80: 0.6, // VERIFY: Quikrete 80 lb ≈ 0.60 cu ft
  lb60: 0.45, // VERIFY: 60 lb ≈ 0.45 cu ft
  lb40: 0.3, // VERIFY: 40 lb ≈ 0.30 cu ft
} as const;

/* =========================================================================
   Concrete block (CMU) constants
   ========================================================================= */
// Nominal face of a standard block = 8" × 16" = 128 sq in.
// Blocks per sq ft = 144 / 128 = 1.125 (build-spec #2).
export const BLOCKS_PER_SQFT = 1.125;
export const BLOCKS_PER_100_SQFT = 112.5;

// Standard block nominal face height 8", length 16".
export const BLOCK_NOMINAL_HEIGHT_IN = 8;
export const BLOCK_NOMINAL_LENGTH_IN = 16;

// Mortar: ~12 standard blocks per 80-lb bag of mortar mix.
// Quikrete Mortar Mix online calculator: 142 blocks → 12 bags (accessed 9 Oct 2026).
export const BLOCKS_PER_MORTAR_BAG = 12;

/* =========================================================================
   Brick constants (batch 2 day 5)
   ========================================================================= */
// Bricks per square foot of wall face with a standard 3/8 in mortar joint.
// VERIFY: Brick Industry Association Technical Note 10, Table 4.
export const BRICK_PER_SQFT = {
  modular: 6.75, // 3.625 × 2.25 × 7.625
  queen: 5.76, // 2.75 × 2.75 × 7.625
  king: 4.8, // 3 × 2.625 × 9.625
  utility: 3.0, // 3.625 × 3.625 × 11.625
} as const;

export const BRICK_JOINT_IN = 0.375; // standard 3/8 in mortar joint
// VERIFY: Quikrete Mortar Mix No. 1102 data sheet — one 80-lb bag lays ~37 standard bricks.
export const BRICKS_PER_MORTAR_BAG_80 = 37;
// VERIFY: modular pallet/cube ~500 bricks (HomeGuide 400-525; Acme/Glen-Gery 525-530).
export const BRICKS_PER_PALLET = 500;

/* =========================================================================
   Paver constants (batch 3 day 1)
   ========================================================================= */
// Common paver nominal sizes (inches); pavers per sq ft = 144 / (length x width).
// VERIFY: nominal sizes and coverage against a paver manufacturer (Nicolock: 4x8
// ~ 4.5/sq ft, 6x9 ~ 2.7, 12x12 = 1.0).
export const PAVER_SIZES = {
  holland: { label: "Holland / brick paver (4 × 8)", lengthIn: 8, widthIn: 4 },
  square6: { label: "Square (6 × 6)", lengthIn: 6, widthIn: 6 },
  rect69: { label: "Rectangle (6 × 9)", lengthIn: 9, widthIn: 6 },
  slab12: { label: "Square slab (12 × 12)", lengthIn: 12, widthIn: 12 },
  slab16: { label: "Large slab (16 × 16)", lengthIn: 16, widthIn: 16 },
  slab24: { label: "Patio slab (24 × 24)", lengthIn: 24, widthIn: 24 },
} as const;

// Extra for cuts and breakage by laying pattern, percent.
// VERIFY: Nicolock recommends about 10% for waste; running bond needs less and
// 45-degree/diagonal layouts need more.
export const PAVER_WASTE = {
  runningBond: 5, // running bond or basket weave
  herringbone: 10,
  diagonal: 15, // set at 45 degrees or with lots of curves
} as const;

export const PAVER_BASE_DEPTH_IN = 4; // VERIFY: Belgard 4-6 in compacted base for a patio/walkway
export const PAVER_SAND_DEPTH_IN = 1; // VERIFY: Belgard 1 in bedding sand
export const PAVER_BASE_SAND_WASTE_PCT = 10; // compaction / over-dig allowance

// Base depth by project (inches). VERIFY: Belgard install guide (patio/walkway
// 4-6 in, driveway 8-12 in).
export const PAVER_BASE_PROJECTS = {
  walkway: { label: "Walkway", depthIn: 4 },
  patio: { label: "Patio", depthIn: 4 },
  patioClay: { label: "Patio on clay or soft soil", depthIn: 6 },
  driveway: { label: "Residential driveway", depthIn: 8 },
} as const;
// Order this much extra loose stone for compaction. VERIFY: dense-graded crusher
// run compacts about 15-20% (DOT ABC 21A/21B compaction factor +16-20%).
export const PAVER_BASE_COMPACTION_PCT = 20;
// Base and bedding sand bag size. VERIFY: Quikrete Paver Base is a 0.5 cu ft bag.
export const PAVER_BASE_BAG_CUFT = 0.5;

/* =========================================================================
   Retaining wall (segmental block) constants (batch 3 day 3)
   ========================================================================= */
// Segmental block face sizes (height x length, inches). Blocks per sq ft of
// face = 144 / (H x L). VERIFY: typical maker sizes (Pavestone standard 6 x 16).
export const RETAINING_BLOCKS = {
  garden: { label: "Small garden block (4 × 12)", heightIn: 4, lengthIn: 12 },
  standard: { label: "Standard wall block (6 × 16)", heightIn: 6, lengthIn: 16 },
  large: { label: "Large wall block (8 × 18)", heightIn: 8, lengthIn: 18 },
} as const;

// VERIFY (Allan Block install): base leveling pad 24 in wide x 6 in deep crushed
// stone; drainage stone 12 in wide behind the wall; bury the first course.
export const RETAINING_PAD_WIDTH_IN = 24;
export const RETAINING_PAD_DEPTH_IN = 6;
export const RETAINING_DRAIN_WIDTH_IN = 12;
export const RETAINING_BURIED_COURSES = 1;
// VERIFY (CMHA / IBC): walls over 4 ft total height need an engineer and a permit.
export const RETAINING_MAX_HEIGHT_FT = 4;

/* =========================================================================
   Fill dirt constants (batch 3 day 4)
   ========================================================================= */
// Fill dirt weight, US tons per cubic yard. VERIFY: supplier range ~1,800-2,700
// lb/yd (Ottr Supply); typical ~2,400 lb (1.2 t), wet or clay-heavy ~1.4 t.
export const FILL_DIRT_DENSITY = {
  typical: 1.2, // ~2,400 lb/yd
  wet: 1.4, // wet or clay-heavy, ~2,800 lb/yd
} as const;
// Order this much extra loose dirt for compaction (loose fill settles when packed).
// VERIFY: common/moderate soil shrinks about 10-25% when compacted.
export const FILL_COMPACTION_PCT = 20;
// Dump truck load sizes (cubic yards). VERIFY: tandem ~14 cu yd by volume but about
// 10 cu yd of dirt by weight (Ottr Supply); small ~5.
export const FILL_TRUCKLOADS = { small: 5, tandem: 10, large: 14 } as const;

/* =========================================================================
   Landscape rock (batch 3 day 5) — decorative rock weights, US tons per cu yd.
   VERIFY:
     - river rock 1.35 (shared value, matches the gravel page);
     - lava rock ~0.55: very light/porous; supplier listings ~900-1,300 lb/yd
       (Outdoor Warehouse Supply black lava ~900 lb), 1,100 lb (0.55 t) is a mid value;
     - Mexican beach pebbles ~1.40: Carroll's Building Materials 2,400-2,900 lb/yd;
     - white marble chips ~1.40: crushed white marble ~ crushed stone weight.
   ========================================================================= */
export const LANDSCAPE_ROCK_DENSITY = {
  riverRock: DENSITY_TONS_PER_CUYD.riverRock, // 1.35 (shared)
  lavaRock: 0.55,
  beachPebbles: 1.4,
  marbleChips: 1.4,
} as const;
// Suggested depth by rock size (inches). VERIFY: supplier guide (Earth Stone Rock —
// smaller rock about 2-3 in deep, larger rock a bit deeper).
export const LANDSCAPE_ROCK_DEPTH = { small: 2, medium: 3, large: 4 } as const;
// Decorative-rock bag size (cu ft). VERIFY: Vigoro 0.5 cu ft river rock / creek stone
// bag (~40 lb) at The Home Depot; some bags are 0.4 cu ft.
export const LANDSCAPE_ROCK_BAG_CUFT = 0.5;

/* =========================================================================
   Asphalt (batch 4 day 1) — compacted unit weight, pounds per cubic foot.
   VERIFY:
     - hot mix 145 lb/ft3: Asphalt Institute rule of thumb 110 lb of hot mix per
       sq yd per inch of compacted thickness (= ~145-146 lb/cu ft);
     - millings (reclaimed asphalt pavement) 120 lb/ft3: PennDOT RAP fact sheet,
       unit weight 120-140 lb/ft3, compacted 100-125 lb/ft3.
   ========================================================================= */
export const ASPHALT_DENSITY_LB_PER_CUFT = {
  hotMix: 145,
  millings: 120,
} as const;
// Compacted asphalt thickness by project (inches). VERIFY: Illinois Asphalt
// Pavement Association driveways guide (2-3 in residential, in 1.5 in lifts).
export const ASPHALT_PROJECTS = {
  walkway: { label: "Walkway or path", thicknessIn: 2 },
  driveway: { label: "Residential driveway", thicknessIn: 3 },
  parking: { label: "Parking lot, light traffic", thicknessIn: 3 },
  patch: { label: "Patch or overlay", thicknessIn: 1.5 },
} as const;
export const ASPHALT_WASTE_PCT = 5;
// Gravel base depth under a driveway (inches). VERIFY: IAPA 6-8 in compacted
// aggregate base under 3 in of asphalt. Reuses crusher run 1.5 t/yd + 20% compaction.
export const ASPHALT_BASE_DEPTH_IN = 6;
// Default haul truck size (tons). VERIFY: Gernatt Asphalt Products tri-axle
// delivers about 22 tons; 20 t is a safe default, with 10 and 15 t options.
export const ASPHALT_TRUCK_TONS = 20;

/* =========================================================================
   Fence post concrete (batch 4 day 2)
   ========================================================================= */
// Fast-setting concrete 50 lb bag yield (cu ft). VERIFY: Quikrete Fast-Setting
// Concrete Mix No. 1004 data sheet (50 lb bag yields ~0.375 cu ft; final set 20
// to 40 minutes). The 80/60/40 lb yields reuse CONCRETE_BAG_YIELD_CUFT.
export const FAST_SET_50_YIELD_CUFT = 0.375;
export const FAST_SET_MINUTES = "20 to 40";
// Default fence post hole depth and gravel base (inches). VERIFY: Quikrete Setting
// Posts guide (hole diameter 3x the post; depth = 1/3 of the post length above
// ground plus 6 in for the gravel base).
export const FENCE_HOLE_DEPTH_IN = 30;
export const FENCE_GRAVEL_IN = 6;

/* =========================================================================
   Sod (batch 4 day 3)
   ========================================================================= */
// Sod pallet coverage (sq ft). VERIFY: The Grass Outlet about 450 (400-500 by
// region); CT Sod warm-season 400, cool-season 500. Varies by farm; editable.
export const SOD_PALLET_SQFT = 450;
// Order this much extra for cuts. VERIFY: Mississippi State Extension about 5%
// (up to 10% for curvy yards).
export const SOD_WASTE_PCT = 5;

// Core-fill grout per sq ft of fully grouted wall (cu ft), by block width.
// VERIFY with NCMA TEK grout-quantity tables.
export const GROUT_CUFT_PER_SQFT = {
  in6: 0.17, // VERIFY (NCMA TEK)
  in8: 0.26, // VERIFY (NCMA TEK)
  in12: 0.42, // VERIFY (NCMA TEK)
} as const;

/* =========================================================================
   Concrete block (CMU) weights — typical dry per-unit weight, pounds.
   Checked 10 Oct 2026 against three independent sources:
     1. Terrehill Concrete Products per-unit weight list (manufacturer):
        4"→25, 6"→32, 8"→40, 10"→48, 12"→55; half 8x8x8→21; solid 8x8x16→65.
     2. ESCSI / NCMA unit-weight study (Masonry mag. table): 4" 17.0 LW / 24.3 HW,
        6" 19.1/32.6, 8" 25.3/34.3, 12" 35.6/48.4; "8-inch heavyweight >=34 lb,
        medium 28-34, lightweight <28".
     3. Masonry Institute of Michigan / ASTM C90 density classes
        (normal >=125 pcf, medium 105-125, lightweight <105).
   Values below are representative points inside those ranges; real units vary by
   plant, aggregate and moisture (see each tool's "doesn't cover" note).
   ========================================================================= */
export const CMU_WEIGHTS = {
  "4x8x16": { label: "4 × 8 × 16", normal: 26, light: 19 },
  "6x8x16": { label: "6 × 8 × 16", normal: 32, light: 24 },
  "8x8x16": { label: "8 × 8 × 16 (standard)", normal: 38, light: 28 },
  "10x8x16": { label: "10 × 8 × 16", normal: 45, light: 33 },
  "12x8x16": { label: "12 × 8 × 16", normal: 52, light: 38 },
  "half": { label: "8 × 8 × 8 half block", normal: 19, light: 14 },
  "solid": { label: "8 × 8 × 16 solid", normal: 65, light: null },
} as const;

export type CmuWeightKey = keyof typeof CMU_WEIGHTS;

// Pallet / truck defaults for the load calculator.
export const BLOCKS_PER_PALLET_DEFAULT = 90; // typical cube of 8-inch block
export const PICKUP_PAYLOAD_LB_DEFAULT = 1500; // half-ton pickup payload

/* =========================================================================
   Prices — 2026 national-average ESTIMATES (editable in every calculator)
   VERIFY: figures below are planning estimates; the owner must cite a 2026
   source (e.g. HomeAdvisor/Angi cost guides, ready-mix supplier) before use.
   ========================================================================= */
export const PRICES = {
  concretePerCuYd: 160, // VERIFY: 2026 ready-mix national avg $/cu yd (delivered, small load higher)
  concreteBag80: 7.0, // VERIFY: retail 80 lb concrete mix
  concreteBag60: 5.5, // VERIFY
  concreteBag40: 4.5, // VERIFY
  concreteLaborPerSqFt: 4.0, // VERIFY: 2026 labor to place+finish a basic 4in slab, midpoint of $3-5/sq ft (HomeGuide)
  rebarMeshPerSqFt: 0.35, // VERIFY: welded wire mesh on a basic slab (HomeGuide rebar/mesh pricing)
  blockEach: 2.0, // VERIFY: standard 8×8×16 CMU
  brickEach: 0.7, // VERIFY: 2026 modular red brick, within $0.35-0.90 (HomeGuide)
  paverEach: 0.65, // VERIFY: 2026 4x8 concrete paver, within $0.35-0.90 (HomeGuide)
  paverPerSqFt: 4.0, // VERIFY: 2026 paver material, within $2-6/sq ft (HomeGuide)
  retainingBlockEach: 4.0, // VERIFY: 2026 6x16 segmental block, within $2-10 material (HomeGuide)
  retainingCapEach: 4.0, // VERIFY: 2026 cap block, within $1-5 (HomeGuide)
  drainPipePerFt: 1.5, // VERIFY: 2026 4 in perforated drain pipe, ~$1.49-1.60/ft retail
  retainingInstalledPerSqFt: 25, // VERIFY: 2026 segmental wall installed, within $15-35/sq ft (HomeGuide)
  capBlockEach: 2.5, // VERIFY
  mortarBag: 7.5, // VERIFY: 80 lb mortar mix
  rebar20ftBar: 12.75, // VERIFY: 2026 1/2 in x 20 ft #4 Grade 60 rebar, ~$12.75 (The Home Depot)
  groutPerCuYd: 170, // VERIFY
  peaGravelPerTon: 55, // VERIFY: bulk pea gravel national avg
  gravelPerTon: 45, // VERIFY: 2026 bulk crushed stone, within $30-60/ton (Gravel Monkey)
  sandPerTon: 40, // VERIFY: 2026 bulk sand, within $40-60 play / $25-45 mason (Yard & Bag)
  sandPerBag: 6, // VERIFY: 2026 price of a 50 lb play sand bag, within $5-8 (Yard & Bag)
  paverBasePerBag: 6, // VERIFY: 2026 0.5 cu ft paver base bag, within $5.99-7.49 retail
  ripRapPerTon: 70, // VERIFY: varies by class & haul distance
  topsoilPerCuYd: 40, // VERIFY: bulk screened topsoil
  fillDirtPerCuYd: 15, // VERIFY: 2026 bulk fill dirt, within $5-25/cu yd (HomeGuide)
  fillDeliveryPerLoad: 75, // VERIFY: 2026 delivery fee, within $50-150/trip (HomeGuide)
  mulchPerCuYd: 40, // VERIFY: 2026 bulk wood/bark mulch, mid of $30-55 (LawnStarter)
  mulchPerBag: 4, // VERIFY: 2026 price of a 2 cu ft bag, within $3.25-6.50 (LawnStarter)
  rockRiverPerTon: 80, // VERIFY: 2026 bulk river rock, within $45-130/ton (HomeGuide)
  rockLavaPerTon: 130, // VERIFY: 2026 bulk lava rock, within $80-240/ton (HomeGuide)
  rockPebblesPerTon: 500, // VERIFY: 2026 Mexican beach pebbles, within $475-800/ton (HomeGuide)
  rockMarblePerTon: 700, // VERIFY: 2026 white marble chips, within white-stone $650-1,300/ton (HomeGuide)
  rockPerBag: 7, // VERIFY: 2026 0.5 cu ft river rock bag, within $6-7 (Vigoro / The Home Depot)
  asphaltPerTon: 60, // VERIFY: 2026 hot mix asphalt material, within $40-80/ton (HomeGuide)
  asphaltInstalledPerSqFt: 8, // VERIFY: 2026 asphalt driveway installed, within $5-12/sq ft (HomeGuide)
  concreteBagFastSet50: 8, // VERIFY: Quikrete 50 lb fast-setting, ~$7.97 at The Home Depot (2026)
  sodPerSqFt: 0.5, // VERIFY: 2026 sod material, within $0.30-0.80/sq ft (HomeGuide)
  sodInstalledPerSqFt: 1.5, // VERIFY: 2026 sod installed, within $1-2/sq ft (HomeGuide)
  grassSeedBag20: 70, // VERIFY: 2026 20 lb tall fescue bag, ~$67 (Scotts Turf Builder, The Home Depot)
} as const;

/* =========================================================================
   Coverage of 1 cubic yard by depth (sq ft) — build-spec #1 table
   324 at 1", 162 at 2", 108 at 3", 81 at 4", 54 at 6", 27 at 12"
   Derived: 27 cu ft ÷ (depth_in / 12).
   ========================================================================= */
export const CUYD_COVERAGE_BY_DEPTH: { depthIn: number; sqft: number }[] = [
  { depthIn: 1, sqft: 324 },
  { depthIn: 2, sqft: 162 },
  { depthIn: 3, sqft: 108 },
  { depthIn: 4, sqft: 81 },
  { depthIn: 6, sqft: 54 },
  { depthIn: 12, sqft: 27 },
];

/* =========================================================================
   Lawn mowing — 2026 average homeowner price tiers by lawn size
   VERIFY: figures are planning estimates aggregated from US lawn-care cost
   guides (e.g. LawnStarter / Angi 2026). Rates vary by region and service.
   ========================================================================= */
export const LAWN_PRICE_TIERS: { label: string; acres: number; perCut: number }[] = [
  { label: "¼ acre or less", acres: 0.25, perCut: 40 },
  { label: "½ acre", acres: 0.5, perCut: 55 },
  { label: "¾ acre", acres: 0.75, perCut: 70 },
  { label: "1 acre", acres: 1, perCut: 90 },
  { label: "2 acres", acres: 2, perCut: 150 },
];

export const LAWN_SEASON_WEEKS_DEFAULT = 28; // US mowing season ≈ 26–30 weeks (editable)

/* =========================================================================
   Acres-per-hour / field efficiency — ASABE field-efficiency ranges
   VERIFY with ASABE D497 machinery management data.
   acresPerHour = (width_in × mph × eff) / 99  (eff as a fraction)
   ========================================================================= */
// Efficiency presets. VERIFY ranges against ASABE D497 field-efficiency tables
// (also summarized by Purdue, Iowa State and K-State extension): rotary mower
// about 75-85%, boom sprayer about 50-80%. Each preset uses the midpoint.
export const FIELD_EFFICIENCY_PRESETS: { label: string; eff: number }[] = [
  { label: "Zero-turn mower (80–85%)", eff: 0.82 },
  { label: "Push mower (70–80%)", eff: 0.75 },
  { label: "Tractor + implement (70–85%)", eff: 0.78 },
  { label: "Bush hog / rotary cutter (75–85%)", eff: 0.8 },
  { label: "Sprayer (50–80%)", eff: 0.65 },
];
export const ACRES_PER_HOUR_CONST_IN = 99; // (5280 ÷ 43560) × 12 × 60 ⁻¹ factor → width_in·mph·eff / 99
export const ACRES_PER_HOUR_CONST_FT = 8.25;
/** Hectares in one acre, for the acres-per-hour metric output. */
export const HECTARES_PER_ACRE = 0.4047;

/* =========================================================================
   Gutter slope — manufacturer install guidance
   VERIFY with gutter manufacturer installation guides.
   ========================================================================= */
export const GUTTER_SLOPE_PRESETS: { label: string; inchPer10ft: number }[] = [
  { label: '¼" per 10 ft (minimum)', inchPer10ft: 0.25 },
  { label: '½" per 10 ft', inchPer10ft: 0.5 },
  { label: '¼" per foot (fast drainage)', inchPer10ft: 2.5 },
];
// Downspout capacity by size (sq ft of roof drained). VERIFY with SMACNA / manufacturer sizing.
export const DOWNSPOUT_CAPACITY_SQFT = {
  size2x3: 600, // VERIFY
  size3x4: 1200, // VERIFY
};
export const DOWNSPOUT_SPACING_FT = 35; // one per ~30–40 ft of run (VERIFY)
// Gap below the fascia top at the high (start) end, inches. VERIFY: gutter
// installer guides hang the back edge about 1/2 in below the fascia top so the
// front stays below the roof line; heights are measured down from the fascia.
export const GUTTER_FASCIA_GAP_IN = 0.5;

/* =========================================================================
   Rip rap stone classes — representative D50 ranges + layer thickness
   VERIFY with your state DOT riprap gradation tables (values vary by state).
   ========================================================================= */
export const RIPRAP_CLASSES: {
  key: string;
  label: string;
  d50In: string;
  thicknessIn: number;
}[] = [
  { key: "light", label: "Light / Class I", d50In: "4–6 in", thicknessIn: 12 },
  { key: "medium", label: "Medium / Class II", d50In: "9–12 in", thicknessIn: 18 },
  { key: "heavy", label: "Heavy / Class III", d50In: "15–18 in", thicknessIn: 27 },
];

/* =========================================================================
   Default waste percentages per tool (build-spec A6)
   ========================================================================= */
export const DEFAULT_WASTE = {
  yardage: 5,
  concreteSlab: 10,
  block: 5,
  carpet: 10,
  peaGravel: 8,
} as const;

export const SITE = {
  name: "YardageMath",
  domain: "yardagemath.com",
  url: "https://yardagemath.com",
  email: "hello@yardagemath.com",
  founder: "Sikander Mushtaq",
  twitter: "@yardagemath",
} as const;
