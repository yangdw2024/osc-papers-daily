import { NextResponse } from "next/server";
import { getPapersWithFilter } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tag = searchParams.get("tag") || undefined;
    const search = searchParams.get("search") || undefined;
    const sort = searchParams.get("sort") === "date-asc" ? "date-asc" : "date-desc";
    const rawPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const rawLimit = Number.parseInt(searchParams.get("limit") || "20", 10);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
    const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, rawLimit)) : 20;
    const { papers, total, todayCount } = await getPapersWithFilter({ tag, search, sort, page, limit });
    return NextResponse.json({ papers, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)), todayCount });
  } catch (error) {
    console.error("Get papers error:", error);
    return NextResponse.json({ error: "Failed to get papers" }, { status: 500 });
  }
}
