import { connection, NextResponse } from "next/server";
import { isAiConfigured } from "@/lib/extract/claude";

export async function GET() {
  // Read the key per request, not once at build time.
  await connection();
  return NextResponse.json({
    ai: isAiConfigured(),
    model: isAiConfigured() ? process.env.AI_MODEL || "claude-sonnet-5-5" : null,
  });
}
