import { NextResponse } from "next/server";
import { castVote } from "@/lib/storage";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  const { groupId } = await params;
  const body = await req.json().catch(() => ({}));
  const optionId = (body?.optionId ?? "").toString();
  if (!optionId) return NextResponse.json({ error: "optionId is required" }, { status: 400 });
  const res = await castVote(groupId, optionId);
  if (!res.ok) return NextResponse.json({ error: res.message ?? "vote failed" }, { status: 400 });
  return NextResponse.json({ ok: true });
}
