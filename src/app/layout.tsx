import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lunch Vote",
  description: "お昼ごはん投票アプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <div className="bg">
          <Header />
          <main className="content">{children}</main>
        </div>
        <style>{`
          .bg {
            min-height: 100dvh;
            background: radial-gradient(1200px 600px at 20% -10%, #e0e7ff 0%, transparent 60%),
              radial-gradient(1200px 600px at 80% 110%, #ffe4e6 0%, transparent 60%),
              linear-gradient(180deg, #ffffff, #fafafa);
          }
          .content {
            padding-top: 12px;
          }
        `}</style>
      </body>
    </html>
  );
}
