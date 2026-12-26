import { NextResponse } from "next/server";
import { getJob } from "@/lib/jobs";
import type { AiExplain, Job } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const BASE = process.env.FR_AI_BASE || "https://9router.ntchost.net/v1/chat/completions";
const MODEL = process.env.FR_AI_MODEL || "combos-harbor-deepseek";
const STORE = process.env.FR_STORE_BASE || "";
const STORE_KEY = process.env.FR_STORE_KEY || "";

/** Baca hasil AI yang sudah disimpan di fr-ai-store (VPS). Null kalau belum ada / gagal. */
async function storeGet(id: string): Promise<AiExplain | null> {
  if (!STORE) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    const r = await fetch(`${STORE}/ai?id=${encodeURIComponent(id)}`, {
      headers: { "x-fr-key": STORE_KEY },
      signal: ctrl.signal,
      cache: "no-store",
    });
    clearTimeout(t);
    if (!r.ok) return null;
    const d = await r.json();
    return d?.ai ?? null;
  } catch {
    return null;
  }
}

/** Simpan hasil AI ke fr-ai-store. Best-effort (gagal tidak menggagalkan request). */
async function storePut(id: string, ai: AiExplain): Promise<void> {
  if (!STORE) return;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    await fetch(`${STORE}/ai`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-fr-key": STORE_KEY },
      body: JSON.stringify({ id, ai }),
      signal: ctrl.signal,
      cache: "no-store",
    });
    clearTimeout(t);
  } catch {
    /* best-effort */
  }
}

const PROMPT = `Kamu analis pasar kerja tech. Untuk satu lowongan ini, jawab HANYA JSON valid (tanpa markdown, tanpa teks lain):
{"ringkasan": "2-3 kalimat bahasa Indonesia: inti pekerjaan, deliverable/hasil akhir, dan untuk siapa",
 "skill": ["3-5 skill kunci, singkat"],
 "cocok": "1 kalimat: profil kandidat/freelancer yang paling cocok",
 "tips": "1 kalimat: tips konkret supaya bid/lamaran dilirik"}
Judul: {title}
Kategori: {cat}
Jenis: {kind} ({source})
Budget: {budget}
Lokasi: {loc}
Perusahaan: {comp}
Tag: {tags}
Deskripsi: {desc}`;

function fmtMoney(j: Job): string {
  if (j.budget_max == null) return "tidak disebut";
  const cur = j.currency || "USD";
  const lo = j.budget_min ?? j.budget_max;
  const hi = j.budget_max;
  if (hi === lo) return `${cur} ${lo}`;
  return `${cur} ${lo}-${hi}`;
}

function makePrompt(j: Job): string {
  const tags = j.tags.length ? j.tags.slice(0, 6).join(", ") : "-";
  const desc = (j.summary || j.desc || "").trim().slice(0, 1800) || "-";
  return PROMPT
    .replace("{title}", j.title)
    .replace("{cat}", j.cat)
    .replace("{kind}", j.kind === "project" ? "Proyek freelance" : "Remote job")
    .replace("{source}", j.source_label)
    .replace("{budget}", fmtMoney(j))
    .replace("{loc}", j.location || "remote")
    .replace("{comp}", j.company || "-")
    .replace("{tags}", tags)
    .replace("{desc}", desc);
}

function parseJson(text: string): AiExplain | null {
  const t = (text || "").trim().replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
  try {
    const o = JSON.parse(t);
    if (o && typeof o === "object" && typeof o.ringkasan === "string") return o;
  } catch {
    /* lanjut fallback */
  }
  const m = t.match(/\{[\s\S]*\}/);
  if (m) {
    try {
      const o = JSON.parse(m[0]);
      if (o && typeof o === "object" && typeof o.ringkasan === "string") return o;
    } catch {
      /* fallback habis */
    }
  }
  return null;
}

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const job = getJob(decodeURIComponent(id));
  if (!job) return NextResponse.json({ error: "Lowongan tidak ditemukan" }, { status: 404 });

  // 1) Sudah punya analisis di DB snapshot -> langsung sajikan, tanpa generate.
  if (job.ai) return NextResponse.json({ ai: job.ai, cached: true, source: "db" });

  // 2) Ada di fr-ai-store (hasil generate pengunjung lain) -> pakai, hemat token.
  const fromStore = await storeGet(id);
  if (fromStore) {
    return NextResponse.json({ ai: fromStore, cached: true, source: "store" });
  }

  const key = process.env.NINEROUTER_KEY || process.env.HERMES_CUSTOM_9ROUTER_PROXY_API_KEY || "";
  if (!key) {
    return NextResponse.json({ error: "AI belum dikonfigurasi di server" }, { status: 503 });
  }

  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 52_000);
    const r = await fetch(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "user", content: makePrompt(job) }],
        max_tokens: 900,
        temperature: 0.3,
      }),
      signal: ctrl.signal,
      cache: "no-store",
    });
    clearTimeout(t);
    if (!r.ok) {
      return NextResponse.json({ error: `Layanan AI sibuk (HTTP ${r.status})` }, { status: 502 });
    }
    // 9Router menyisipkan "data: [DONE]" di akhir body non-stream.
    const raw = (await r.text()).split("data:")[0].trim();
    const data = JSON.parse(raw);
    const text: string = data?.choices?.[0]?.message?.content ?? "";
    const ai = parseJson(text);
    if (!ai) {
      return NextResponse.json({ error: "Model AI tidak mengembalikan JSON valid" }, { status: 502 });
    }
    // 3) Simpan hasil -> pengunjung berikutnya tidak perlu generate lagi.
    await storePut(id, ai);
    return NextResponse.json({ ai, cached: false, source: "generate" });
  } catch (e) {
    return NextResponse.json(
      { error: `AI gagal: ${String(e).slice(0, 140)}` },
      { status: 502 }
    );
  }
}
