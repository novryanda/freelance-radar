"use client";

import { useEffect, useState } from "react";
import type { AiExplain } from "@/lib/types";

/**
 * Kotak Analisis AI on-demand.
 * - Kalau data sudah ada (dari pipeline atau localStorage) -> langsung tampil.
 * - Kalau belum -> tombol "Generate analisis AI"; hasil disimpan di localStorage
 *   supaya tidak digenerate ulang saat navigasi.
 */
export default function AiBox({ jobId, initial }: { jobId: string; initial: AiExplain | null }) {
  const [ai, setAi] = useState<AiExplain | null>(initial);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (initial) return;
    try {
      const raw = localStorage.getItem(`fr:ai:${jobId}`);
      if (raw) setAi(JSON.parse(raw));
    } catch {
      /* localStorage tidak tersedia -> abaikan */
    }
  }, [jobId, initial]);

  async function generate() {
    setLoading(true);
    setErr(null);
    try {
      const r = await fetch(`/api/ai/${encodeURIComponent(jobId)}`, { cache: "no-store" });
      const d = await r.json().catch(() => null);
      if (!r.ok || !d?.ai) throw new Error(d?.error || `Gagal (HTTP ${r.status})`);
      setAi(d.ai as AiExplain);
      try {
        localStorage.setItem(`fr:ai:${jobId}`, JSON.stringify(d.ai));
      } catch {
        /* abaikan */
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal menghubungi layanan AI");
    } finally {
      setLoading(false);
    }
  }

  if (ai) {
    return (
      <div className="aiBox">
        <div className="aiHead">✦ Analisis AI</div>
        <p>{ai.ringkasan}</p>
        {ai.skill && ai.skill.length > 0 && (
          <>
            <h4>Skill yang dicari</h4>
            <div className="skl">
              {ai.skill.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </>
        )}
        {ai.cocok && (
          <>
            <h4>Cocok untuk</h4>
            <p>{ai.cocok}</p>
          </>
        )}
        {ai.tips && (
          <>
            <h4>Tips melamar</h4>
            <p>{ai.tips}</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="aiBox aiPrompt">
      <div className="aiHead">✦ Analisis AI</div>
      <p>
        Belum ada analisis untuk lowongan ini. Klik tombol di bawah untuk
        membuatnya — hanya digenerate saat diminta.
      </p>
      <button type="button" className="aiBtn" onClick={generate} disabled={loading}>
        {loading ? "Menganalisis…" : "✨ Generate analisis AI"}
      </button>
      {err && <p className="aiErr">{err}</p>}
    </div>
  );
}
