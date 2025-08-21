import { NextResponse } from "next/server";
import { createGroup, listGroups } from "@/lib/storage";

export async function GET() {
  const groups = await listGroups();
  return NextResponse.json({ groups });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const name = (body?.name ?? "").toString().trim();
  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });
  const group = await createGroup(name);
  return NextResponse.json({ group });
}
