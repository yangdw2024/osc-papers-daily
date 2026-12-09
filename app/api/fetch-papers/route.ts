import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { FetchResult } from "@/types/paper";
import { fetchArxivPapers, fetchSemanticScholarPapers } from "@/lib/fetchers";
import { insertPapers, setLastFetchTime, clearAllPapers, clearAllTags } from "@/lib/db";

export const dynamic = "force-dynamic";

function verifyCronAuth(request: Request): boolean {
  const secret = (process.env.CRON_SECRET || "").trim();
  if (!secret || secret === "your-secret-key-here" || secret === "replace-with-strong-random-secret") return false;
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const a = Buffer.from(token, "utf-8");
  const b = Buffer.from(secret, "utf-8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  if (!verifyCronAuth(request)) {
    return NextResponse.json({ error: "Unauthorized: valid CRON_SECRET Bearer token required" }, { status: 401 });
  }
  try {
    const url = new URL(request.url);
    const reset = url.searchParams.get("reset") === "true";
    if (reset) { await clearAllPapers(); await clearAllTags(); }
    const [arxivPapers, semanticPapers] = await Promise.all([fetchArxivPapers(), fetchSemanticScholarPapers()]);
    const allFetched = [...arxivPapers, ...semanticPapers];
    if (allFetched.length > 0) await insertPapers(allFetched);
    await setLastFetchTime(new Date().toISOString());
    const result: FetchResult = { totalFetched: allFetched.length, newPapers: allFetched.length, duplicates: 0, errors: [] };
    return NextResponse.json(result);
  } catch (error) {
    console.error("Fetch papers error:", error);
    return NextResponse.json({ error: "Failed to fetch papers" }, { status: 500 });
  }
}
