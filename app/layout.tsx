import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { getMeta } from "@/lib/jobs";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const jbmono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jbmono", display: "swap" });

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Freelance Radar — radar lowongan freelance & remote",
  description: "Kumpulan lowongan teknologi freelance & remote dari 9 sumber (termasuk Glints & Projects.co.id), dianalisis AI. Diperbarui otomatis setiap hari.",
};

function refreshedAgo(iso: string | null): string {
  if (!iso) return "baru saja";
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 3600) return `${Math.max(1, Math.floor(s / 60))} menit lalu`;
  if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`;
  return `${Math.floor(s / 86400)} hari lalu`;
}

function safeRefreshed(): string | null {
  try {
    return getMeta().refreshed;
  } catch {
    return null;
  }
}

export default function RootLayout({ children, modal }: Readonly<{ children: React.ReactNode; modal?: React.ReactNode }>) {
  const meta = { refreshed: safeRefreshed() };
  return (
    <html lang="id">
      <body className={`${jakarta.variable} ${jbmono.variable}`}>
        <header className="topbar">
          <div className="in">
            <Link href="/" className="brand">
              <span className="logo">◉</span>
              Freelance Radar
              <small>lowongan tech freelance &amp; remote</small>
            </Link>
            <span className="live">
              <span className="dot" />
              <span className="txt">diperbarui {refreshedAgo(meta.refreshed)}</span>
            </span>
            <a className="gh" href="https://github.com/novryanda/freelance-radar" target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          </div>
        </header>
        {children}
        {modal}
        <footer
          style={{
            borderTop: "1px solid var(--line)",
            marginTop: 40,
            padding: "22px 18px",
            color: "var(--ink3)",
            fontSize: 12.5,
            textAlign: "center",
          }}
        >
          Freelance Radar — data di-scrape harian dari Freelancer, RemoteOK, Remotive, Jobicy, Himalayas, WeWorkRemotely, Arbeitnow, Glints &amp; Projects.co.id.
          <br />
          Setiap lowongan dianalisis AI (ringkasan, skill, kecocokan, tips melamar). Dibangun dengan Next.js + SQLite.
        </footer>
      </body>
    </html>
  );
}
