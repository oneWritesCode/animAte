import { NextResponse } from "next/server";
import { endSession } from "@/lib/community/auth";

export async function POST() {
  await endSession();
  return NextResponse.json({ ok: true });
}
