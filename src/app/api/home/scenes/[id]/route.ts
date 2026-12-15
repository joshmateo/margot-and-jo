import { NextResponse } from "next/server";
import { getHomeProvider } from "@/lib/home";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const snapshot = await getHomeProvider().activateScene(
      decodeURIComponent(id),
    );
    return NextResponse.json(snapshot);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to activate scene";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
