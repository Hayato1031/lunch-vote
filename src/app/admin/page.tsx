"use client";
import { useEffect, useMemo, useState } from "react";

type Group = { id: string; name: string };

type Option = { id: string; name: string };

type GroupDetails = Group & { options: Option[] };

export default function AdminPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>("");
  const [newGroupName, setNewGroupName] = useState("");
  const [newOptionName, setNewOptionName] = useState("");
  const [groupDetails, setGroupDetails] = useState<GroupDetails | null>(null);
  const baseUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}`;
  }, []);

  useEffect(() => {
    fetch("/api/groups").then(async (r) => {
      const data = await r.json();
      setGroups(data.groups ?? []);
    });
  }, []);

  async function loadDetails(id: string) {
    const r = await fetch(`/api/groups/${id}/summary`);
    const data = await r.json();
    if (data?.group?.id) {
      const totals = (data?.totals ?? []) as { optionId: string; name: string }[];
      const options: Option[] = totals.map((t) => ({ id: t.optionId, name: t.name }));
      setGroupDetails({ id: data.group.id, name: data.group.name, options });
    }
  }

  useEffect(() => {
    if (!selectedGroupId) {
      setGroupDetails(null);
      return;
    }
    loadDetails(selectedGroupId);
  }, [selectedGroupId]);

  async function createGroup() {
    if (!newGroupName.trim()) return;
    const res = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newGroupName.trim() }),
    });
    const data = await res.json();
    const group = data.group as Group;
    setGroups((prev) => [...prev, group]);
    setSelectedGroupId(group.id);
    setNewGroupName("");
  }

  async function addOption() {
    if (!selectedGroupId || !newOptionName.trim()) return;
    await fetch(`/api/groups/${selectedGroupId}/options`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newOptionName.trim() }),
    });
    setNewOptionName("");
    await loadDetails(selectedGroupId);
  }

  async function setVisible(visible: boolean) {
    if (!selectedGroupId) return;
    await fetch(`/api/groups/${selectedGroupId}/visibility`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visible }),
    });
  }

  const voteLink = selectedGroupId ? `${baseUrl}/vote/${selectedGroupId}` : "";
  const resultsLink = selectedGroupId ? `${baseUrl}/results/${selectedGroupId}` : "";
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      alert("リンクをコピーしました");
    } catch {}
  }

  return (
    <div className="wrap">
      <h1 className="title">管理者画面</h1>

      <section className="card">
        <h2 className="text-xl font-semibold">グループを作成</h2>
        <div className="row">
          <input className="input" placeholder="グループ名" value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)} />
          <button className="btnPrimary" onClick={createGroup}>作成</button>
        </div>
      </section>

      <section className="card">
        <h2 className="text-xl font-semibold">グループを選択</h2>
        <select className="input" value={selectedGroupId} onChange={(e) => setSelectedGroupId(e.target.value)}>
          <option value="">-- グループを選択 --</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        {selectedGroupId && groupDetails && (
          <div className="space-y-5">
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
              <div className="subcard">
                <h3 className="font-semibold mb-1">投票リンク</h3>
                <div className="text-sm" style={{ wordBreak: "break-all" }}>
                  <a className="text-blue-600 underline" href={voteLink}>
                    {voteLink}
                  </a>
                </div>
                <button className="btnGradIndigo" onClick={() => copy(voteLink)}>
                  コピー <span aria-hidden>📋</span>
                </button>
              </div>
              <div className="subcard">
                <h3 className="font-semibold mb-1">結果リンク</h3>
                <div className="text-sm" style={{ wordBreak: "break-all" }}>
                  <a className="text-blue-600 underline" href={resultsLink}>
                    {resultsLink}
                  </a>
                </div>
                <button className="btnGradPink" onClick={() => copy(resultsLink)}>
                  コピー <span aria-hidden>📋</span>
                </button>
              </div>
            </div>

            <div className="subcard">
              <h3 className="font-semibold">選択肢を追加</h3>
              <div className="row">
                <input className="input" placeholder="例: ラーメン、カレー、寿司..." value={newOptionName} onChange={(e) => setNewOptionName(e.target.value)} />
                <button className="btnDark" onClick={addOption}>追加</button>
              </div>
              <ul className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8, color: "#374151" }}>
                {groupDetails.options.map((o) => (
                  <li key={o.id} className="optItem">
                    {o.name}
                  </li>
                ))}
              </ul>
            </div>

            <div className="row" style={{ gap: 12 }}>
              <button className="btnGreen" onClick={() => setVisible(true)}>
                結果を公開
              </button>
              <button className="btnGray" onClick={() => setVisible(false)}>
                非公開にする
              </button>
            </div>
          </div>
        )}
      </section>
      <style jsx>{`
        .wrap { max-width: 1000px; margin: 0 auto; padding: 32px; }
        .title { font-size: 28px; font-weight: 700; margin: 4px 0 16px; }
        .card { padding: 24px; border-radius: 18px; background: rgba(255,255,255,0.82); border: 1px solid rgba(0,0,0,0.06); box-shadow: 0 10px 30px rgba(0,0,0,0.06); margin-bottom: 24px; }
        .subcard { padding: 16px; border-radius: 14px; background: #fff; border: 1px solid rgba(0,0,0,0.06); }
        .row { display: flex; gap: 12px; }
        .input { flex: 1; padding: 10px 12px; border-radius: 12px; border: 1px solid #d1d5db; outline: none; }
        .input:focus { border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,.15); }
        .btnPrimary { background: linear-gradient(90deg,#6366f1,#06b6d4); color: #fff; border: 0; padding: 10px 14px; border-radius: 12px; box-shadow: 0 8px 20px rgba(2,132,199,.25); }
        .btnGradIndigo { margin-top: 8px; background: linear-gradient(90deg,#6366f1,#06b6d4); color: #fff; border: 0; padding: 8px 12px; border-radius: 10px; }
        .btnGradPink { margin-top: 8px; background: linear-gradient(90deg,#d946ef,#f43f5e); color: #fff; border: 0; padding: 8px 12px; border-radius: 10px; }
        .btnDark { background: #111827; color: #fff; border: 0; padding: 10px 14px; border-radius: 12px; }
        .btnGreen { background: #16a34a; color: #fff; border: 0; padding: 10px 14px; border-radius: 12px; }
        .btnGray { background: #6b7280; color: #fff; border: 0; padding: 10px 14px; border-radius: 12px; }
        .optItem { padding: 10px 12px; border: 1px solid #e5e7eb; border-radius: 12px; background: #f9fafb; }
      `}</style>
    </div>
  );
}
