import { connection, NextResponse } from "next/server";
import { getHomeProvider } from "@/lib/home";

export async function GET() {
  await connection();
  try {
    const snapshot = await getHomeProvider().getSnapshot();
    return NextResponse.json(snapshot);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load home state";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
