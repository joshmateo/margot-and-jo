import { NextResponse } from "next/server";
import { AccessoryUpdatePayload, getHomeProvider } from "@/lib/home";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as AccessoryUpdatePayload;
    const accessory = await getHomeProvider().updateAccessory(
      decodeURIComponent(id),
      body,
    );
    return NextResponse.json(accessory);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update accessory";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
