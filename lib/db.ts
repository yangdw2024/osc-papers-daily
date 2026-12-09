import fs from "node:fs";
import path from "node:path";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { Paper } from "@/types/paper";
import { sanitizeSearchTerm } from "@/lib/utils";

let _supabaseAdmin: SupabaseClient | null = null;

function hasLiveSupabase(): boolean {
  const u = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const k = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();
  return Boolean(u && k && !u.includes("placeholder") && !u.includes("your-project-id") && !u.includes("你的项目ID"));
}

function getSupabaseAdmin(): SupabaseClient {
  if (_supabaseAdmin) return _supabaseAdmin;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  _supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
  return _supabaseAdmin;
}

export const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder");

interface LocalStore { papers: Paper[]; lastFetch: string | null }
const SEED_PAPERS: Paper[] = [
  { id: "pm6-y6-ternary-2026", title: "Hierarchical Morphology Control in PM6:Y6 Ternary Organic Solar Cells", authors: ["Wei Zhang", "Lin Chen"], abstract: "Non-fullerene acceptor bulk heterojunction organic solar cells reach high efficiency and thermal stability via molecular packing regulation.", publishedDate: "2026-12-01T00:00:00Z", source: "arXiv", url: "https://arxiv.org/abs/2612.00101", arxivId: "2612.00101", tags: ["非富勒烯受体", "本体异质结", "稳定性"], fetchedAt: new Date().toISOString() },
  { id: "green-polymer-opv-2026", title: "Green-Solvent Roll-to-Roll Printed Polymer Solar Cells", authors: ["Hao Sun", "Yue Wang"], abstract: "Large area roll-to-roll printing of conjugated donor polymer photovoltaics enables scalable manufacturing and suppressed recombination.", publishedDate: "2026-11-29T00:00:00Z", source: "Semantic Scholar", url: "https://doi.org/10.1021/acs.jpclett.6c01234", doi: "10.1021/acs.jpclett.6c01234", tags: ["聚合物太阳能电池", "大面积制备", "器件物理"], fetchedAt: new Date().toISOString() }
];

