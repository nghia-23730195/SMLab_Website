import { NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/site-settings";
import { serializeData } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getSiteSettings();
  return NextResponse.json(serializeData(settings));
}
