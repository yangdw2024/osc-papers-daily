import type { OscMetrics } from "@/types/paper";

export const KEYWORDS = [
  "organic solar cell",
  "organic photovoltaics",
  "non-fullerene acceptor",
  "bulk heterojunction",
  "polymer solar cell",
  "all-polymer solar cell",
  "organic photodetector",
];

const POSITIVE_OSC_PATTERNS: RegExp[] = [
  /\borganic\s+solar\s+cells?\b/i,
  /\borganic\s+photovoltaics?\b/i,
  /\bpolymer\s+solar\s+cells?\b/i,
  /\ball-polymer\s+solar\s+cells?\b/i,
  /\bnon-?fullerene\s+acceptors?\b/i,
  /\bbulk\s+heterojunction\b/i,
  /\borganic\s+photodetectors?\b/i,
  /\b(opv|osc)\b.*\b(pce|power conversion efficiency|photovoltaic|solar cell|acceptor|donor|pm6|y6|l8-bo|btp-ec9|bhj)\b/i,
  /\b(pm6|d18|ptq10|pbdb-t)\s*[:\/]\s*(y6|l8-bo|btp-ec9|it-4f|y7|bta|n3)\b/i,
];

const NEGATIVE_NOISE_PATTERNS: RegExp[] = [
  /\boptical\s+coherence\s+tomography\b/i,
  /\boscillator\b/i,
  /\bopen\s+source\s+community\b/i,
  /\bocean\s+surface\s+current\b/i,
];

export function isRelevantOscPaper(title: string, abstract: string): boolean {
  const combined = `${title || ""} ${abstract || ""}`;
  if (NEGATIVE_NOISE_PATTERNS.some((re) => re.test(combined)) && !/\bsolar\s+cell|photovoltaic/i.test(combined)) {
    return false;
  }
  return POSITIVE_OSC_PATTERNS.some((re) => re.test(combined));
}

export const TAG_RULES: Record<string, string[]> = {
  "非富勒烯受体": [
    "non-fullerene acceptor",
    "nonfullerene acceptor",
    "nfa",
    "y6",
    "l8-bo",
    "btp-ec9",
    "btp-4f",
    "it-4f",
    "itic",
    "idic",
  ],
  "三元体系": [
    "ternary",
    "third component",
    "guest acceptor",
    "guest donor",
    "alloy-like",
  ],
  "体相异质结": [
    "bulk heterojunction",
    "bhj",
    "layer-by-layer",
    "lbl",
    "pseudo-planar",
    "active layer",
  ],
  "分子动力学与形貌": [
    "molecular dynamics",
    "morphology",
    "phase separation",
    "fibril",
    "crystallinity",
    "molecular packing",
    "giwaxs",
    "aggregation",
  ],
  "绿色溶剂": [
    "green solvent",
    "non-halogenated",
    "halogen-free",
    "o-xylene",
    "toluene",
    "eco-friendly solvent",
    "blade-coated",
  ],
  "聚合物太阳能电池": [
    "polymer solar cell",
    "all-polymer",
    "polymer photovoltaic",
    "conjugated polymer",
    "donor polymer",
  ],
  "界面工程": [
    "interlayer",
    "interface",
    "self-assembled monolayer",
    "sam",
    "hole transport layer",
    "electron transport layer",
    "pedot:pss",
    "2pacz",
  ],
  "电荷传输与复合": [
    "charge transport",
    "charge transfer",
    "exciton",
    "recombination",
    "energy loss",
    "voltage loss",
    "mobility",
  ],
  "稳定性": [
    "stability",
    "degradation",
    "lifetime",
    "photostability",
    "thermal stability",
    "encapsulation",
  ],
  "大面积制备": [
    "large area",
    "large-area",
    "roll-to-roll",
    "slot-die",
    "blade coating",
    "module",
    "scalable",
  ],
  "钙钛矿-有机叠层": [
    "tandem",
    "perovskite-organic",
    "multi-junction",
    "hybrid tandem",
  ],
  "有机光探测器": [
    "organic photodetector",
    "opd",
    "photodetector",
    "near-infrared",
  ],
};

export function autoTag(title: string, abstract: string): string[] {
  const text = `${title || ""} ${abstract || ""}`.toLowerCase();
  const tags: string[] = [];

  for (const [tag, keywords] of Object.entries(TAG_RULES)) {
    for (const keyword of keywords) {
      if (text.includes(keyword.toLowerCase())) {
        if (!tags.includes(tag)) {
          tags.push(tag);
        }
        break;
      }
    }
  }

  if (tags.length === 0) {
    tags.push("有机光伏综合");
  }

  return tags;
}

const KNOWN_MATERIALS = [
  "PM6",
  "D18",
  "D18-Cl",
  "PTQ10",
  "PBDB-T",
  "PBQx-TF",
  "PM7",
  "Y6",
  "Y7",
  "L8-BO",
  "BTP-eC9",
  "BTP-4F",
  "IT-4F",
  "ITIC",
  "PCBM",
  "PC71BM",
  "PEDOT:PSS",
  "2PACz",
];

export function extractOscMetrics(title: string, abstract: string): OscMetrics | undefined {
  const text = `${title || ""} ${abstract || ""}`;
  const metrics: OscMetrics = {};

  const pceMatch = text.match(/(?:power\s+conversion\s+efficienc(?:y|ies)|PCE)\s*(?:of|up\s+to|reaching|reaches|exceeding|over|around|~|≈|=|:)?\s*(\d{1,2}(?:\.\d{1,2})?)\s*%/i);
  if (pceMatch) {
    const val = parseFloat(pceMatch[1]);
    if (val > 1 && val < 35) metrics.pce = `${pceMatch[1]}%`;
  }

  const vocMatch = text.match(/\bV(?:_?oc|OC)\s*(?:of|=|:|~|≈)?\s*(0\.\d{2,3}|1\.\d{2,3})\s*V\b/);
  if (vocMatch) metrics.voc = `${vocMatch[1]} V`;

  const jscMatch = text.match(/\bJ(?:_?sc|SC)\s*(?:of|=|:|~|≈)?\s*(\d{1,2}(?:\.\d{1,2})?)\s*mA\s*(?:cm|\/cm)/i);
  if (jscMatch) metrics.jsc = `${jscMatch[1]} mA/cm²`;

  const ffMatch = text.match(/\b(?:fill\s+factor|FF)\s*(?:of|=|:|~|≈)?\s*(\d{2}(?:\.\d{1,2})?)\s*%/i);
  if (ffMatch) metrics.ff = `${ffMatch[1]}%`;

  const materials = KNOWN_MATERIALS.filter((mat) => {
    const escaped = mat.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`, "i").test(text);
  });
  if (materials.length > 0) metrics.materials = materials.slice(0, 6);

  return Object.keys(metrics).length > 0 ? metrics : undefined;
}
