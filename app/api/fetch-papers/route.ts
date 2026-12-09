import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { FetchResult } from "@/types/paper";
import { fetchAllSources } from "@/lib/fetchers";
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
    const daysParam = Number(url.searchParams.get("days") || "14");
    const daysBack = Number.isFinite(daysParam) ? Math.min(90, Math.max(1, Math.floor(daysParam))) : 14;
    if (reset) {
      await clearAllPapers();
      await clearAllTags();
    }
    const { papers, sources, errors } = await fetchAllSources(daysBack);
    const inserted = papers.length > 0 ? await insertPapers(papers) : 0;
    await setLastFetchTime(new Date().toISOString());
    const result: FetchResult = {
      totalFetched: papers.length,
      newPapers: inserted,
      duplicates: Math.max(0, papers.length - inserted),
      sources,
      errors,
    };
    return NextResponse.json(result);
  } catch (error) {
    console.error("Fetch papers error:", error);
    return NextResponse.json({ error: "Failed to fetch papers" }, { status: 500 });
  }
}
