import { NextResponse } from "next/server";
import { setResultsVisible } from "@/lib/storage";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  const { groupId } = await params;
  const body = await req.json().catch(() => ({}));
  const visibleRaw = body?.visible;
  const visible = typeof visibleRaw === "boolean" ? visibleRaw : String(visibleRaw) === "true";
  const res = await setResultsVisible(groupId, visible);
  if (!res.ok) return NextResponse.json({ error: res.message ?? "failed" }, { status: 400 });
  return NextResponse.json({ group: res.group });
}