function localStorePath(): string { return process.env.OSC_LOCAL_STORE_PATH || path.join(process.cwd(), ".local-data", "store.json"); }
function readLocalStore(): LocalStore {
  try { const p = localStorePath(); if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, "utf-8")) as LocalStore; } catch {}
  return { papers: [...SEED_PAPERS], lastFetch: SEED_PAPERS[0].fetchedAt };
}
function writeLocalStore(st: LocalStore): void { const p = localStorePath(); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(st, null, 2), "utf-8"); }
export async function getAllPapers(): Promise<Paper[]> {
  if (!hasLiveSupabase()) return readLocalStore().papers;
  const { data, error } = await getSupabaseAdmin().from("papers").select("*").order("published_date", { ascending: false });
  return error ? [] : (data || []).map(mapPaperFromDb);
}
export async function getPapersWithFilter(options: { tag?: string; search?: string; sort?: string; page?: number; limit?: number }): Promise<{ papers: Paper[]; total: number; todayCount: number }> {
  const tag = options.tag; const cleanSearch = sanitizeSearchTerm(options.search);
  const sort = options.sort === "date-asc" ? "date-asc" : "date-desc";
  const page = Math.max(1, Number.isFinite(options.page) ? Math.floor(options.page!) : 1);
  const limit = Math.min(100, Math.max(1, Number.isFinite(options.limit) ? Math.floor(options.limit!) : 20));
  const today = new Date().toISOString().split("T")[0];
  if (!hasLiveSupabase()) {
    const store = readLocalStore(); let list = [...store.papers];
    if (tag && tag !== "all") list = list.filter(p => p.tags.includes(tag));
    if (cleanSearch) { const q = cleanSearch.toLowerCase(); list = list.filter(p => p.title.toLowerCase().includes(q) || p.abstract.toLowerCase().includes(q) || p.authors.some(a => a.toLowerCase().includes(q))); }
    list.sort((a, b) => sort === "date-asc" ? a.publishedDate.localeCompare(b.publishedDate) : b.publishedDate.localeCompare(a.publishedDate));
    const todayCount = store.papers.filter(p => (p.fetchedAt || "") >= today).length;
    return { papers: list.slice((page - 1) * limit, page * limit), total: list.length, todayCount };
  }
  let query = getSupabaseAdmin().from("papers").select("*", { count: "exact" });
  if (tag && tag !== "all") query = query.contains("tags", [tag]);
  if (cleanSearch) { const pat = `%${cleanSearch.toLowerCase()}%`; query = query.or(`title.ilike.${pat},abstract.ilike.${pat}`); }
  query = query.order("published_date", { ascending: sort === "date-asc" }).range((page - 1) * limit, page * limit - 1);
  const { data, error, count } = await query; if (error) return { papers: [], total: 0, todayCount: 0 };
  const { count: todayCount } = await getSupabaseAdmin().from("papers").select("*", { count: "exact", head: true }).gte("fetched_at", today);
  return { papers: (data || []).map(mapPaperFromDb), total: count || 0, todayCount: todayCount || 0 };
}
export async function insertPapers(papers: Paper[]): Promise<number> {
  if (papers.length === 0) return 0;
  if (!hasLiveSupabase()) { const st = readLocalStore(); const byId = new Map(st.papers.map(p => [p.id, p])); for (const p of papers) byId.set(p.id, p); st.papers = Array.from(byId.values()); writeLocalStore(st); return papers.length; }
  const { error } = await getSupabaseAdmin().from("papers").upsert(papers.map(mapPaperToDb), { onConflict: "id" }); if (error) return 0;
  const tags = Array.from(new Set(papers.flatMap(p => p.tags))); await incrementTags(tags); return papers.length;
}
export async function getTags(): Promise<Record<string, number>> {
  if (!hasLiveSupabase()) { const res: Record<string, number> = {}; for (const p of readLocalStore().papers) for (const t of p.tags) res[t] = (res[t] || 0) + 1; return res; }
  const { data, error } = await getSupabaseAdmin().from("tags").select("name, count"); if (error || !data) return {};
  const result: Record<string, number> = {}; for (const row of data) result[row.name] = row.count; return result;
}
export async function incrementTags(tagNames: string[]): Promise<void> {
  if (!hasLiveSupabase() || tagNames.length === 0) return;
  for (const name of tagNames) {
    const { data: existing } = await getSupabaseAdmin().from("tags").select("count").eq("name", name).single();
    if (existing) await getSupabaseAdmin().from("tags").update({ count: existing.count + 1 }).eq("name", name);
    else await getSupabaseAdmin().from("tags").upsert({ name, count: 1 }, { onConflict: "name" });
  }
}
export async function getLastFetchTime(): Promise<string | null> {
  if (!hasLiveSupabase()) return readLocalStore().lastFetch;
  const { data } = await getSupabaseAdmin().from("meta").select("value").eq("key", "last_fetch").single(); return data?.value || null;
}
export async function setLastFetchTime(time: string): Promise<void> {
  if (!hasLiveSupabase()) { const st = readLocalStore(); st.lastFetch = time; writeLocalStore(st); return; }
  await getSupabaseAdmin().from("meta").upsert({ key: "last_fetch", value: time }, { onConflict: "key" });
}
export async function clearAllPapers(): Promise<void> {
  if (!hasLiveSupabase()) { const st = readLocalStore(); st.papers = []; writeLocalStore(st); return; }
  await getSupabaseAdmin().from("papers").delete().neq("id", "");
}
export async function clearAllTags(): Promise<void> { if (hasLiveSupabase()) await getSupabaseAdmin().from("tags").delete().neq("name", ""); }
export async function getTotalPapersCount(): Promise<number> {
  if (!hasLiveSupabase()) return readLocalStore().papers.length;
  const { count } = await getSupabaseAdmin().from("papers").select("*", { count: "exact", head: true }); return count || 0;
}
interface DbPaper { id: string; title: string; authors: string[]; abstract: string; published_date: string; source: string; url: string; doi: string | null; arxiv_id: string | null; tags: string[]; fetched_at: string; }
function mapPaperFromDb(row: DbPaper): Paper { return { id: row.id, title: row.title, authors: row.authors || [], abstract: row.abstract || "", publishedDate: row.published_date, source: row.source, url: row.url, doi: row.doi || undefined, arxivId: row.arxiv_id || undefined, tags: row.tags || [], fetchedAt: row.fetched_at }; }
function mapPaperToDb(paper: Paper): DbPaper { return { id: paper.id, title: paper.title, authors: paper.authors, abstract: paper.abstract, published_date: paper.publishedDate, source: paper.source, url: paper.url, doi: paper.doi || null, arxiv_id: paper.arxivId || null, tags: paper.tags, fetched_at: paper.fetchedAt }; }
