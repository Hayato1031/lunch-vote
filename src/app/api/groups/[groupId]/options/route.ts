import { NextResponse } from "next/server";
import { addOption, getGroup } from "@/lib/storage";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  const { groupId } = await params;
  const body = await req.json().catch(() => ({}));
  const name = (body?.name ?? "").toString().trim();
  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });
  const group = await getGroup(groupId);
  if (!group) return NextResponse.json({ error: "group not found" }, { status: 404 });
  const option = await addOption(groupId, name);
  return NextResponse.json({ option });
}
