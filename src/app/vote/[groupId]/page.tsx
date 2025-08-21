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

export default function VotePage() {
  const params = useParams<{ groupId: string }>();
  const groupId = params.groupId;

  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedOptionId, setSelectedOptionId] = useState("");
  const [message, setMessage] = useState("");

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

  async function vote() {
    if (!selectedOptionId) return;
    setMessage("");
    const res = await fetch(`/api/groups/${groupId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optionId: selectedOptionId }),
    });
    const data = await res.json();
    if (data?.ok) {
      setMessage("投票しました。ありがとうございます！");
    } else {
      setMessage("投票に失敗しました。");
    }
  }

  if (loading || !summary) return <div className="p-6">読み込み中...</div>;

  const options: Option[] = summary.totals ?? [];

  return (
    <div className="wrap">
      <h1 className="title">{summary.group.name} に投票</h1>
      <div className="card">
        {options.length === 0 ? (
          <div className="muted">まだ選択肢がありません。</div>
        ) : (
          options.map((o, idx) => (
            <label key={o.optionId} className="optionRow">
              <input className="radio" type="radio" name="option" value={o.optionId} onChange={(e) => setSelectedOptionId(e.target.value)} />
              <span className="optionText" style={{ backgroundImage: gradientCssForIndex(idx) }}>{o.name}</span>
            </label>
          ))
        )}
      </div>
      <button className="cta" disabled={!selectedOptionId} onClick={vote}>投票する</button>
      {message && <div className="ok">{message}</div>}

      {summary.resultsVisible && summary.topOption ? (
        <div className="card">
          <div className="sectionTitle">現在のトップ</div>
          <div className="topline">{summary.topOption.name} ({summary.topOption.count})</div>
          <div className="bars">
            {(summary.totals ?? []).map((o) => {
              const total = summary.totalVotes ?? 0;
              const pct = total > 0 ? Math.round(((o.count ?? 0) * 100) / total) : 0;
              return (
                <div key={o.optionId}>
                  <div className="barLabel"><span>{o.name}</span><span>{pct}%</span></div>
                  <div className="barBg"><div className="barFill" style={{ width: `${pct}%` }} /></div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="muted">管理者が公開すると結果が表示されます。</div>
      )}
      <style jsx>{`
        .wrap { max-width: 680px; margin: 0 auto; padding: 32px; }
        .title { font-size: 28px; font-weight: 700; margin-bottom: 16px; }
        .card { padding: 16px; border-radius: 16px; background: rgba(255,255,255,0.82); border: 1px solid rgba(0,0,0,0.06); box-shadow: 0 10px 30px rgba(0,0,0,0.06); }
        .optionRow { display: flex; align-items: center; gap: 12px; padding: 12px; border: 1px solid #e5e7eb; border-radius: 12px; background: #fff; margin-bottom: 8px; }
        .radio { width: 16px; height: 16px; }
        .optionText { font-size: 18px; font-weight: 600; -webkit-background-clip: text; background-clip: text; color: transparent; }
        .cta { margin-top: 16px; background: linear-gradient(90deg,#6366f1,#06b6d4); color: #fff; border: 0; padding: 12px 18px; border-radius: 12px; }
        .ok { color: #15803d; margin-top: 8px; }
        .sectionTitle { font-weight: 600; margin-bottom: 8px; }
        .topline { font-size: 18px; margin-bottom: 8px; }
        .bars > div { margin-bottom: 10px; }
        .barLabel { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }
        .barBg { height: 8px; width: 100%; background: #e5e7eb; border-radius: 9999px; overflow: hidden; }
        .barFill { height: 8px; background: linear-gradient(90deg,#6366f1,#06b6d4); border-radius: 9999px; }
        .muted { color: #6b7280; margin-top: 12px; }
      `}</style>
    </div>
  );
}
