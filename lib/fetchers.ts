import type { Paper } from "@/types/paper";
import { autoTag, extractOscMetrics, isRelevantOscPaper } from "./keywords";
import { generateId } from "./utils";

const USER_AGENT = "OSC-Papers-Daily/2.0 (https://github.com/yangdw2024/osc-papers-daily; mailto:osc-papers-daily@users.noreply.github.com)";

export function reconstructOpenAlexAbstract(invertedIndex?: Record<string, number[]> | null): string {
  if (!invertedIndex || typeof invertedIndex !== "object") return "";
  const words: string[] = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      words[pos] = word;
    }
  }
  return words.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

export function stripJatsXml(input?: string | null): string {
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

export function normalizeDoi(doi?: string | null): string | undefined {
  if (!doi) return undefined;
  const cleaned = doi.trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "").trim();
  return cleaned || undefined;
}

export async function fetchOpenAlexPapers(daysBack = 14): Promise<Paper[]> {
  const since = new Date(Date.now() - daysBack * 86400 * 1000).toISOString().split("T")[0];
  const queries = [
    "organic solar cell",
    "non-fullerene acceptor organic photovoltaic",
  ];
  const papers: Paper[] = [];

  for (const q of queries) {
    const params = new URLSearchParams({
      search: q,
      filter: `from_publication_date:${since},type:article`,
      sort: "publication_date:desc",
      "per-page": "35",
      select: "id,doi,title,publication_date,authorships,primary_location,abstract_inverted_index,cited_by_count",
    });
    try {
      const response = await fetch(`https://api.openalex.org/works?${params.toString()}`, {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      });
      if (!response.ok) continue;
      const data = await response.json();
      for (const item of data.results || []) {
        const title = (item.title || "").replace(/\s+/g, " ").trim();
        if (!title) continue;
        const abstract = reconstructOpenAlexAbstract(item.abstract_inverted_index);
        if (!isRelevantOscPaper(title, abstract)) continue;

        const doi = normalizeDoi(item.doi);
        const authors = (item.authorships || [])
          .map((a: { author?: { display_name?: string } }) => a.author?.display_name)
          .filter(Boolean) as string[];
        const journal = item.primary_location?.source?.display_name || undefined;
        const publishedDate = item.publication_date
          ? `${item.publication_date}T00:00:00Z`
          : new Date().toISOString();

        papers.push({
          id: generateId(title, authors.length ? authors : ["Unknown"]),
          title,
          authors: authors.length ? authors : ["Unknown"],
          abstract: abstract || "No abstract indexed yet — click through to view the full article.",
          publishedDate,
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
    } catch (error) {
      console.error("OpenAlex fetch error:", error);
    }
  }

  return papers;
}

export async function fetchCrossrefPapers(daysBack = 14): Promise<Paper[]> {
  const since = new Date(Date.now() - daysBack * 86400 * 1000).toISOString().split("T")[0];
  const params = new URLSearchParams({
    "query.title": "organic solar cell",
    filter: `from-deposit-date:${since},type:journal-article`,
    sort: "deposited",
    order: "desc",
    rows: "35",
  });

  const papers: Paper[] = [];
  try {
    const response = await fetch(`https://api.crossref.org/works?${params.toString()}`, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    });
    if (!response.ok) return papers;
    const data = await response.json();
    for (const item of data.message?.items || []) {
      const title = (Array.isArray(item.title) ? item.title[0] : item.title || "").replace(/\s+/g, " ").trim();
      if (!title) continue;
      const abstract = stripJatsXml(item.abstract);
      if (!isRelevantOscPaper(title, abstract)) continue;

      const doi = normalizeDoi(item.DOI);
      const authors = (item.author || [])
        .map((a: { given?: string; family?: string }) => [a.given, a.family].filter(Boolean).join(" ").trim())
        .filter(Boolean);
      const journal = Array.isArray(item["container-title"]) ? item["container-title"][0] : undefined;
      const parts =
        item.published?.["date-parts"]?.[0] ||
        item["published-online"]?.["date-parts"]?.[0] ||
        item.created?.["date-parts"]?.[0];
      const publishedDate = Array.isArray(parts) && parts.length >= 1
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
  } catch (error) {
    console.error("Crossref fetch error:", error);
  }

  return papers;
}

export async function fetchArxivPapers(): Promise<Paper[]> {
  const papers: Paper[] = [];
  const query = encodeURIComponent(
    '(cat:cond-mat.mtrl-sci OR cat:physics.app-ph) AND ("organic solar cell" OR "organic photovoltaic" OR "bulk heterojunction" OR "non-fullerene acceptor" OR "polymer solar cell")'
  );
  const url = `https://export.arxiv.org/api/query?search_query=${query}&start=0&max_results=30&sortBy=submittedDate&sortOrder=descending`;

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/atom+xml", "User-Agent": USER_AGENT },
    });
    if (!response.ok) return papers;
    const xmlText = await response.text();
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
    let match: RegExpExecArray | null;
    while ((match = entryRegex.exec(xmlText)) !== null) {
      const entryXml = match[1];
      const title = extractXmlTag(entryXml, "title");
      const abstract = extractXmlTag(entryXml, "summary");
      if (!title || !isRelevantOscPaper(title, abstract)) continue;

      const authors = extractArxivAuthors(entryXml);
      const published = extractXmlTag(entryXml, "published") || new Date().toISOString();
      const arxivUrl = extractXmlTag(entryXml, "id");
      const arxivId = arxivUrl.split("/").pop() || arxivUrl;

      papers.push({
        id: generateId(title, authors.length ? authors : ["Unknown"]),
        title,
        authors: authors.length ? authors : ["Unknown"],
        abstract,
        publishedDate: published,
        source: "arXiv",
        journal: "arXiv Preprint",
        url: arxivUrl,
        arxivId,
        metrics: extractOscMetrics(title, abstract),
        tags: autoTag(title, abstract),
        fetchedAt: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error("arXiv fetch error:", error);
  }

  return papers;
}

export async function fetchSemanticScholarPapers(): Promise<Paper[]> {
  const papers: Paper[] = [];
  const query = encodeURIComponent('"organic solar cell" OR "non-fullerene acceptor"');
  const url = `https://api.semanticscholar.org/graph/v1/paper/search?query=${query}&limit=20&fields=paperId,title,authors,abstract,publicationDate,url,externalIds,venue,citationCount`;

  try {
    const response = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
    if (!response.ok) return papers;
    const data = await response.json();
    for (const item of data.data || []) {
      const title = (item.title || "").trim();
      const abstract = (item.abstract || "").trim();
      if (!title || !isRelevantOscPaper(title, abstract)) continue;

      const authors = (item.authors || []).map((a: { name: string }) => a.name).filter(Boolean);
      const doi = normalizeDoi(item.externalIds?.DOI);
      papers.push({
        id: generateId(title, authors.length ? authors : ["Unknown"]),
        title,
        authors: authors.length ? authors : ["Unknown"],
        abstract: abstract || "No abstract indexed yet — click through to view the full article.",
        publishedDate: item.publicationDate ? `${item.publicationDate}T00:00:00Z` : new Date().toISOString(),
        source: "Semantic Scholar",
        journal: item.venue || undefined,
        url: doi ? `https://doi.org/${doi}` : item.url || "",
        doi,
        arxivId: item.externalIds?.ArXiv || undefined,
        citations: typeof item.citationCount === "number" ? item.citationCount : undefined,
        metrics: extractOscMetrics(title, abstract),
        tags: autoTag(title, abstract),
        fetchedAt: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error("Semantic Scholar fetch error:", error);
  }
  return papers;
}

export function deduplicatePapers(papers: Paper[]): Paper[] {
  const byKey = new Map<string, Paper>();

  const score = (p: Paper): number => {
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
      const merged: Paper = existing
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

export async function fetchAllSources(daysBack = 14): Promise<{
  papers: Paper[];
  sources: Record<string, number>;
  errors: string[];
}> {
  const errors: string[] = [];
  const [oa, cr, ax] = await Promise.all([
    fetchOpenAlexPapers(daysBack).catch((e) => {
      errors.push(`OpenAlex: ${String(e)}`);
      return [];
    }),
    fetchCrossrefPapers(daysBack).catch((e) => {
      errors.push(`Crossref: ${String(e)}`);
      return [];
    }),
    fetchArxivPapers().catch((e) => {
      errors.push(`arXiv: ${String(e)}`);
      return [];
    }),
  ]);

  const deduped = deduplicatePapers([...oa, ...cr, ...ax]);
  return {
    papers: deduped,
    sources: { OpenAlex: oa.length, Crossref: cr.length, arXiv: ax.length },
    errors,
  };
}

function extractXmlTag(xml: string, tag: string): string {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`));
  return match ? match[1].replace(/\s+/g, " ").trim() : "";
}

function extractArxivAuthors(xml: string): string[] {
  const authors: string[] = [];
  const regex = /<author>[\s\S]*?<name>([\s\S]*?)<\/name>[\s\S]*?<\/author>/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(xml)) !== null) {
    const name = match[1].replace(/\s+/g, " ").trim();
    if (name) authors.push(name);
  }
  return authors;
}
