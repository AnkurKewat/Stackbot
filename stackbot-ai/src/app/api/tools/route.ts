import { NextResponse } from "next/server";
import { fetchLiveStackBotTools } from "@/lib/backendTools";

export const dynamic = "force-dynamic";

export async function GET() {
  const payload = await fetchLiveStackBotTools();
  return NextResponse.json({
    tools: payload.tools,
    launches: payload.launches,
    source: payload.source,
    count: payload.tools.length,
  });
}
