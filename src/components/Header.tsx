"use client";
import Link from "next/link";

export default function Header() {
  return (
    <header className="header">
      <div className="container">
        <Link href="/" className="logo">
          Lunch Vote
        </Link>
        <nav className="nav">
          <Link className="navButton" href="/admin">
            管理者画面
          </Link>
        </nav>
      </div>
      <style jsx>{`
        .header {
          position: sticky;
          top: 0;
          z-index: 30;
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: saturate(180%) blur(10px);
          border-bottom: 1px solid rgba(0, 0, 0, 0.06);
        }
        .container {
          max-width: 1000px;
          margin: 0 auto;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .logo {
          font-weight: 600;
          font-size: 18px;
          background-image: linear-gradient(90deg, #6366f1, #d946ef, #f43f5e);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          text-decoration: none;
        }
        .nav {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
        }
        .navButton {
          padding: 8px 12px;
          border-radius: 10px;
          color: white;
          background-image: linear-gradient(90deg, #6366f1, #06b6d4);
          text-decoration: none;
          transition: opacity 0.15s ease;
        }
        .navButton:hover { opacity: 0.9; }
      `}</style>
    </header>
  );
}
