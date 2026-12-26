import type { Job } from "./types";

const nf = (n: number) => Math.round(n).toLocaleString("id-ID");

export function moneyPrefix(c: string | null): string {
  const cur = c ?? "USD";
  if (cur === "USD") return "$";
  if (cur === "IDR") return "Rp ";
  return `${cur} `;
}

/** Ringkas: "$23–24" / "INR 37.500–75.000" / null bila tanpa budget. */
export function moneyShort(j: Pick<Job, "budget_min" | "budget_max" | "currency">): string | null {
  if (j.budget_max == null) return null;
  const lo = j.budget_min ?? j.budget_max;
  const hi = j.budget_max;
  const p = moneyPrefix(j.currency);
  return hi > lo ? `${p}${nf(lo)}–${nf(hi)}` : `${p}${nf(lo)}`;
}

export function avgMoney(j: Pick<Job, "currency">, n: number | null): string {
  if (n == null) return "";
  return `${moneyPrefix(j.currency)}${nf(n)}`;
}

/** Buang bid_avg ngawur dari sumber (mis. ø $153jt utk budget $1-5jt). */
export function cleanAvgFor(j: Pick<Job, "bid_avg" | "budget_max">): number | null {
  if (j.bid_avg == null) return null;
  if (j.budget_max != null && (j.bid_avg <= 0 || j.bid_avg > j.budget_max * 2)) return null;
  return j.bid_avg;
}

export function ageLabel(ts: number | null): string {
  if (!ts) return "";
  const s = Math.max(0, Math.floor(Date.now() / 1000) - ts);
  if (s < 3600) return `${Math.max(1, Math.floor(s / 60))} menit lalu`;
  if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`;
  return `${Math.floor(s / 86400)} hari lalu`;
}

export function isNew(ts: number | null): boolean {
  return !!ts && Date.now() / 1000 - ts <= 24 * 3600;
}

export function compLabel(bids: number): string {
  if (bids <= 5) return "sepi peminat";
  if (bids <= 15) return "persaingan sedang";
  if (bids <= 40) return "ramai";
  return "sangat ramai";
}

export type DescBlock = { type: "p"; text: string } | { type: "ul"; items: string[] };

const BULLET = /^\s*(?:[-*•–—]|\d{1,2}[.)])\s+(.*)$/;

/** Pecah deskripsi jadi paragraf & list; URL diberi zero-width space agar bisa wrap. */
export function descBlocks(desc: string): DescBlock[] {
  const lines = desc.split(/\r?\n/);
  const out: DescBlock[] = [];
  let ul: string[] = [];
  const flush = () => {
    if (ul.length) {
      out.push({ type: "ul", items: ul });
      ul = [];
    }
  };
  for (const raw of lines) {
    const ln = raw.trim();
    if (!ln) {
      flush();
      continue;
    }
    const m = ln.match(BULLET);
    if (m) {
      ul.push(m[1]);
      continue;
    }
    flush();
    out.push({ type: "p", text: ln });
  }
  flush();
  return out;
}

export function breakUrls(s: string): string {
  return s.replace(/(https?:\/\/[^\s]+)/g, (u) => u.replace(/([/.-])/g, "$1\u200b"));
}

export const CAT_TONE: Record<string, string> = {
  ai: "#34d399",
  web: "#38bdf8",
  software: "#60a5fa",
  devops: "#fbbf24",
  mobile: "#a78bfa",
  security: "#f87171",
  design: "#e879f9",
  qa: "#f472b6",
  blockchain: "#fb923c",
};
