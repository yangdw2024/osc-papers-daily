import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  isRelevantOscPaper,
  autoTag,
  extractOscMetrics,
  reconstructOpenAlexAbstract,
  stripJatsXml,
  deduplicatePapers,
  buildRssFeed,
} from "../scripts/fetch-daily.mjs";

test("CITATION.cff v2.0.0, .gitignore, workflow and cron auth security contract", () => {
  const cff = fs.readFileSync("CITATION.cff", "utf-8");
  assert.ok(cff.includes('version: "2.0.0"'));
  assert.ok(cff.includes("0009-0006-6247-4924"));
  const gi = fs.readFileSync(".gitignore", "utf-8");
  assert.ok(gi.includes("node_modules/") && gi.includes(".env"));
  const route = fs.readFileSync("app/api/fetch-papers/route.ts", "utf-8");
  assert.ok(route.includes("timingSafeEqual") && route.includes("status: 401"));
  const wf = fs.readFileSync(".github/workflows/daily-fetch.yml", "utf-8");
  assert.ok(wf.includes("cron:") && wf.includes("scripts/fetch-daily.mjs"));
});

test("OSC relevance filter rejects non-photovoltaic noise and accepts OSC papers", () => {
  assert.equal(
    isRelevantOscPaper(
      "Ternary organic solar cells based on PM6:L8-BO reach 19.6% efficiency",
      "Bulk heterojunction morphology control suppresses non-radiative recombination."
    ),
    true
  );
  assert.equal(
    isRelevantOscPaper(
      "High-frequency crystal oscillator design for wireless sensors",
      "An OSC circuit with low phase noise."
    ),
    false
  );
});

test("OSC metric extraction and domain auto-tagging", () => {
  const title = "Green-solvent ternary organic solar cells using PM6:BTP-eC9";
  const abstract =
    "Molecular dynamics reveals fibril morphology in o-xylene, achieving a PCE of 19.45%, Voc of 0.885 V, Jsc of 27.1 mA/cm2, and FF of 81.2%.";
  const metrics = extractOscMetrics(title, abstract);
  assert.equal(metrics.pce, "19.45%");
  assert.equal(metrics.voc, "0.885 V");
  assert.equal(metrics.jsc, "27.1 mA/cm²");
  assert.equal(metrics.ff, "81.2%");
  assert.ok(metrics.materials.includes("PM6") && metrics.materials.includes("BTP-eC9"));

  const tags = autoTag(title, abstract);
  assert.ok(tags.includes("三元体系"));
  assert.ok(tags.includes("绿色溶剂"));
  assert.ok(tags.includes("分子动力学与形貌"));
});

test("OpenAlex abstract reconstruction, JATS stripping, deduplication and RSS feed", () => {
  const abs = reconstructOpenAlexAbstract({ Organic: [0], solar: [1], cells: [2], reach: [3], "20%": [4] });
  assert.equal(abs, "Organic solar cells reach 20%");
  assert.equal(stripJatsXml("<jats:p>High &amp; stable <jats:italic>OPV</jats:italic></jats:p>"), "High & stable OPV");

  const deduped = deduplicatePapers([
    {
      id: "1",
      title: "PM6:Y6 Organic Solar Cells",
      authors: ["A"],
      abstract: "No abstract indexed yet — click through to view the full article.",
      publishedDate: "2026-12-08T00:00:00Z",
      source: "Crossref",
      doi: "10.1000/test.1",
      url: "https://doi.org/10.1000/test.1",
      tags: ["非富勒烯受体"],
      fetchedAt: "2026-12-09T00:00:00Z",
    },
    {
      id: "2",
      title: "PM6:Y6 Organic Solar Cells",
      authors: ["A"],
      abstract: "Detailed study of PM6:Y6 bulk heterojunction organic solar cells achieving PCE of 18.5%.",
      publishedDate: "2026-12-08T00:00:00Z",
      source: "OpenAlex",
      journal: "Advanced Materials",
      doi: "10.1000/test.1",
      url: "https://doi.org/10.1000/test.1",
      tags: ["体相异质结"],
      fetchedAt: "2026-12-09T00:00:00Z",
    },
  ]);
  assert.equal(deduped.length, 1);
  assert.equal(deduped[0].journal, "Advanced Materials");
  assert.ok(deduped[0].tags.includes("非富勒烯受体") && deduped[0].tags.includes("体相异质结"));

  const rss = buildRssFeed(deduped, "2026-12-09T00:00:00Z");
  assert.ok(rss.includes("<rss version=\"2.0\">") && rss.includes("PM6:Y6 Organic Solar Cells"));
});

test("Real dataset data/papers.json and RSS public/feed.xml exist when generated", () => {
  if (fs.existsSync("data/papers.json")) {
    const parsed = JSON.parse(fs.readFileSync("data/papers.json", "utf-8"));
    assert.ok(Array.isArray(parsed.papers) && parsed.papers.length > 0);
    assert.ok(fs.existsSync("public/feed.xml"));
  }
});

test("Public OPV showcase data/osc_showcase.json passes schema and privacy isolation gates", () => {
  const raw = fs.readFileSync("data/osc_showcase.json", "utf-8");
  const data = JSON.parse(raw);
  assert.equal(data.schema, "osc.public_showcase.v1");
  assert.ok(Array.isArray(data.molecules) && data.molecules.length >= 50);
  assert.ok(Array.isArray(data.top_devices) && data.top_devices.length >= 50);
  assert.equal(/[A-Za-z]:\\Users\\|[A-Za-z]:\\YDW\\|Object_1|FClClF|ClFFCl|HDO-4Cl|PLY_ternary/i.test(raw), false);
  assert.ok(fs.existsSync("docs/molecules.html"));
  const docsRaw = fs.readFileSync("docs/osc_showcase.json", "utf-8");
  assert.equal(docsRaw, raw);
});
