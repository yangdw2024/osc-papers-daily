import { NextResponse } from "next/server";
import { getLastFetchTime, getTotalPapersCount } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const [lastFetch, totalPapers] = await Promise.all([getLastFetchTime(), getTotalPapersCount()]);
    return NextResponse.json({ status: "ok", version: "1.0.0", lastFetch, totalPapers, timestamp: new Date().toISOString() });
  } catch {
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
