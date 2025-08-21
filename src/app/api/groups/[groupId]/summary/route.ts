import { NextResponse } from "next/server";
import { getSummary } from "@/lib/storage";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  const { groupId } = await params;
  const summary = await getSummary(groupId);
  if (!summary) return NextResponse.json({ error: "group not found" }, { status: 404 });
  const { resultsVisible, totals, totalVotes, topOption, group } = summary;
  if (!resultsVisible) {
    // 結果非公開でも選択肢一覧は返す（投票画面表示用）。集計値は隠す。
    return NextResponse.json({
      resultsVisible: false,
      group: { id: group.id, name: group.name },
      totals: group.options.map((o) => ({ optionId: o.id, name: o.name })),
    });
  }
  return NextResponse.json({
    resultsVisible: true,
    group: { id: group.id, name: group.name },
    totals,
    totalVotes,
    topOption,
  });
}
