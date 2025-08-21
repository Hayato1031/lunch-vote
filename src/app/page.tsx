"use client";
export default function Home() {
  return (
    <div className="homeWrap">
      <div className="card">
        <h1 className="title">Lunch Vote</h1>
        <p className="lead">お昼ごはんの投票アプリへようこそ。</p>
        <a className="cta" href="/admin">
          管理者画面へ <span aria-hidden>→</span>
        </a>
      </div>
      <style>{`
        .homeWrap { max-width: 880px; margin: 0 auto; padding: 40px; }
        .card {
          border-radius: 20px;
          padding: 48px;
          background: rgba(255,255,255,0.8);
          box-shadow: 0 10px 30px rgba(0,0,0,0.06);
          border: 1px solid rgba(0,0,0,0.06);
        }
        .title { font-weight: 700; font-size: 40px; margin: 0 0 8px; }
        .lead { color: #4b5563; margin: 0 0 24px; }
        .cta {
          display: inline-flex; align-items: center; gap: 8px;
          color: #fff; text-decoration: none; padding: 12px 18px; border-radius: 12px;
          background-image: linear-gradient(90deg, #6366f1, #06b6d4);
          transition: transform .15s ease, box-shadow .15s ease;
          box-shadow: 0 8px 20px rgba(2,132,199,.25);
        }
        .cta:hover { transform: translateY(-1px); box-shadow: 0 12px 24px rgba(2,132,199,.3); }
      `}</style>
    </div>
  );
}
