export type Spec = { label: string; value: string };

export type ProductVariant = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  applications: string[];
  specs: Spec[];
};

export type ProductCategory = {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  overview: string[];
  capabilities: string[];
  industries: string[];
  variants: ProductVariant[];
};

export const productCategories: ProductCategory[] = [
  {
    slug: "hydraulic-cylinders",
    name: "Hydraulic Cylinders",
    shortName: "Cylinders",
    tagline: "Engineered for high cycle life under sustained load.",
    description:
      "Tie-rod, welded-body and press-duty cylinders built to precise bore tolerances, with honed tubes and hard-chrome plated rods for long seal life in continuous-duty service.",
    overview: [
      "Every cylinder we build starts as a bore and rod combination selected for the actual duty cycle it will see on the floor — not a catalog default. We honing-finish tubes in-house, hard-chrome plate rods to the finish and hardness the seal manufacturer specifies, and pressure-test every unit before it ships.",
      "Standard ranges cover 25 mm to 400 mm bore and up to 6 metres of stroke, with mountings, port positions and cushioning arranged to your mounting drawing rather than forcing a redesign around ours.",
    ],
    capabilities: [
      "Bore sizes from 25 mm to 400 mm, stroke lengths up to 6 m",
      "Working pressures up to 350 bar (500 bar on request)",
      "Hard-chrome plated piston rods, induction-hardened on request",
      "Custom mounting styles: flange, trunnion, clevis, foot",
      "Adjustable and fixed cushioning at either end",
      "Full pressure and leak testing with test certificates",
    ],
    industries: [
      "Steel & metal forming",
      "Material handling",
      "Construction equipment",
      "Agriculture machinery",
      "Plastics & rubber processing",
      "Marine & offshore",
    ],
    variants: [ 
      {
        slug: "solid-barrel-cylinders",
        name: "Solid-Barrel Cylinders",
        tagline: "The Absoulute cylinder for general industrial hydraulics.",
        description:
          "NFPA-interchangeable solid-barrel construction that is fully serviceable in the field — end caps unbolt for seal changes without cutting or re-welding, which keeps machine downtime to a repair, not a replacement.",
        highlights: [
          "Field-serviceable end caps, no welding required for rebuilds",
          "NFPA-interchangeable envelope dimensions",
          "Polyurethane or PTFE seal sets rated for 350 bar",
          "Stainless tie-rods available for washdown environments",
        ],
        applications: [
          "General industrial machinery",
          "Material handling equipment",
          "Agricultural implements",
          "Test rigs and fixtures",
        ],
        specs: [
          { label: "Bore diameter", value: "63 mm – 750 mm" },
          { label: "Rod diameter", value: "40 mm – 700 mm" },
          { label: "Stroke length", value: "Up to 3000 mm" },
          { label: "Rated working pressure", value: "320 bar (4,600 psi)" },
          { label: "Duty cycle", value: "Continuous, 24/7 rated" },
          { label: "Position feedback", value: "Optional magnetostrictive transducer" },
          { label: "Mounting styles", value: "Top flange, integrated ram" },
          { label: "Seal material", value: "PTFE composite, dual wiper" },
        ],
      },
      {
        slug: "tie-rod-cylinders",
        name: "Tie-Rod Cylinders",
        tagline: "The absolute cylinder for general industrial hydraulics.",
        description:
          "NFPA-interchangeable tie-rod construction that is fully serviceable in the field — end caps unbolt for seal changes without cutting or re-welding, which keeps machine downtime to a repair, not a replacement.",
        highlights: [
          "Field-serviceable end caps, no welding required for rebuilds",
          "NFPA-interchangeable envelope dimensions",
          "Polyurethane or PTFE seal sets rated for 350 bar",
          "Stainless tie-rods available for washdown environments",
        ],
        applications: [
          "General industrial machinery",
          "Material handling equipment",
          "Agricultural implements",
          "Test rigs and fixtures",
        ],
        specs: [
          { label: "Bore diameter", value: "40 mm – 500 mm" },
          { label: "Rod diameter", value: "22 mm – 450 mm" },
          { label: "Stroke length", value: "Up to 3,000 mm" },
          { label: "Rated working pressure", value: "280 bar (4,000 psi)" },
          { label: "Proof pressure", value: "1.2× rated (test certified)" },
          { label: "Cylinder action", value: "Single or double acting" },
          { label: "Mounting styles", value: "Flange, clevis, trunnion, foot" },
          { label: "Seal material", value: "Polyurethane / PTFE / Viton" },
          { label: "Cushioning", value: "Adjustable, either end or both" },
          { label: "Port type", value: "SAE straight thread / BSP" },
        ],
      },
      {
        slug: "solid-type-cylinders",
        name: "Solid-Type Cylinders",
        tagline: "The absolute cylinder for general industrial hydraulics.",
        description:
          "NFPA-interchangeable solid-type construction that is fully serviceable in the field — end caps unbolt for seal changes without cutting or re-welding, which keeps machine downtime to a repair, not a replacement.",
        highlights: [
          "Field-serviceable end caps, no welding required for rebuilds",
          "NFPA-interchangeable envelope dimensions",
          "Polyurethane or PTFE seal sets rated for 350 bar",
          "Stainless tie-rods available for washdown environments",
        ],
        applications: [
          "General industrial machinery",
          "Material handling equipment",
          "Agricultural implements",
          "Test rigs and fixtures",
        ],
        specs: [
          { label: "Bore diameter", value: "40 mm – 500 mm" },
          { label: "Rod diameter", value: "22 mm – 450 mm" },
          { label: "Stroke length", value: "Up to 3,000 mm" },
          { label: "Rated working pressure", value: "280 bar (4,000 psi)" },
          { label: "Proof pressure", value: "1.2× rated (test certified)" },
          { label: "Cylinder action", value: "Single or double acting" },
          { label: "Mounting styles", value: "Flange, clevis, trunnion, foot" },
          { label: "Seal material", value: "Polyurethane / PTFE / Viton" },
          { label: "Cushioning", value: "Adjustable, either end or both" },
          { label: "Port type", value: "SAE straight thread / BSP" },
        ],
      },
      {
        slug: "Compact-Clamping-Cylinder",
        name: "Compact Clamping Cylinder",
        tagline: "The absolute cylinder for general industrial hydraulics.",
        description:
          "NFPA-interchangeable solid-type construction that is fully serviceable in the field — end caps unbolt for seal changes without cutting or re-welding, which keeps machine downtime to a repair, not a replacement.",
        highlights: [
          "Field-serviceable end caps, no welding required for rebuilds",
          "NFPA-interchangeable envelope dimensions",
          "Polyurethane or PTFE seal sets rated for 350 bar",
          "Stainless tie-rods available for washdown environments",
        ],
        applications: [
          "General industrial machinery",
          "Material handling equipment",
          "Agricultural implements",
          "Test rigs and fixtures",
        ],
        specs: [
          { label: "Bore diameter", value: "40 mm – 500 mm" },
          { label: "Rod diameter", value: "22 mm – 450 mm" },
          { label: "Stroke length", value: "Up to 3,000 mm" },
          { label: "Rated working pressure", value: "280 bar (4,000 psi)" },
          { label: "Proof pressure", value: "1.2× rated (test certified)" },
          { label: "Cylinder action", value: "Single or double acting" },
          { label: "Mounting styles", value: "Flange, clevis, trunnion, foot" },
          { label: "Seal material", value: "Polyurethane / PTFE / Viton" },
          { label: "Cushioning", value: "Adjustable, either end or both" },
          { label: "Port type", value: "SAE straight thread / BSP" },
        ],
      },
      {
        slug: "upsetting-butt-welding-cylinder",
        name: "Upsetting Butt Welding Cylinder",
        tagline: "The absolute cylinder for general Upsetting Butt Welding.",
        description:
          "NFPA-interchangeable solid-type construction that is fully serviceable in the field — end caps unbolt for seal changes without cutting or re-welding, which keeps machine downtime to a repair, not a replacement.",
        highlights: [
          "Field-serviceable end caps, no welding required for rebuilds",
          "NFPA-interchangeable envelope dimensions",
          "Polyurethane or PTFE seal sets rated for 350 bar",
          "Stainless tie-rods available for washdown environments",
        ],
        applications: [
          "General industrial machinery",
          "Material handling equipment",
          "Agricultural implements",
          "Test rigs and fixtures",
        ],
        specs: [
          { label: "Bore diameter", value: "40 mm – 500 mm" },
          { label: "Rod diameter", value: "22 mm – 450 mm" },
          { label: "Stroke length", value: "Up to 3,000 mm" },
          { label: "Rated working pressure", value: "280 bar (4,000 psi)" },
          { label: "Proof pressure", value: "1.2× rated (test certified)" },
          { label: "Cylinder action", value: "Single or double acting" },
          { label: "Mounting styles", value: "Flange, clevis, trunnion, foot" },
          { label: "Seal material", value: "Polyurethane / PTFE / Viton" },
          { label: "Cushioning", value: "Adjustable, either end or both" },
          { label: "Port type", value: "SAE straight thread / BSP" },
        ],
      },
      {
        slug: "heavy-duty-cylinder",
        name: "Heavy-Duty 630Ton Cylinder",
        tagline: "The absolute cylinder for heavy-duty industrial hydraulics.",
        description:
          "NFPA-interchangeable solid-type construction that is fully serviceable in the field — end caps unbolt for seal changes without cutting or re-welding, which keeps machine downtime to a repair, not a replacement.",
        highlights: [
          "Field-serviceable end caps, no welding required for rebuilds",
          "NFPA-interchangeable envelope dimensions",
          "Polyurethane or PTFE seal sets rated for 350 bar",
          "Stainless tie-rods available for washdown environments",
        ],
        applications: [
          "General industrial machinery",
          "Material handling equipment",
          "Agricultural implements",
          "Test rigs and fixtures",
        ],
        specs: [
          { label: "Bore diameter", value: "40 mm – 500 mm" },
          { label: "Rod diameter", value: "22 mm – 450 mm" },
          { label: "Stroke length", value: "Up to 3,000 mm" },
          { label: "Rated working pressure", value: "280 bar (4,000 psi)" },
          { label: "Proof pressure", value: "1.2× rated (test certified)" },
          { label: "Cylinder action", value: "Single or double acting" },
          { label: "Mounting styles", value: "Flange, clevis, trunnion, foot" },
          { label: "Seal material", value: "Polyurethane / PTFE / Viton" },
          { label: "Cushioning", value: "Adjustable, either end or both" },
          { label: "Port type", value: "SAE straight thread / BSP" },
        ],
      },
      {
        slug: "clamping-cylinder",
        name: "Clamping Cylinder",
        tagline: "clamping-cylinder-for-Butt-welding Application",
        description:
          "NFPA-interchangeable solid-type construction that is fully serviceable in the field — end caps unbolt for seal changes without cutting or re-welding, which keeps machine downtime to a repair, not a replacement.",
        highlights: [
          "Field-serviceable end caps, no welding required for rebuilds",
          "NFPA-interchangeable envelope dimensions",
          "Polyurethane or PTFE seal sets rated for 350 bar",
          "Stainless tie-rods available for washdown environments",
        ],
        applications: [
          "General industrial machinery",
          "Material handling equipment",
          "Agricultural implements",
          "Test rigs and fixtures",
        ],
        specs: [
          { label: "Bore diameter", value: "40 mm – 500 mm" },
          { label: "Rod diameter", value: "22 mm – 450 mm" },
          { label: "Stroke length", value: "Up to 3,000 mm" },
          { label: "Rated working pressure", value: "280 bar (4,000 psi)" },
          { label: "Proof pressure", value: "1.2× rated (test certified)" },
          { label: "Cylinder action", value: "Single or double acting" },
          { label: "Mounting styles", value: "Flange, clevis, trunnion, foot" },
          { label: "Seal material", value: "Polyurethane / PTFE / Viton" },
          { label: "Cushioning", value: "Adjustable, either end or both" },
          { label: "Port type", value: "SAE straight thread / BSP" },
        ],
      },
      {
        slug: "heavy-duty-filter-press-cylinders",
        name: "Heavy-Duty for Filter Press Applications Cylinder",
        tagline: "Compact, high-pressure cylinders for heavy-duty cycles.",
        description:
          "A one-piece welded barrel removes the tie-rod envelope entirely, giving a smaller outside diameter for the same bore and a stiffer structure for side-loaded, high-shock applications like presses and mobile equipment.",
        highlights: [
          "Smaller OD-to-bore ratio than tie-rod equivalents",
          "One-piece welded barrel rated to 350 bar",
          "Integral mounting flanges machined from the barrel",
          "Rephasing and multi-stage configurations available",
        ],
        applications: [
          "Hydraulic presses",
          "Mobile & off-highway equipment",
          "Injection & blow moulding machinery",
          "Heavy fabrication tooling",
        ],
        specs: [
          { label: "Bore diameter", value: "300 mm" },
          { label: "Rod diameter", value: "220 mm" },
          { label: "Stroke length", value: "1,000 mm" },
          { label: "Rated working pressure", value: "350 bar (5,000 psi)" },
          { label: "Proof pressure", value: "1.2× rated (test certified)" },
          { label: "Cylinder action", value: "Single acting, Double acting" },
          { label: "Mounting styles", value: "Front/rear flange, clevis, Trunnion" },
          { label: "Seal material", value: "PTFE / Viton, high-temp option" },
          { label: "Cushioning", value: "No Cushioned" },
          { label: "Rod finish", value: "Hard chrome, 0.4–0.8 µm Ra" },
        ],
      },
      {
        slug: "special-type-cylinders",
        name: "Special Type Cylinders",
        tagline: "purposefully built cylinders for variable-duty cycles and for special purposes.",
        description:
          "A one-piece welded barrel removes the tie-rod envelope entirely, giving a smaller outside diameter for the same bore and a stiffer structure for side-loaded, high-shock applications like presses and mobile equipment.",
        highlights: [
          "Smaller OD-to-bore ratio than tie-rod equivalents",
          "One-piece welded barrel rated to 350 bar",
          "Integral mounting flanges machined from the barrel",
          "Rephasing and multi-stage configurations available",
        ],
        applications: [
          "Hydraulic presses",
          "Mobile & off-highway equipment",
          "Injection & blow moulding machinery",
          "Heavy fabrication tooling",
        ],
        specs: [
          { label: "Bore diameter", value: "300 mm" },
          { label: "Rod diameter", value: "220 mm" },
          { label: "Stroke length", value: "1,000 mm" },
          { label: "Rated working pressure", value: "350 bar (5,000 psi)" },
          { label: "Proof pressure", value: "1.2× rated (test certified)" },
          { label: "Cylinder action", value: "Single acting, Double acting" },
          { label: "Mounting styles", value: "Front/rear flange, clevis, Trunnion" },
          { label: "Seal material", value: "PTFE / Viton, high-temp option" },
          { label: "Cushioning", value: "No Cushioned" },
          { label: "Rod finish", value: "Hard chrome, 0.4–0.8 µm Ra" },
        ],
      },
      {
        slug: "block-type-cylinders",
        name: "Block Type Cylinders",
        tagline: "robust, reliable cylinders for demanding applications.",
        description:
          "Block-type cylinders are widely used in work holding fixtures and other short stroke",
        highlights: [
          "versatile mounting options for various applications",
          "Ideal for high-pressure, low-stroke applications",
          "Compact design for easy integration into machinery",
        ],
        applications: [
          "Hydraulic presses",
          "Mobile & off-highway equipment",
          "Injection & blow moulding machinery",
          "Heavy fabrication tooling",
        ],
        specs: [
          { label: "Bore diameter", value: "40 - 400 mm" },
          { label: "Rod diameter", value: "25 - 380 mm" },
          { label: "Stroke length", value: "25 - 400 mm" },
          { label: "Rated working pressure", value: "280 bar (4,000 psi)" },
          { label: "Proof pressure", value: "1.2× rated (test certified)" },
          { label: "Cylinder action", value: "Single acting / Double acting" },
          { label: "Seal material", value: "PTFE, Polyurethane" },
          { label: "Cushioning", value: "Non Cushioned" },
          { label: "Rod finish", value: "Hard chrome, 0.4–0.8 µm Ra" },
        ],
      },
      {
        slug: "heavy-duty-mill-wright-cylinders",
        name: "Heavy-Duty Mill Wright Cylinders",
        tagline: "Purpose-built for continuous forming and stamping cycles.",
        description:
          "Reinforced gland design and upgraded rod bearings absorb the side-loading that forming and stamping presses generate cycle after cycle, holding tolerance well past the duty most catalog cylinders are rated for.",
        highlights: [
          "Extended rod bearing length for side-load resistance",
          "Reinforced gland with dual wiper seals",
          "Matched to press ram speed and dwell requirements",
          "Available with integrated position transducers",
        ],
        applications: [
          "Stamping & blanking presses",
          "Deep drawing presses",
          "Forging presses",
          "Powder compaction presses",
        ],
        specs: [
          { label: "Bore diameter", value: "63 mm – 750 mm" },
          { label: "Rod diameter", value: "40 mm – 700 mm" },
          { label: "Stroke length", value: "Up to 3,000 mm" },
          { label: "Rated working pressure", value: "320 bar (4,600 psi)" },
          { label: "Duty cycle", value: "Continuous, 24/7 rated" },
          { label: "Position feedback", value: "Optional magnetostrictive transducer" },
          { label: "Mounting styles", value: "Top flange, integrated ram" },
          { label: "Seal material", value: "PTFE composite, dual wiper" },
        ],
      },
      {
        slug: "billet-shearing-cylinders",
        name: "Billet/Hot Shearing Cylinders",
        tagline: "Designed for Steel Plant ",
        description:
          "Designed for Heavy Duty Steel Industries, these cylinders are built to withstand high temperatures and the rigorous demands of billet shearing operations, ensuring consistent performance and longevity.",
        highlights: [
          "Extended rod bearing length for side-load resistance",
          "Reinforced gland with dual wiper seals",
          "Matched to press ram speed and dwell requirements",
          "Available with integrated position transducers",
        ],
        applications: [
          "Stamping & blanking presses",
          "Deep drawing presses",
          "Forging presses",
          "Powder compaction presses",
        ],
        specs: [
          { label: "Type", value: "Billet Shearing Type 1" },
          { label: "Bore diameter", value: "350 mm" },
          { label: "Rod diameter", value: "200 mm" },
          { label: "Stroke length", value: "200 mm" },
          { label: "Rated working pressure", value: "210 bar (3000 psi)" },
          { label: "Duty cycle", value: "Continuous, 24/7 rated" },
          { label: "Mounting styles", value: "Front Circular flange" },
          { label: "Seal material", value: "PTFE composite, Viton" },
          { label: "", value: "" },
          
          { label: "Type", value: "Billet Shearing Type 2" },
          { label: "Bore diameter", value: " 250 mm" },
          { label: "Rod diameter", value: "200 mm" },
          { label: "Stroke length", value: "280 mm" },
          { label: "Rated working pressure", value: "210 bar (3000 psi)" },
          { label: "Duty cycle", value: "Continuous, 24/7 rated" },
          { label: "Mounting styles", value: "Front Circular flange" },
          { label: "Seal material", value: "PTFE composite, Viton" },
          
        ],
      },
    ],
  },
  {
    slug: "hydraulic-power-packs",
    name: "Hydraulic Power Packs",
    shortName: "Power Packs",
    tagline: "The pump, motor and controls behind every cylinder you specify.",
    description:
      "Fixed and variable-displacement power packs sized to the flow and pressure your circuit actually needs, assembled and pressure-tested as a unit before dispatch.",
    overview: [
      "A power pack is only as good as the circuit it drives, so we size the pump, motor, valve bank and reservoir together against your flow, pressure and duty-cycle numbers rather than pulling a unit off a shelf.",
      "Every pack leaves our floor wired, plumbed, oil-flushed and pressure-tested as a complete unit — what arrives on your line is ready to bolt down and connect.",
    ],
    capabilities: [
      "Motor ratings from 1 HP to 150 HP, single or three-phase",
      "Fixed, vane, and variable axial-piston pump options",
      "Flow rates from 2 LPM to 400 LPM",
      "Pressures up to 350 bar (standard), 700 bar on request",
      "PLC/HMI control panels with proportional valve integration",
      "Oil-flushed, wired, and pressure-tested before dispatch",
    ],
    industries: [
      "Machine tools",
      "Sheet metal & fabrication",
      "Plastics & injection moulding",
      "Steel & foundry",
      "Elevators & lifting equipment",
      "Process & packaging machinery",
    ],
    variants: [
      {
        slug: "standard-power-packs",
        name: "Standard Power Packs",
        tagline: "The right-sized default for general machine hydraulics.",
        description:
          "A proven pump-motor-reservoir arrangement configured against your flow and pressure requirement, with the valve bank and gauges you need for the circuit — nothing forced in, nothing left out.",
        highlights: [
          "Sized to duty point, not a nearest-fit catalog SKU",
          "Vane or gear pump options for cost-sensitive circuits",
          "Return-line and suction filtration as standard",
          "Local start/stop panel with pressure gauge and thermometer",
        ],
        applications: [
          "General machine tools",
          "Conveyor & material handling drives",
          "Clamping & fixturing circuits",
          "Workshop test benches",
        ],
        specs: [
          { label: "Motor power", value: "1 HP – 25 HP" },
          { label: "Pump type", value: "Gear or vane, fixed displacement" },
          { label: "Flow rate", value: "8 – 120 LPM" },
          { label: "Max operating pressure", value: "160 bar" },
          { label: "Reservoir capacity", value: "50 – 500 litres" },
          { label: "Voltage / phase", value: "415V, 3-phase (custom on request)" },
          { label: "Control", value: "Local push-button, pressure switch" },
          { label: "Filtration", value: "Suction strainer + return-line filter" },
        ],
      },
      {
        slug: "compact-mini-power-packs",
        name: "Compact & Mini Power Packs",
        tagline: "Full hydraulic power in a footprint that fits inside the machine.",
        description:
          "A proven pump-motor-reservoir arrangement configured against your flow and pressure requirement, with the valve bank and gauges you need for the circuit — nothing forced in, nothing left out.",
        highlights: [
          "Sized to duty point, not a nearest-fit catalog SKU",
          "Vane or gear pump options for cost-sensitive circuits",
          "Return-line and suction filtration as standard",
          "Local start/stop panel with pressure gauge and thermometer",
        ],
        applications: [
          "General machine tools",
          "Conveyor & material handling drives",
          "Clamping & fixturing circuits",
          "Workshop test benches",
        ],
        specs: [
          { label: "Motor power", value: "1 HP – 25 HP" },
          { label: "Pump type", value: "Gear or vane, fixed displacement" },
          { label: "Flow rate", value: "8 – 120 LPM" },
          { label: "Max operating pressure", value: "160 bar" },
          { label: "Reservoir capacity", value: "50 – 500 litres" },
          { label: "Voltage / phase", value: "415V, 3-phase (custom on request)" },
          { label: "Control", value: "Local push-button, pressure switch" },
          { label: "Filtration", value: "Suction strainer + return-line filter" },
        ],
      },
      {
        slug: "compact-mini-power-packs",
        name: "Compact & Mini Power Packs",
        tagline: "Full hydraulic power in a footprint that fits inside the machine.",
        description:
          "Skid-free, panel-mount units for machines where floor space is the constraint — the reservoir doubles as the base frame and the motor sits vertically to keep the footprint small.",
        highlights: [
          "Vertical motor-pump mounting to minimise footprint",
          "Reservoir integrated into the base frame",
          "Suitable for panel or in-machine mounting",
          "Low-noise options for near-operator installations",
        ],
        applications: [
          "Packaging machinery",
          "Small presses & clamping stations",
          "Lab and test equipment",
          "Mobile service units",
        ],
        specs: [
          { label: "Motor power", value: "0.5 HP – 5 HP" },
          { label: "Pump type", value: "Gear pump, fixed displacement" },
          { label: "Flow rate", value: "1 – 15 LPM" },
          { label: "Max operating pressure", value: "180 bar" },
          { label: "Reservoir capacity", value: "5 – 40 litres" },
          { label: "Voltage / phase", value: "230V single-phase or 415V 3-phase" },
          { label: "Control", value: "Solenoid valve, local or remote" },
          { label: "Noise level", value: "< 68 dB(A) at 1 m" },
        ],
      },
      {
        slug: "four-station-power-packs",
        name: "Four Station Power Packs",
        tagline: "Full hydraulic power in a footprint that fits inside the machine.",
        description:
          "Skid-free, panel-mount units for machines where floor space is the constraint — the reservoir doubles as the base frame and the motor sits vertically to keep the footprint small.",
        highlights: [
          "Vertical motor-pump mounting to minimise footprint",
          "Reservoir integrated into the base frame",
          "Suitable for panel or in-machine mounting",
          "Low-noise options for near-operator installations",
        ],
        applications: [
          "Packaging machinery",
          "Small presses & clamping stations",
          "Lab and test equipment",
          "Mobile service units",
        ],
        specs: [
          { label: "Motor power", value: "0.5 HP – 5 HP" },
          { label: "Pump type", value: "Gear pump, fixed displacement" },
          { label: "Flow rate", value: "1 – 15 LPM" },
          { label: "Max operating pressure", value: "180 bar" },
          { label: "Reservoir capacity", value: "5 – 40 litres" },
          { label: "Voltage / phase", value: "230V single-phase or 415V 3-phase" },
          { label: "Control", value: "Solenoid valve, local or remote" },
          { label: "Noise level", value: "< 68 dB(A) at 1 m" },
        ],
      },
      {
        slug: "vmc-machine-hydraulic-power-pack",
        name: "VMC Machine Hydraulic Power Pack", 
        tagline: "Full hydraulic power in a footprint that fits inside the machine.",
        description:
          "Skid-free, panel-mount units for machines where floor space is the constraint — the reservoir doubles as the base frame and the motor sits vertically to keep the footprint small.",
        highlights: [
          "Vertical motor-pump mounting to minimise footprint",
          "Reservoir integrated into the base frame",
          "Suitable for panel or in-machine mounting",
          "Low-noise options for near-operator installations",
        ],
        applications: [
          "Packaging machinery",
          "Small presses & clamping stations",
          "Lab and test equipment",
          "Mobile service units",
        ],
        specs: [
          { label: "Motor power", value: "0.5 HP – 5 HP" },
          { label: "Pump type", value: "Gear pump, fixed displacement" },
          { label: "Flow rate", value: "1 – 15 LPM" },
          { label: "Max operating pressure", value: "180 bar" },
          { label: "Reservoir capacity", value: "5 – 40 litres" },
          { label: "Voltage / phase", value: "230V single-phase or 415V 3-phase" },
          { label: "Control", value: "Solenoid valve, local or remote" },
          { label: "Noise level", value: "< 68 dB(A) at 1 m" },
        ],
      },
      {
        slug: "expander-and-flattening-power-pack",
        name: "Expander & Flattening Power Pack",
        tagline: "Full hydraulic power in a footprint that fits inside the machine.",
        description:
          "Skid-free, panel-mount units for machines where floor space is the constraint — the reservoir doubles as the base frame and the motor sits vertically to keep the footprint small.",
        highlights: [
          "Vertical motor-pump mounting to minimise footprint",
          "Reservoir integrated into the base frame",
          "Suitable for panel or in-machine mounting",
          "Low-noise options for near-operator installations",
        ],
        applications: [
          "Packaging machinery",
          "Small presses & clamping stations",
          "Lab and test equipment",
          "Mobile service units",
        ],
        specs: [
          { label: "Motor power", value: "0.5 HP – 5 HP" },
          { label: "Pump type", value: "Gear pump, fixed displacement" },
          { label: "Flow rate", value: "1 – 15 LPM" },
          { label: "Max operating pressure", value: "180 bar" },
          { label: "Reservoir capacity", value: "5 – 40 litres" },
          { label: "Voltage / phase", value: "230V single-phase or 415V 3-phase" },
          { label: "Control", value: "Solenoid valve, local or remote" },
          { label: "Noise level", value: "< 68 dB(A) at 1 m" },
        ],
      },
      {
        slug: "die-clamp-power-packs",
        name: "Power Packs For Die Clamp",
        tagline: "Axial-piston systems for presses and heavy forming lines.",
        description:
          "Variable-displacement piston pumps with pressure and flow compensation for circuits that need to hold high pressure efficiently through long dwell periods, such as press and clamping cycles.",
        highlights: [
          "Axial-piston pumps with pressure compensation",
          "Load-sensing options for multi-actuator circuits",
          "Water-glycol and fire-resistant fluid compatibility",
          "Heavy-duty air-blast or water-cooled oil coolers",
        ],
        applications: [
          "Hydraulic presses",
          "Die-casting machines",
          "Forging equipment",
          "Heavy clamping circuits",
        ],
        specs: [
          { label: "Motor power", value: "1 HP – 2 HP" },
          { label: "Pump type", value: "Gear pump, Piston Pump" },
          { label: "Flow rate", value: "1 – 2 LPM" },
          { label: "Max operating pressure", value: "250 bar" },
          { label: "Reservoir capacity", value: "20 – 40 litres" },
          { label: "Control", value: "PLC/HMI with proportional valves" },
          { label: "Monitoring", value: "Pressure transducers & oil level" },
        ],
      },
      {
        slug: "filteration-press-power-packs",
        name: "Power Packs for Filteration Presses",
        tagline: "Built around your circuit diagram, not a template.",
        description:
          "High-performance hydraulic power solutions developed for demanding filtration press applications. Our power packs provide the hydraulic force and control required for smooth pressing, reliable cylinder operation, and consistent machine performance.",
        highlights: [
          "Engineered from your hydraulic schematic and duty cycle",
          "Multi-pump and multi-station manifold designs",
          "Synchronisation for multi-cylinder motion",
          "Full PLC integration with your machine controller",
        ],
        applications: [
          "Special purpose machines",
          "Multi-axis synchronised presses",
          "Automated production lines",
          "OEM machine builds",
        ],
        specs: [
          { label: "Motor power", value: "3 HP - 7.5 HP " },
          { label: "Pump configuration", value: "Double Pump" },
          { label: "Speed", value: "upto 10 mm/s" },
          { label: "Flow rate", value: "Engineered to circuit demand" },
          { label: "Max operating pressure", value: "Up to 350 bar" },
          { label: "Reservoir capacity", value: "80L - 400L" },
          { label: "Control", value: "Custom PLC/HMI, remote I/O" },
        ],
      },
      {
        slug: "Butt-welding-power-packs",
        name: "Butt-Welding Power Packs",
        tagline: "The right-sized default for general machine hydraulics.",
        description:
          "A proven pump-motor-reservoir arrangement configured against your flow and pressure requirement, with the valve bank and gauges you need for the circuit — nothing forced in, nothing left out.",
        highlights: [
          "Sized to duty point, not a nearest-fit catalog SKU",
          "Vane or gear pump options for cost-sensitive circuits",
          "Return-line and suction filtration as standard",
          "Local start/stop panel with pressure gauge and thermometer",
        ],
        applications: [
          "General machine tools",
          "Conveyor & material handling drives",
          "Clamping & fixturing circuits",
          "Workshop test benches",
        ],
        specs: [
          { label: "Motor power", value: "1 HP – 25 HP" },
          { label: "Pump type", value: "Gear or vane, fixed displacement" },
          { label: "Flow rate", value: "8 – 120 LPM" },
          { label: "Max operating pressure", value: "160 bar" },
          { label: "Reservoir capacity", value: "50 – 500 litres" },
          { label: "Voltage / phase", value: "415V, 3-phase (custom on request)" },
          { label: "Control", value: "Local push-button, pressure switch" },
          { label: "Filtration", value: "Suction strainer + return-line filter" },
        ],
      },
      {
        slug: "billet-shearing-power-packs",
        name: "Billet Shearing Power Packs",
        tagline: "Built around your circuit diagram, not a template.",
        description:
          "For multi-actuator machines with sequencing, interlocks or synchronised motion, we engineer the manifold, valve bank and control logic from your circuit diagram and duty cycle rather than adapting a standard unit.",
        highlights: [
          "Engineered from your hydraulic schematic and duty cycle",
          "Multi-pump and multi-station manifold designs",
          "Synchronisation for multi-cylinder motion",
          "Full PLC integration with your machine controller",
        ],
        applications: [
          "Special purpose machines",
          "Multi-axis synchronised presses",
          "Automated production lines",
          "OEM machine builds",
        ],
        specs: [
          { label: "Motor power", value: "30 - 50 HP " },
          { label: "Pump configuration", value: "Single Pump" },
          { label: "Speed", value: "upto 400 mm/s" },
          { label: "Flow rate", value: "Engineered to circuit demand" },
          { label: "Max operating pressure", value: "Up to 160 bar" },
          { label: "Reservoir capacity", value: "400L - 1000L" },
          { label: "Control", value: "Custom PLC/HMI, remote I/O" },
        ],
      },
    ],
  },
  {
    slug: "hydraulic-presses",
    name: "Hydraulic Presses",
    shortName: "Presses",
    tagline: "H-frame, C-frame, four-column and deep-drawing presses.",
    description:
      "Structural frames engineered for the tonnage and side-load the job demands, with ram speed and control profiles matched to the forming operation — not a generic factory default.",
    overview: [
      "We size the frame, cylinder and power pack together against the tonnage, daylight and speed your forming operation actually needs, then build the frame with the deflection margins that keep tool life and part quality consistent shift after shift.",
      "Ram speed profiles — fast approach, controlled working stroke, fast return — are set to your tooling and cycle-time target, and every press ships with a load test certificate.",
    ],
    capabilities: [
      "Tonnage from 5T to 1,000T",
      "H-frame, C-frame, four-column and pillar constructions",
      "Programmable ram speed profiles (approach / working / return)",
      "PLC/HMI control with recipe storage for multi-product lines",
      "Die cushions and safety light curtains on request",
      "Load-tested and certified before dispatch",
    ],
    industries: [
      "Automotive component manufacturing",
      "Sheet metal fabrication",
      "Bearing & forging industry",
      "Kitchenware & appliance manufacturing",
      "Electrical & electronics enclosures",
      "General engineering job shops",
    ],
    variants: [
      {
        slug: "h-frame-presses",
        name: "Closed / H-Frame Presses",
        tagline: "The versatile frame for pressing, straightening and assembly.",
        description:
          "An open H-shaped frame gives clear access from three sides for tooling and part handling, making it the standard choice for general pressing, straightening, bearing fitting and assembly work.",
        highlights: [
          "Open three-side access for tooling and fixtures",
          "Fixed or moving bolster table options",
          "Manual, semi-automatic or PLC-controlled cycles",
          "Overload protection via relief valve and pressure switch",
        ],
        applications: [
          "Bearing & bushing press-fitting",
          "Straightening operations",
          "Sub-assembly work",
          "General workshop pressing",
        ],
        specs: [
          { label: "Tonnage capacity", value: "10 TON – 630 TON" },
          { label: "Stroke length", value: "150 mm – 1000 mm" },
          { label: "Daylight opening", value: "300 mm – 1,500 mm" },
          { label: "Table size (L × W)", value: "300 × 300 mm – 1,600 × 1600 mm" },
          { label: "Ram speed (approach)", value: "80 – 300 mm/s" },
          { label: "Ram speed (working)", value: "5 – 20 mm/s" },
          { label: "Motor power", value: "2 HP – 150 HP" },
          { label: "Control system", value: "Push-button / PLC-HMI (optional)" },
        ],
      },
      {
        slug: "two-pillar-presses",
        name: "Two-Pillar Presses",
        tagline: "Compact design for efficient pressing operations.",
        description:
          "Designed for space-efficient operation, these presses offer excellent performance in a smaller footprint, making them ideal for applications where floor space is limited.",
        highlights: [
          "Open three-side access for tooling and fixtures",
          "Fixed or moving bolster table options",
          "Manual, semi-automatic or PLC-controlled cycles",
          "Overload protection via relief valve and pressure switch",
        ],
        applications: [
          "Bearing & bushing press-fitting",
          "Straightening operations",
          "Sub-assembly work",
          "General workshop pressing",
        ],
        specs: [
          { label: "Tonnage capacity", value: "3 TON – 50 TON" },
          { label: "Stroke length", value: "150 mm – 600 mm" },
          { label: "Daylight opening", value: "300 mm – 1000 mm" },
          { label: "Table size (L × W)", value: "300 × 300 mm – 800 × 800 mm" },
          { label: "Ram speed (approach)", value: "20 – 80 mm/sec" },
          { label: "Ram speed (working)", value: "5 – 20 mm/sec" },
          { label: "Rapid Return Speed", value: "30 – 200 mm/sec" },
          { label: "Motor power", value: "2 HP – 150 HP" },
          { label: "Control system", value: "Push-button / PLC-HMI (optional)" },
        ],
      },
      {
        slug: "upstroking-four-pillar-presses",
        name: "Upstroking Four-Pillar Presses",
        tagline: "Compact design for efficient pressing operations.",
        description:
          "Designed for space-efficient operation, these presses offer excellent performance in a smaller footprint, making them ideal for applications where floor space is limited.",
        highlights: [
          "Open three-side access for tooling and fixtures",
          "Fixed or moving bolster table options",
          "Manual, semi-automatic or PLC-controlled cycles",
          "Overload protection via relief valve and pressure switch",
        ],
        applications: [
          "Bearing & bushing press-fitting",
          "Straightening operations",
          "Sub-assembly work",
          "General workshop pressing",
        ],
        specs: [
          { label: "Tonnage capacity", value: "3 TON – 50 TON" },
          { label: "Stroke length", value: "150 mm – 600 mm" },
          { label: "Daylight opening", value: "300 mm – 1000 mm" },
          { label: "Table size (L × W)", value: "300 × 300 mm – 800 × 800 mm" },
          { label: "Ram speed (approach)", value: "20 – 80 mm/sec" },
          { label: "Ram speed (working)", value: "5 – 20 mm/sec" },
          { label: "Rapid Return Speed", value: "30 – 200 mm/sec" },
          { label: "Motor power", value: "2 HP – 150 HP" },
          { label: "Control system", value: "Push-button / PLC-HMI (optional)" },
        ],
      },
      {
        slug: "c-frame-presses",
        name: "C-Frame Presses",
        tagline: "Open-front access for fast, repetitive part loading.",
        description:
          "The open-front C-frame gives operators unrestricted access from three sides for rapid manual loading — the standard choice for high-frequency stamping, blanking and piercing operations.",
        highlights: [
          "Open-front access for fast manual loading",
          "Precision-ground guide gibs for ram alignment",
          "Adjustable stroke and shut height",
          "Foot-pedal or two-hand safety actuation",
        ],
        applications: [
          "Stamping & blanking",
          "Piercing & notching",
          "Coining operations",
          "High-frequency component pressing",
        ],
        specs: [
          { label: "Tonnage capacity", value: "10 TON – 250 TON" },
          { label: "Stroke length", value: "200 mm – 630 mm" },
          { label: "Daylight opening", value: "300 mm – 800 mm" },
          { label: "Table size (L × W)", value: "300 × 300 mm – 1000 × 800 mm" },
          { label: "Strokes per minute", value: "Up to 10 spm" },
          { label: "Motor power", value: "2 HP – 50 HP" },
          { label: "Actuation", value: "Foot switch / Two-hand safety control" },
          { label: "Control system", value: "Push-button / PLC-HMI optional" },
        ],
      },
      /*{
        slug: "four-column-presses",
        name: "Four-Column Presses",
        tagline: "Balanced tonnage distribution for large-format tooling.",
        description:
          "Four guide columns support the moving platen symmetrically, keeping the platen parallel to the bed under heavy or off-centre loads — the right frame for large dies and multi-station tooling.",
        highlights: [
          "Symmetrical four-column guiding for platen parallelism",
          "Large usable table area for multi-station dies",
          "High resistance to off-centre and eccentric loading",
          "Die cushion and ejector options available",
        ],
        applications: [
          "Large sheet metal forming",
          "Multi-station progressive dies",
          "Composite & rubber moulding",
          "Powder metal compaction",
        ],
        specs: [
          { label: "Tonnage capacity", value: "50T – 1,000T" },
          { label: "Stroke length", value: "300 mm – 1,200 mm" },
          { label: "Daylight opening", value: "600 mm – 2,000 mm" },
          { label: "Table size (L × W)", value: "1,000 × 1,000 mm – 3,000 × 2,000 mm" },
          { label: "Ram speed (working)", value: "3 – 15 mm/s" },
          { label: "Motor power", value: "20 HP – 100 HP" },
          { label: "Die cushion", value: "Hydraulic or nitrogen, optional" },
          { label: "Control system", value: "PLC-HMI with recipe storage" },
        ],
      },*/
      {
        slug: "pillar-presses",
        name: "Pillar Presses",
        tagline: "Controlled blank-holding force for consistent draw depth.",
        description:
          "An independently controlled blank-holder cylinder maintains steady clamping pressure through the draw stroke, preventing wrinkling and tearing on deep-drawn components that a single-action press cannot hold consistently.",
        highlights: [
          "Independent blank-holder and draw cylinder control",
          "Programmable draw-speed profile through the stroke",
          "Cushion cylinders for controlled part ejection",
          "Closed-loop pressure feedback for repeatability",
        ],
        applications: [
          "Automotive body panels",
          "Kitchenware & appliance shells",
          "LPG cylinder & container manufacturing",
          "Electrical enclosure drawing",
        ],
        specs: [
          { label: "Tonnage capacity", value: "30 TON – 630 TON" },
          { label: "Stroke length", value: "200 mm – 1,000 mm" },
          { label: "Daylight opening", value: "300 mm – 1,200 mm" },
          { label: "Draw speed", value: "Programmable, 4 – 20 mm/s" },
          { label: "Motor power", value: "3 HP – 100 HP" },
          { label: "Cushion type", value: "Hydraulic cushion cylinders" },
          { label: "Control system", value: "PLC-HMI, closed-loop pressure feedback" },
        ],
      },
    ],
  },
  {
    slug: "special-purpose-machines",
    name: "Special Purpose Machines",
    shortName: "SPM",
    tagline: "Purpose-built stations engineered around your process, not a catalog part number.",
    description:
      "Press-fit, assembly, riveting and broaching SPMs designed from your part drawing and cycle-time target, with PLC control, in-cycle monitoring and the fixturing built into the machine from day one.",
    overview: [
      "An SPM earns its name by doing exactly one job extremely well, so we start from your component drawing, takt time and quality checkpoints and design the fixturing, force profile and monitoring around that one process.",
      "Every station ships with in-cycle force/displacement monitoring wired into the PLC, so bad parts are flagged at the station instead of downstream — and the data is logged for your process audits.",
    ],
    capabilities: [
      "Force capacity from 0.5T to 100T per station",
      "Single-station and multi-station rotary/inline configurations",
      "In-cycle force-displacement monitoring with pass/fail logic",
      "PLC/HMI control with barcode/traceability integration",
      "Semi-automatic and fully automatic material handling",
      "Fixture and tooling design included in the build",
    ],
    industries: [
      "Automotive component assembly",
      "Two-wheeler & three-wheeler manufacturing",
      "Electrical & electronic component assembly",
      "Bearing & motor manufacturing",
      "White goods & appliances",
      "Pump & valve manufacturing",
    ],
    variants: [
      {
        slug: "de-coiler-support-arm-spm",
        name: "De-Coiler Support Arm SPM",
        tagline: "Repeatable force-controlled press-fitting, station after station.",
        description:
          "Closed-loop force-displacement control presses bearings, bushings and shafts to an exact seating position every cycle, with an automatic reject on any part that falls outside your tolerance band.",
        highlights: [
          "Force-displacement profile tuned to your part drawing",
          "In-cycle monitoring with automatic pass/fail sorting",
          "Semi-automatic or fully automatic material handling",
          "Fixture and tooling designed for your part geometry",
        ],
        applications: [
          "Decoiller Arm Supporting to avoid over hanging",
          "Bushing & bush assembly",
          "Shaft & gear assembly",
          "Sensor & pin insertion",
        ],
        specs: [
          { label: "Application", value: "Press-fit / insertion" },
          { label: "Force capacity", value: "5TON – 50TON" },
          { label: "Cycle time", value: "8 – 30 seconds (per station)" },
          { label: "Automation level", value: "Semi-auto to fully automatic" },
          { label: "Positioning accuracy", value: "± 1 mm" },
          { label: "Control system", value: "PLC + HMI, force-displacement monitor" },
          { label: "Power supply", value: "415V, 3-phase with Hydraulic Control" },
        ],
      },
      {
        slug: "fly-cutter-spm-1",
        name: "FLY Cutter SPM 1",
        tagline: "Combine assembly and functional test in a single station.",
        description:
          "Assembly and leak, load or functional testing happen in the same station and the same cycle, so a defective assembly is caught before it ever leaves the fixture rather than at a downstream test bench.",
        highlights: [
          "Force-displacement profile tuned to your part drawing",
        ],
        applications: [
          "Cutting the storage solution channel",
          "Motor end-of-line testing",
          "Hydraulic component leak testing",
          "Sub-assembly functional verification",
        ],
        specs: [
          { label: "Application", value: "Assembly + functional test" },
          { label: "Force capacity", value: "5TON – 100TON" },
          { label: "Cycle time", value: "2 – 5 seconds" },
          { label: "Automation level", value: "fully automatic" },
          { label: "Control system", value: "PLC + HMI, SCADA/MES ready" },
          { label: "Power supply", value: "415V, 3-phase" },
           { label: "Operating Mode", value: "Hydraulic Power Pack" },
        ],
      },
      {
        slug: "cutting-and-folding-spm",
        name: "Cutting and Folding SPM",
        tagline: "Precision cutting and folding in a single station.",
        description:
          "A hydraulic ram drives the cutting and folding tools through the workpiece at a controlled, constant feed rate, achieving precise cuts and folds in a single pass.",
        highlights: [
          "Force and dwell time held to set tolerance every cycle",
          "Single and multi-point riveting heads",
          "Rivet feed integration (bowl feeder / manual load)",
          "Head-height verification with reject sorting",
        ],
        applications: [
          "Brake shoe & clutch plate riveting",
          "Electrical contact riveting",
          "Sheet metal panel riveting",
          "Two-wheeler component assembly",
        ],
        specs: [
          { label: "Application", value: "Folding / cutting" },
          { label: "Force capacity", value: "5TON – 50TON" },
          { label: "Stroke", value: "20 - 80 mm" },
          { label: "Cycle time", value: "5 – 15 seconds" },
          { label: "Operating mode", value: "Hydraulic Power Pack" },
          { label: "Automation level", value: "Semi-auto to fully automatic" },
          { label: "Feed system", value: "Bowl feeder or manual load" },
          { label: "Control system", value: "PLC + HMI, head-height verification" },
          { label: "Power supply", value: "415V, 3-phase" },
        ],
      },
      {
        slug: "fly-cutter-station",
        name: "Fly Cutter Station",
        tagline: "Precision cutting in a single station.",
        description:
          "A hydraulic ram drives the cutting tools through the workpiece at a controlled, constant feed rate, achieving precise cuts in a single pass.",
        highlights: [
          "Force and dwell time held to set tolerance every cycle",
          "Single and multi-point riveting heads",
          "Rivet feed integration (bowl feeder / manual load)",
          "Head-height verification with reject sorting",
        ],
        applications: [
          "Brake shoe & clutch plate riveting",
          "Electrical contact riveting",
          "Sheet metal panel riveting",
          "Two-wheeler component assembly",
        ],
        specs: [
          { label: "Application", value: "Riveting / clinching" },
          { label: "Force capacity", value: "5TON – 15TON" },
          { label: "Riveting points", value: "Single or multi-point head" },
          { label: "Cycle time", value: "5 – 15 seconds" },
          { label: "Automation level", value: "Semi-auto to fully automatic" },
          { label: "Feed system", value: "Bowl feeder or manual load" },
          { label: "Control system", value: "PLC + HMI, head-height verification" },
          { label: "Power supply", value: "415V, 3-phase" },
        ],
      },
      {
        slug: "broaching-spm",
        name: "Broaching SPM",
        tagline: "Precision internal and external form generation in one pass.",
        description:
          "A hydraulic ram drives the broach through the workpiece at a controlled, constant feed rate, cutting splines, keyways and internal forms to finished tolerance in a single pass.",
        highlights: [
          "Constant feed-rate hydraulic broach drive",
          "Vertical or horizontal machine configuration",
          "Coolant-through-tool option for tool life",
          "Automatic broach return with safety interlocks",
        ],
        applications: [
          "Spline & keyway broaching",
          "Internal gear tooth forming",
          "Gear shaft slotting",
          "Automotive transmission components",
        ],
        specs: [
          { label: "Application", value: "Internal / external broaching" },
          { label: "Force capacity", value: "5TON – 50TON" },
          { label: "Stroke length", value: "300 mm – 1,500 mm" },
          { label: "Feed rate", value: "Programmable, constant velocity" },
          { label: "Configuration", value: "Vertical or horizontal" },
          { label: "Control system", value: "PLC + HMI" },
          { label: "Coolant system", value: "Flood or through-tool, optional" },
          { label: "Power supply", value: "415V, 3-phase" },
        ],
      },
    ],
  },
  {
    slug: "quick-die-change-systems",
    name: "Quick Die Change Systems",
    shortName: "Quick Die Change",
    tagline: "Cut die changeover from hours to minutes.",
    description:
      "Hydraulic clamping, roller-ball transfer tables and cart-type QDC systems that turn a multi-person, hours-long die change into a single-operator job measured in minutes.",
    overview: [
      "Die changeover time is lost production time, and most of it is spent aligning, clamping and unclamping dies by hand. Our QDC systems replace manual T-slot clamping with hydraulic clamps, powered transfer tables and standardised interfaces so the changeover itself becomes the fast part of the job.",
      "Every system is engineered against your existing press bolster dimensions and die inventory, with safety interlocks tied into the press control so a die can never be run in a partially clamped state.",
    ],
    capabilities: [
      "Clamping forces from 5T to 100T per clamp",
      "Manual, semi-automatic and fully automated systems",
      "Retrofit engineering for existing press bolsters",
      "Safety interlocks integrated with press PLC",
      "Die cart and roller-ball transfer table options",
      "Clamp-position sensing with HMI status display",
    ],
    industries: [
      "Automotive stamping plants",
      "Sheet metal fabrication",
      "Appliance manufacturing",
      "Tier-1 & Tier-2 component suppliers",
      "General press-shop operations",
    ],
    variants: [
      {
        slug: "hydraulic-die-clamp",
        name: "Hydraulic Die Clamp",
        tagline: "Replace T-slot bolting with one-touch hydraulic clamps.",
        description:
          "The clamp requires dedicated U-shaped slots integrated directly into the die shoe, while the bottom leg is specifically machined to slide securely into the bolster’s standard T-slots",
        highlights: [
          "Simultaneous multi-clamp actuation from one station",
          "Retrofits onto existing press bolster T-slots",
          "Clamp-position sensors with HMI confirmation",
          "Interlocked with press control to prevent unclamped runs",
        ],
        applications: [
          "Stamping press die changeover",
          "Multi-die production presses",
          "High-mix, low-volume press shops",
        ],
        specs: [
          
          { label: "Clamping force", value: "2 TON – 30 TON per clamp" },
          { label: "Stroke Range", value: "4 - 8 mm" },
          { label: "Clamps per system", value: "4 – 12 (per bolster size)" },
          { label: "Changeover time", value: "Reduced to 2 – 3 minutes" },
          { label: "Working Pressure", value: "250 BAR (3600 PSI)" },
          { label: "Actuation", value: "Hydraulic, single control station" },
          { label: "Position sensing", value: "Pressure sensors + HMI status" },
          { label: "Safety", value: "Press-PLC interlock, clamp-confirm logic" },
        ],
      },
      {
        slug: "10-Ton-die-clamp",
        name: "10 Ton Hydraulic Die Clamp",
        tagline: "Replace T-slot bolting with one-touch hydraulic clamps.",
        description:
          "Hydraulic clamps bolted to the existing bolster replace manual T-slot bolting entirely — the operator triggers all clamps simultaneously from a single control station instead of walking the press bed with a wrench.",
        highlights: [
          "Simultaneous multi-clamp actuation from one station",
          "Retrofits onto existing press bolster T-slots",
          "Clamp-position sensors with HMI confirmation",
          "Interlocked with press control to prevent unclamped runs",
        ],
        applications: [
          "Stamping press die changeover",
          "Multi-die production presses",
          "High-mix, low-volume press shops",
        ],
        specs: [
          { label: "Clamping force", value: "1 TON – 25 TON per clamp" },
          { label: "Clamps per system", value: "4 – 12 (per bolster size)" },
          { label: "Changeover time", value: "Reduced to 2 – 3 minutes" },
          { label: "Working Pressure", value: "250 BAR (3600 PSI)" },
          { label: "Actuation", value: "Hydraulic, single control station" },
          { label: "Position sensing", value: "Pressure sensors + HMI status" },
          { label: "Safety", value: "Press-PLC interlock, clamp-confirm logic" },
        ],
      },
      {
        slug: "die-lifter",
        name: "Die Lifter",
        tagline: "Replace T-slot bolting with one-touch hydraulic clamps.",
        description:
          "Hydraulic clamps bolted to the existing bolster replace manual T-slot bolting entirely — the operator triggers all clamps simultaneously from a single control station instead of walking the press bed with a wrench.",
        highlights: [
          "Simultaneous multi-clamp actuation from one station",
          "Retrofits onto existing press bolster T-slots",
          "Clamp-position sensors with HMI confirmation",
          "Interlocked with press control to prevent unclamped runs",
        ],
        applications: [
          "Stamping press die changeover",
          "Multi-die production presses",
          "High-mix, low-volume press shops",
        ],
        specs: [
          { label: "Clamping force", value: "1 TON – 25 TON per clamp" },
          { label: "Clamps per system", value: "4 – 12 (per bolster size)" },
          { label: "Changeover time", value: "Reduced to 2 – 3 minutes" },
          { label: "Working Pressure", value: "250 BAR (3600 PSI)" },
          { label: "Actuation", value: "Hydraulic, single control station" },
          { label: "Position sensing", value: "Pressure sensors + HMI status" },
          { label: "Safety", value: "Press-PLC interlock, clamp-confirm logic" },
        ],
      },
      {
        slug: "roller-ball-transfer-table",
        name: "Roller Ball Die Transfer Table",
        tagline: "Move heavy dies by hand, not by crane.",
        description:
          "A field of load-rated roller balls set into the bolster surface lets one operator slide a multi-tonne die in and out of the press by hand — no crane, no forklift, no waiting for material handling.",
        highlights: [
          "One-person die movement without crane assistance",
          "Load-rated ball transfer units set into bolster face",
          "Available as fixed table or extendable/retractable",
          "Compatible with existing die carts",
        ],
        applications: [
          "Heavy die transfer in/out of press",
          "Press lines with frequent die rotation",
          "Retrofit onto existing bolster plates",
        ],
        specs: [
          { label: "Table load capacity", value: "Up to 20T uniformly distributed" },
          { label: "Ball unit spacing", value: "Engineered to die footprint" },
          { label: "Table type", value: "Fixed or extendable/retractable" },
          { label: "Changeover time", value: "Reduced to 10 – 15 minutes" },
          { label: "Surface finish", value: "Hardened, wear-resistant ball units" },
        ],
      },
      {
        slug: "toggle-type-mould-clamp",
        name: "Toggle Type Mould Clamp",
        tagline: "Reliable clamping for demanding applications.",
        description:
          "A toggle-type mould clamp designed for reliable and consistent clamping performance in demanding applications.",
        highlights: [
          "One-person die movement without crane assistance",
          "Load-rated ball transfer units set into bolster face",
          "Available as fixed table or extendable/retractable",
          "Compatible with existing die carts",
        ],
        applications: [
          "Heavy die transfer in/out of press",
          "Press lines with frequent die rotation",
          "Retrofit onto existing bolster plates",
        ],
        specs: [
          { label: "Table load capacity", value: "Up to 20T uniformly distributed" },
          { label: "Ball unit spacing", value: "Engineered to die footprint" },
          { label: "Table type", value: "Fixed or extendable/retractable" },
          { label: "Changeover time", value: "Reduced to 10 – 15 minutes" },
          { label: "Surface finish", value: "Hardened, wear-resistant ball units" },
        ],
      },
      {
        slug: "die-clamp-hot-forming",
        name: "Die Clamp for Hot Forming",
        tagline: "Secure clamping for hot forming applications.",
        description:
          "A specialised Die clamp designed for secure clamping in hot forming applications, ensuring safety and reliability.",
        highlights: [ 
          "One-person die movement without crane assistance",
          "Load-rated ball transfer units set into bolster face",
          "Available as fixed table or extendable/retractable",
          "Compatible with existing die carts",
        ],
        applications: [
          "Heavy die transfer in/out of press",
          "Press lines with frequent die rotation",
          "Retrofit onto existing bolster plates",
        ],
        specs: [
          { label: "Table load capacity", value: "Up to 20T uniformly distributed" },
          { label: "Ball unit spacing", value: "Engineered to die footprint" },
          { label: "Table type", value: "Fixed or extendable/retractable" },
          { label: "Changeover time", value: "Reduced to 10 – 15 minutes" },
          { label: "Surface finish", value: "Hardened, wear-resistant ball units" },
        ],
      },
      
      {
        slug: "die-clamp-for-heavy-forging-presses",
        name: "Die clamp for Heavy Forging Presses",
        tagline: "A low-cost first step up from raw T-slot bolting.",
        description:
          "Pre-engineered, quick-swing manual clamps and locating stops standardise a changeover procedure that used to depend on the fitter's experience, without the capital cost of a hydraulic system.",
        highlights: [
          "Swing clamps replace loose T-bolts and washers",
          "Standardised locating stops for repeatable die position",
          "Low capital cost entry point into QDC discipline",
          "Straightforward retrofit on any existing bolster",
        ],
        applications: [
          "Small and mid-size press shops",
          "Low-to-medium die-change frequency operations",
          "Budget-constrained changeover improvement projects",
        ],
        specs: [
          { label: "Clamping force", value: "25T – 100T per clamp" },
          { label: "Actuation", value: "Single Acting/Double Acting" },
          { label: "Changeover time", value: "Reduced to 2 – 3 seconds" },
          { label: "Locating method", value: "Fixed locating stops / keys" },
          { label: "Retrofit compatibility", value: "Standard T-slot bolster patterns" },
        ],
      },
      {
        slug: "automated-cart-type-qdc",
        name: "Automated Cart-Type QDC",
        tagline: "Fully automated die exchange for high-mix production lines.",
        description:
          "A motorised die cart docks at the press, hydraulic clamps engage automatically, and the PLC sequences the entire exchange — the highest level of changeover automation for lines that switch dies multiple times per shift.",
        highlights: [
          "Motorised cart with automatic press docking",
          "Fully sequenced PLC-controlled exchange cycle",
          "Barcode/RFID die identification and recipe recall",
          "Designed for multiple changeovers per shift",
        ],
        applications: [
          "High-mix automotive stamping lines",
          "Multi-shift production with frequent die changes",
          "Lean manufacturing changeover programs (SMED)",
        ],
        specs: [
          { label: "Clamping force", value: "10T – 100T per clamp" },
          { label: "Cart load capacity", value: "Up to 30T" },
          { label: "Changeover time", value: "Reduced to under 5 minutes" },
          { label: "Control system", value: "PLC with die-recipe recall" },
          { label: "Identification", value: "Barcode / RFID die tagging" },
          { label: "Safety", value: "Full press-PLC interlock, light curtains" },
        ],
      },
    ],
  },
  {
    slug: "manifold-blocks",
    name: "Manifold Blocks",
    shortName: "Manifolds",
    tagline: "Compact hydraulic control in a single machined block.",
    description:
      "Custom, cartridge-valve and CETOP sub-plate manifold blocks that replace the pipework between valves with drilled galleries, for smaller, cleaner and leak-free hydraulic circuits.",
    overview: [
      "A manifold block routes oil between valves through galleries drilled inside one solid block, instead of through pipes and fittings run between separate components. The result is a hydraulic circuit that is smaller, easier to service and has far fewer joints that can leak.",
      "We design each block from your circuit diagram and valve list, machine it, deburr and clean every gallery, and pressure-test the finished block before it ships, either bare or fully assembled with valves.",
    ],
    capabilities: [
      "Custom blocks designed from your circuit diagram",
      "Aluminium, steel and ductile iron blocks",
      "Working pressures up to 350 bar",
      "Cartridge cavities and CETOP / ISO 4401 mounting faces",
      "BSP, metric and SAE port threads",
      "Supplied bare or assembled with valves, pressure tested",
    ],
    industries: [
      "Machine tools",
      "Steel & metal forming",
      "Material handling",
      "Construction & mobile equipment",
      "Plastics & rubber processing",
      "Special purpose machinery",
    ],
    variants: [
      {
        slug: "hydraulic-mainifold-block",
        name: "Hydraulic Manifold Block",
        tagline: "Centralised hydraulic power for efficient operation.",
        description:
          "A hydraulic manifold block that integrates all necessary components for controlling hydraulic systems, ensuring reliable and efficient operation.",
        highlights: [
          "Centralised hydraulic power for efficient operation",
          "Compact design for easy integration",
          "Reliable and durable construction",
          "Easy maintenance and serviceability",
        ],
        applications: [
          "Heavy die transfer in/out of press",
          "Press lines with frequent die rotation",
          "Retrofit onto existing bolster plates",
        ],
        specs: [
          { label: "Table load capacity", value: "Up to 20T uniformly distributed" },
          { label: "Ball unit spacing", value: "Engineered to die footprint" },
          { label: "Table type", value: "Fixed or extendable/retractable" },
          { label: "Changeover time", value: "Reduced to 10 – 15 minutes" },
          { label: "Surface finish", value: "Hardened, wear-resistant ball units" },
        ],
      },
      {
        slug: "cartridge-valve-manifolds",
        name: "Cartridge Valve Manifolds",
        tagline: "Compact control blocks built around screw-in cartridge valves.",
        description:
          "Blocks machined with standard cartridge cavities, so relief, check, flow control and directional valves screw straight in and a complete control circuit fits in a fraction of the space.",
        highlights: [
          "Standard 2-, 3- and 4-way cartridge cavities",
          "Very compact for the number of functions",
          "Each valve replaceable without removing the block",
          "Solenoid, manual and pilot-operated cartridges",
        ],
        applications: [
          "Compact and mini power packs",
          "Clamping and fixture circuits",
          "Mobile hydraulics",
        ],
        specs: [
          { label: "Cavity types", value: "Standard 2-, 3- and 4-way screw-in cavities" },
          { label: "Valve functions", value: "Relief, check, flow control, directional, pressure reducing" },
          { label: "Working pressure", value: "Up to 350 bar" },
          { label: "Block material", value: "Aluminium or steel" },
          { label: "Port threads", value: "BSP, metric or SAE / UNF" },
          { label: "Testing", value: "Pressure and leak tested before dispatch" },
        ],
      },
      {
        slug: "cetop-subplate-bar-manifolds",
        name: "CETOP Sub-plate & Bar Manifolds",
        tagline: "Standard valve mounting faces for quick servicing.",
        description:
          "Single-station sub-plates and multi-station bar manifolds with ISO 4401 / CETOP mounting faces, so directional and modular stack valves bolt on and can be swapped without disturbing the pipework.",
        highlights: [
          "ISO 4401 / CETOP 03, 05 and 07 mounting faces",
          "Single-station sub-plates to multi-station bars",
          "Common pressure and tank galleries across stations",
          "Valves replaced without breaking pipe connections",
        ],
        applications: [
          "Power pack control stacks",
          "Machine tools and presses",
          "Multi-actuator industrial circuits",
        ],
        specs: [
          { label: "Mounting pattern", value: "CETOP 03 (NG6), 05 (NG10), 07 (NG16)" },
          { label: "Stations", value: "Single sub-plate or multi-station bar" },
          { label: "Working pressure", value: "Up to 315 bar" },
          { label: "Block material", value: "Steel or aluminium" },
          { label: "Port threads", value: "BSP or SAE / UNF" },
          { label: "Testing", value: "Pressure and leak tested before dispatch" },
        ],
      },
    ],
  },
];

export function getCategory(slug: string) {
  return productCategories.find((c) => c.slug === slug);
}

export function getVariant(categorySlug: string, variantSlug: string) {
  const category = getCategory(categorySlug);
  if (!category) return undefined;
  const variant = category.variants.find((v) => v.slug === variantSlug);
  if (!variant) return undefined;
  return { category, variant };
}

export function getAllVariantParams() {
  return productCategories.flatMap((category) =>
    category.variants.map((variant) => ({
      category: category.slug,
      slug: variant.slug,
    })),
  );
}
