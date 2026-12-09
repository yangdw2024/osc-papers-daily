#!/usr/bin/env node
/**
 * OSC Papers Daily v2.0.0 - Zero-Ops Multi-Source Academic Fetcher
 * Fetches recent Organic Solar Cell (OSC/OPV) papers from OpenAlex, Crossref, and arXiv,
 * deduplicates into data/papers.json, writes a daily Markdown digest (data/daily/YYYY-MM-DD.md),
 * builds an RSS 2.0 feed (public/feed.xml), and updates README.md's live table.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const USER_AGENT =
  "OSC-Papers-Daily/2.0 (https://github.com/yangdw2024/osc-papers-daily; mailto:osc-papers-daily@users.noreply.github.com)";

const POSITIVE_OSC_PATTERNS = [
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

const NEGATIVE_NOISE_PATTERNS = [
  /\boptical\s+coherence\s+tomography\b/i,
  /\boscillator\b/i,
  /\bopen\s+source\s+community\b/i,
  /\bocean\s+surface\s+current\b/i,
];

const TAG_RULES = {
  "非富勒烯受体": ["non-fullerene acceptor", "nonfullerene acceptor", "nfa", "y6", "l8-bo", "btp-ec9", "btp-4f", "it-4f", "itic", "idic"],
  "三元体系": ["ternary", "third component", "guest acceptor", "guest donor", "alloy-like"],
  "体相异质结": ["bulk heterojunction", "bhj", "layer-by-layer", "lbl", "pseudo-planar", "active layer"],
  "分子动力学与形貌": ["molecular dynamics", "morphology", "phase separation", "fibril", "crystallinity", "molecular packing", "giwaxs", "aggregation"],
  "绿色溶剂": ["green solvent", "non-halogenated", "halogen-free", "o-xylene", "toluene", "eco-friendly solvent", "blade-coated"],
  "聚合物太阳能电池": ["polymer solar cell", "all-polymer", "polymer photovoltaic", "conjugated polymer", "donor polymer"],
  "界面工程": ["interlayer", "interface", "self-assembled monolayer", "sam", "hole transport layer", "electron transport layer", "pedot:pss", "2pacz"],
  "电荷传输与复合": ["charge transport", "charge transfer", "exciton", "recombination", "energy loss", "voltage loss", "mobility"],
  "稳定性": ["stability", "degradation", "lifetime", "photostability", "thermal stability", "encapsulation"],
  "大面积制备": ["large area", "large-area", "roll-to-roll", "slot-die", "blade coating", "module", "scalable"],
  "钙钛矿-有机叠层": ["tandem", "perovskite-organic", "multi-junction", "hybrid tandem"],
  "有机光探测器": ["organic photodetector", "opd", "photodetector", "near-infrared"],
};

const KNOWN_MATERIALS = [
  "PM6", "D18", "D18-Cl", "PTQ10", "PBDB-T", "PBQx-TF", "PM7",
  "Y6", "Y7", "L8-BO", "BTP-eC9", "BTP-4F", "IT-4F", "ITIC",
  "PCBM", "PC71BM", "PEDOT:PSS", "2PACz",
];

export function isRelevantOscPaper(title, abstract) {
  const combined = `${title || ""} ${abstract || ""}`;
  if (NEGATIVE_NOISE_PATTERNS.some((re) => re.test(combined)) && !/\bsolar\s+cell|photovoltaic/i.test(combined)) {
    return false;
  }
  return POSITIVE_OSC_PATTERNS.some((re) => re.test(combined));
}

export function autoTag(title, abstract) {
  const text = `${title || ""} ${abstract || ""}`.toLowerCase();
  const tags = [];
  for (const [tag, keywords] of Object.entries(TAG_RULES)) {
    if (keywords.some((k) => text.includes(k))) tags.push(tag);
  }
  return tags.length > 0 ? tags : ["有机光伏综合"];
}

export function extractOscMetrics(title, abstract) {
  const text = `${title || ""} ${abstract || ""}`;
  const metrics = {};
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

export function reconstructOpenAlexAbstract(invertedIndex) {
  if (!invertedIndex || typeof invertedIndex !== "object") return "";
  const words = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) words[pos] = word;
  }
  return words.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

export function stripJatsXml(input) {
  if (!input) return "";
  return input
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeDoi(doi) {
  if (!doi) return undefined;
  const cleaned = doi.trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "").trim();
  return cleaned || undefined;
}

function generateId(title, authors) {
  const key = `${title.toLowerCase().trim()}|${(authors[0] || "").toLowerCase().trim()}`;
  return crypto.createHash("sha256").update(key).digest("hex").slice(0, 16);
}

async function fetchJsonWithTimeout(url, timeoutMs = 20000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchOpenAlex(daysBack) {
  const since = new Date(Date.now() - daysBack * 86400 * 1000).toISOString().split("T")[0];
  const queries = ["organic solar cell", "non-fullerene acceptor organic photovoltaic"];
  const papers = [];

  for (const q of queries) {
    const params = new URLSearchParams({
      search: q,
      filter: `from_publication_date:${since},type:article`,
      sort: "publication_date:desc",
      "per-page": "40",
      select: "id,doi,title,publication_date,authorships,primary_location,abstract_inverted_index,cited_by_count",
    });
    try {
      const data = await fetchJsonWithTimeout(`https://api.openalex.org/works?${params.toString()}`);
      for (const item of data.results || []) {
        const title = (item.title || "").replace(/\s+/g, " ").trim();
        if (!title) continue;
        const abstract = reconstructOpenAlexAbstract(item.abstract_inverted_index);
        if (!isRelevantOscPaper(title, abstract)) continue;
        const doi = normalizeDoi(item.doi);
        const authors = (item.authorships || []).map((a) => a.author?.display_name).filter(Boolean);
        const journal = item.primary_location?.source?.display_name || undefined;
        papers.push({
          id: generateId(title, authors.length ? authors : ["Unknown"]),
          title,
          authors: authors.length ? authors : ["Unknown"],
          abstract: abstract || "No abstract indexed yet — click through to view the full article.",
          publishedDate: item.publication_date ? `${item.publication_date}T00:00:00Z` : new Date().toISOString(),
          source: "OpenAlex",
          journal,
          url: doi ? `https://doi.org/${doi}` : item.id || "",
          doi,
          citations: typeof item.cited_by_count === "number" ? item.cited_by_count : undefined,
          metrics: extractOscMetrics(title, abstract),
          tags: autoTag(title, abstract),
          fetchedAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      console.error(`[OpenAlex] query="${q}" failed:`, err.message);
    }
  }
  return papers;
}

async function fetchCrossref(daysBack) {
  const since = new Date(Date.now() - daysBack * 86400 * 1000).toISOString().split("T")[0];
  const params = new URLSearchParams({
    "query.title": "organic solar cell",
    filter: `from-deposit-date:${since},type:journal-article`,
    sort: "deposited",
    order: "desc",
    rows: "40",
  });
  const papers = [];
  try {
    const data = await fetchJsonWithTimeout(`https://api.crossref.org/works?${params.toString()}`);
    for (const item of data.message?.items || []) {
      const title = (Array.isArray(item.title) ? item.title[0] : item.title || "").replace(/\s+/g, " ").trim();
      if (!title) continue;
      const abstract = stripJatsXml(item.abstract);
      if (!isRelevantOscPaper(title, abstract)) continue;
      const doi = normalizeDoi(item.DOI);
      const authors = (item.author || [])
        .map((a) => [a.given, a.family].filter(Boolean).join(" ").trim())
        .filter(Boolean);
      const journal = Array.isArray(item["container-title"]) ? item["container-title"][0] : undefined;
      const parts =
        item.published?.["date-parts"]?.[0] ||
        item["published-online"]?.["date-parts"]?.[0] ||
        item.created?.["date-parts"]?.[0];
      const publishedDate =
        Array.isArray(parts) && parts.length >= 1
          ? `${parts[0]}-${String(parts[1] || 1).padStart(2, "0")}-${String(parts[2] || 1).padStart(2, "0")}T00:00:00Z`
          : new Date().toISOString();
      papers.push({
        id: generateId(title, authors.length ? authors : ["Unknown"]),
        title,
        authors: authors.length ? authors : ["Unknown"],
        abstract: abstract || "No abstract indexed yet — click through to view the full article.",
        publishedDate,
        source: "Crossref",
        journal,
        url: doi ? `https://doi.org/${doi}` : item.URL || "",
        doi,
        citations: typeof item["is-referenced-by-count"] === "number" ? item["is-referenced-by-count"] : undefined,
        metrics: extractOscMetrics(title, abstract),
        tags: autoTag(title, abstract),
        fetchedAt: new Date().toISOString(),
      });
    }
  } catch (err) {
    console.error("[Crossref] fetch failed:", err.message);
  }
  return papers;
}

async function fetchArxiv() {
  const query = encodeURIComponent(
    '(cat:cond-mat.mtrl-sci OR cat:physics.app-ph) AND ("organic solar cell" OR "organic photovoltaic" OR "bulk heterojunction" OR "non-fullerene acceptor" OR "polymer solar cell")'
  );
  const url = `https://export.arxiv.org/api/query?search_query=${query}&start=0&max_results=30&sortBy=submittedDate&sortOrder=descending`;
  const papers = [];
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: "application/atom+xml", "User-Agent": USER_AGENT },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const entryRe = /<entry>([\s\S]*?)<\/entry>/g;
    let m;
    while ((m = entryRe.exec(xml)) !== null) {
      const e = m[1];
      const getTag = (t) => {
        const tm = e.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`));
        return tm ? tm[1].replace(/\s+/g, " ").trim() : "";
      };
      const title = getTag("title");
      const abstract = getTag("summary");
      if (!title || !isRelevantOscPaper(title, abstract)) continue;
      const authors = [];
      const aRe = /<author>[\s\S]*?<name>([\s\S]*?)<\/name>[\s\S]*?<\/author>/g;
      let am;
      while ((am = aRe.exec(e)) !== null) authors.push(am[1].replace(/\s+/g, " ").trim());
      const arxivUrl = getTag("id");
      const arxivId = arxivUrl.split("/").pop() || arxivUrl;
      papers.push({
        id: generateId(title, authors.length ? authors : ["Unknown"]),
        title,
        authors: authors.length ? authors : ["Unknown"],
        abstract,
        publishedDate: getTag("published") || new Date().toISOString(),
        source: "arXiv",
        journal: "arXiv Preprint",
        url: arxivUrl,
        arxivId,
        metrics: extractOscMetrics(title, abstract),
        tags: autoTag(title, abstract),
        fetchedAt: new Date().toISOString(),
      });
    }
  } catch (err) {
    console.error("[arXiv] fetch failed:", err.message);
  } finally {
    clearTimeout(timer);
  }
  return papers;
}

export function deduplicatePapers(papers) {
  const byKey = new Map();
  const score = (p) => {
    let s = 0;
    if (p.doi) s += 4;
    if (p.journal && p.journal !== "arXiv Preprint") s += 3;
    if (p.abstract && !p.abstract.startsWith("No abstract indexed")) s += Math.min(3, Math.floor(p.abstract.length / 200));
    if (p.metrics) s += 2;
    return s;
  };

  for (const paper of papers) {
    const doiKey = paper.doi ? `doi:${paper.doi.toLowerCase()}` : null;
    const titleKey = `title:${paper.title.toLowerCase().replace(/[^a-z0-9]+/g, "")}`;
    const existing = (doiKey && byKey.get(doiKey)) || byKey.get(titleKey);
    if (!existing || score(paper) > score(existing)) {
      const merged = existing
        ? {
            ...existing,
            ...paper,
            abstract:
              paper.abstract && !paper.abstract.startsWith("No abstract indexed")
                ? paper.abstract
                : existing.abstract,
            journal: paper.journal || existing.journal,
            doi: paper.doi || existing.doi,
            arxivId: paper.arxivId || existing.arxivId,
            metrics: paper.metrics || existing.metrics,
            tags: Array.from(new Set([...(existing.tags || []), ...(paper.tags || [])])),
          }
        : paper;
      if (doiKey) byKey.set(doiKey, merged);
      byKey.set(titleKey, merged);
    }
  }

  return Array.from(new Set(byKey.values())).sort((a, b) =>
    (b.publishedDate || "").localeCompare(a.publishedDate || "")
  );
}

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatMetricsCompact(m) {
  if (!m) return "—";
  const parts = [];
  if (m.pce) parts.push(`PCE ${m.pce}`);
  if (m.voc) parts.push(`Voc ${m.voc}`);
  if (m.jsc) parts.push(`Jsc ${m.jsc}`);
  if (m.ff) parts.push(`FF ${m.ff}`);
  if (m.materials && m.materials.length) parts.push(m.materials.slice(0, 3).join("/"));
  return parts.length ? parts.join(" · ") : "—";
}

export function buildRssFeed(papers, generatedAt) {
  const items = papers
    .slice(0, 50)
    .map((p) => {
      const link = p.doi ? `https://doi.org/${p.doi}` : p.url;
      const metricStr = formatMetricsCompact(p.metrics);
      const desc = `[${p.journal || p.source}] ${metricStr !== "—" ? `(${metricStr}) ` : ""}${p.abstract || ""}`;
      return [
        "    <item>",
        `      <title>${escapeXml(p.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="false">${escapeXml(p.doi || p.arxivId || p.id)}</guid>`,
        `      <pubDate>${new Date(p.publishedDate || generatedAt).toUTCString()}</pubDate>`,
        `      <description>${escapeXml(desc)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    "  <channel>",
    "    <title>OSC Papers Daily — 有机太阳能电池每日文献日报</title>",
    "    <link>https://github.com/yangdw2024/osc-papers-daily</link>",
    "    <description>Automated daily literature digest for organic solar cells (OSCs) from OpenAlex, Crossref, and arXiv.</description>",
    `    <lastBuildDate>${new Date(generatedAt).toUTCString()}</lastBuildDate>`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

function buildDailyMarkdown(today, papers, sourceCounts) {
  const top = papers.slice(0, 30);
  const lines = [
    `# OSC Papers Daily — ${today}`,
    "",
    `> 自动更新于 \`${new Date().toISOString()}\` · 数据源：OpenAlex (${sourceCounts.OpenAlex}) / Crossref (${sourceCounts.Crossref}) / arXiv (${sourceCounts.arXiv}) · 累计去重入库：**${papers.length}** 篇`,
    "",
    "| 发布日期 | 标题 | 期刊 / 来源 | 提取指标 / 体系 | 标签 |",
    "| :--- | :--- | :--- | :--- | :--- |",
  ];
  for (const p of top) {
    const date = (p.publishedDate || "").slice(0, 10);
    const link = p.doi ? `https://doi.org/${p.doi}` : p.url;
    const safeTitle = p.title.replace(/\|/g, "\\|");
    const venue = (p.journal || p.source || "—").replace(/\|/g, "\\|");
    const metrics = formatMetricsCompact(p.metrics).replace(/\|/g, "\\|");
    const tags = (p.tags || []).slice(0, 3).join(", ");
    lines.push(`| ${date} | [${safeTitle}](${link}) | ${venue} | ${metrics} | ${tags} |`);
  }
  lines.push("");
  return lines.join("\n");
}

function updateReadmeTable(readmePath, papers, today) {
  if (!fs.existsSync(readmePath)) return;
  const content = fs.readFileSync(readmePath, "utf-8");
  const startMarker = "<!-- OSC-DAILY-START -->";
  const endMarker = "<!-- OSC-DAILY-END -->";
  if (!content.includes(startMarker) || !content.includes(endMarker)) return;

  const rows = [
    startMarker,
    `> 最近更新：**${today}**（累计收录 **${papers.length}** 篇真实 OSC/OPV 文献 · [订阅 RSS](./public/feed.xml) · [每日 Markdown 归档](./data/daily/${today}.md)）`,
    "",
    "| 发布日期 | 文献标题 | 期刊 / 来源 | 提取指标 / 体系 | 标签 |",
    "| :--- | :--- | :--- | :--- | :--- |",
  ];
  for (const p of papers.slice(0, 15)) {
    const date = (p.publishedDate || "").slice(0, 10);
    const link = p.doi ? `https://doi.org/${p.doi}` : p.url;
    const safeTitle = p.title.replace(/\|/g, "\\|");
    const venue = (p.journal || p.source || "—").replace(/\|/g, "\\|");
    const metrics = formatMetricsCompact(p.metrics).replace(/\|/g, "\\|");
    const tags = (p.tags || []).slice(0, 2).join(", ");
    rows.push(`| ${date} | [${safeTitle}](${link}) | ${venue} | ${metrics} | ${tags} |`);
  }
  rows.push(endMarker);

  const updated = content.replace(
    new RegExp(`${startMarker}[\\s\\S]*?${endMarker}`),
    rows.join("\n")
  );
  fs.writeFileSync(readmePath, updated, "utf-8");
}

async function main() {
  const daysArg = process.argv.find((a) => a.startsWith("--days="));
  const daysBack = daysArg ? Math.max(1, parseInt(daysArg.split("=")[1], 10) || 30) : 30;
  const root = process.cwd();
  const dataPath = path.join(root, "data", "papers.json");

  let existing = [];
  if (fs.existsSync(dataPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
      if (Array.isArray(parsed.papers)) existing = parsed.papers;
    } catch {
      existing = [];
    }
  }

  console.log(`[OSC-Daily] Fetching OpenAlex, Crossref (last ${daysBack}d), and arXiv...`);
  const [oa, cr, ax] = await Promise.all([
    fetchOpenAlex(daysBack),
    fetchCrossref(daysBack),
    fetchArxiv(),
  ]);

  const sourceCounts = { OpenAlex: oa.length, Crossref: cr.length, arXiv: ax.length };
  const merged = deduplicatePapers([...oa, ...cr, ...ax, ...existing]).slice(0, 1000);
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  fs.mkdirSync(path.join(root, "data", "daily"), { recursive: true });
  fs.mkdirSync(path.join(root, "public"), { recursive: true });

  fs.writeFileSync(
    dataPath,
    JSON.stringify({ lastFetch: now, total: merged.length, sources: sourceCounts, papers: merged }, null, 2) + "\n",
    "utf-8"
  );
  fs.writeFileSync(
    path.join(root, "data", "daily", `${today}.md`),
    buildDailyMarkdown(today, merged, sourceCounts),
    "utf-8"
  );
  fs.writeFileSync(path.join(root, "public", "feed.xml"), buildRssFeed(merged, now), "utf-8");
  updateReadmeTable(path.join(root, "README.md"), merged, today);

  console.log(
    `[OSC-Daily] Done! Fetched OpenAlex=${oa.length}, Crossref=${cr.length}, arXiv=${ax.length}; merged total=${merged.length}`
  );
}

const isCli = process.argv[1] && path.resolve(process.argv[1]).endsWith("fetch-daily.mjs");
if (isCli) {
  main().catch((err) => {
    console.error("[OSC-Daily] Fatal error:", err);
    process.exit(1);
  });
}
