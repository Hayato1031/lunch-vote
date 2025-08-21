"use client";
import { useEffect, useState } from "react";
import { gradientCssForIndex } from "@/lib/ui";
import { useParams } from "next/navigation";

type Option = { optionId: string; name: string; count?: number };

type SummaryResponse = {
  resultsVisible: boolean;
  group: { id: string; name: string };
  totals?: Option[];
  totalVotes?: number;
  topOption?: Option | null;
};

export default function ResultsPage() {
  const params = useParams<{ groupId: string }>();
  const groupId = params.groupId;

  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const res = await fetch(`/api/groups/${groupId}/summary`);
      const data = (await res.json()) as SummaryResponse;
      setSummary(data);
      setLoading(false);
    }
    load();
  }, [groupId]);

  if (loading || !summary) return <div className="p-6">読み込み中...</div>;

  if (!summary.resultsVisible) {
    return (
      <div className="wrap">
        <h1 className="title">{summary.group.name} の結果</h1>
        <div className="muted">管理者が公開するまで結果は見られません。</div>
        <style jsx>{`
          .wrap { max-width: 680px; margin: 0 auto; padding: 32px; }
          .title { font-size: 28px; font-weight: 700; margin-bottom: 16px; }
          .muted { color: #6b7280; }
        `}</style>
      </div>
    );
  }

  const options: Option[] = summary.totals ?? [];

  return (
    <div className="wrap">
      <h1 className="title">{summary.group.name} の結果</h1>
      <div className="card">
        <div className="sectionTitle">一番人気</div>
        {summary.topOption ? (
          <div className="topline">{summary.topOption.name} ({summary.topOption.count})</div>
        ) : (
          <div className="muted">まだ投票がありません</div>
        )}
      </div>
      <div className="card">
        <div className="sectionTitle">詳細</div>
        <div className="space">
          {options.map((o, idx) => {
            const total = summary.totalVotes ?? 0;
            const pct = total > 0 ? Math.round(((o.count ?? 0) * 100) / total) : 0;
            return (
              <div key={o.optionId}>
                <div className="row"><span>{o.name}</span><span><b className="mr">{o.count}</b>{pct}%</span></div>
                <div className="barBg"><div className="barFill" style={{ width: `${pct}%`, backgroundImage: gradientCssForIndex(idx) }} /></div>
              </div>
            );
          })}
        </div>
      </div>
      <style jsx>{`
        .wrap { max-width: 680px; margin: 0 auto; padding: 32px; }
        .title { font-size: 28px; font-weight: 700; margin-bottom: 16px; }
        .card { padding: 16px; border-radius: 16px; background: rgba(255,255,255,0.82); border: 1px solid rgba(0,0,0,0.06); box-shadow: 0 10px 30px rgba(0,0,0,0.06); margin-bottom: 16px; }
        .sectionTitle { font-weight: 600; margin-bottom: 8px; }
        .topline { font-size: 18px; }
        .muted { color: #6b7280; }
        .space > div { margin-bottom: 10px; }
        .row { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }
        .mr { margin-right: 8px; }
        .barBg { height: 8px; width: 100%; background: #e5e7eb; border-radius: 9999px; overflow: hidden; }
        .barFill { height: 8px; border-radius: 9999px; }
      `}</style>
    </div>
  );
}
