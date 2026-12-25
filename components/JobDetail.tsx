import type { ReactNode } from "react";
import { CATS, SRC_LABEL } from "@/lib/cats";
import { ageLabel, avgMoney, cleanAvgFor, compLabel, isNew, moneyShort } from "@/lib/format";
import type { Job } from "@/lib/types";
import CopyButton from "./CopyButton";
import ReadMore from "./ReadMore";

function postedDate(ts: number | null): string {
  if (!ts) return "—";
  return new Date(ts * 1000).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export default function JobDetail({ job, slotClose }: { job: Job; slotClose?: ReactNode }) {
  const c = CATS[job.cat] ?? { label: job.cat, icon: "code", color: "#60a5fa" };
  const bud = moneyShort(job);
  const avg = cleanAvgFor(job);
  const fresh = isNew(job.posted_ts ?? job.first_seen);
  const ts = job.posted_ts ?? job.first_seen;
  const label = SRC_LABEL[job.source] ?? job.source;
  const desc = job.desc || job.summary || "Deskripsi tidak tersedia dari sumber.";

  return (
    <>
      <div className="ph">
        <div className="tile" style={{ background: `${c.color}1f`, color: c.color === "#fbbf24" ? "#a16207" : c.color === "#34d399" ? "#0f7a5a" : c.color }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
          </svg>
        </div>
        <div className="pht">
          <h2>{job.title}</h2>
          <div className="sub">
            {fresh && !job.stale && <span className="b new">baru</span>}
            {job.stale && <span className="b exp">kedaluwarsa</span>}
            <span className="src" style={{ fontWeight: 600, color: "var(--ink)" }}>
              {job.source_label}
            </span>
            {job.company && <span>· {job.company}</span>}
            {job.location && <span className="loc">· {job.location}</span>}
            <span>· {ageLabel(ts)}</span>
          </div>
        </div>
        {slotClose}
      </div>

      <div className="pbdy">
        <div className="pmain">
          <div className="sec">
            <h3>Tentang pekerjaan</h3>
            <ReadMore desc={desc} />
          </div>

          {job.ai && (
            <div className="aiBox">
              <div className="aiHead">✦ Analisis AI</div>
              <p>{job.ai.ringkasan}</p>
              {job.ai.skill && job.ai.skill.length > 0 && (
                <>
                  <h4>Skill yang dicari</h4>
                  <div className="skl">
                    {job.ai.skill.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                </>
              )}
              {job.ai.cocok && (
                <>
                  <h4>Cocok untuk</h4>
                  <p>{job.ai.cocok}</p>
                </>
              )}
              {job.ai.tips && (
                <>
                  <h4>Tips melamar</h4>
                  <p>{job.ai.tips}</p>
                </>
              )}
            </div>
          )}

          {job.tags.length > 0 && (
            <div className="sec">
              <h3>Skill & teknologi</h3>
              <div className="rtags" style={{ display: "flex", marginTop: 0 }}>
                {job.tags.map((t) => (
                  <span key={t} className="rtag">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="aside">
          <div className="sumCard">
            {job.kind === "project" ? (
              <>
                <div className="lab">Budget</div>
                <div className="amt">
                  {bud ?? "Tidak disebut"}
                  {bud && job.budget_min && job.budget_max && job.budget_max > job.budget_min ? <small> / total</small> : null}
                </div>
              </>
            ) : (
              <>
                <div className="lab">Tipe</div>
                <div className="amt" style={{ fontSize: 17 }}>
                  Remote job
                </div>
              </>
            )}

            <div className="lab">Status penawaran</div>
            {job.kind === "project" ? (
              (job.bids ?? 0) > 0 ? (
                <div className="bidst warn">
                  ↗ <b>{job.bids} penawar</b>
                  <small>
                    {avg ? `rata-rata ${avgMoney(job, avg)} · ` : ""}
                    {compLabel(job.bids ?? 0)}
                  </small>
                </div>
              ) : (
                <div className="bidst ok">
                  <b>Belum ada yang mengajukan</b>
                  <small>jadi yang pertama melamar</small>
                </div>
              )
            ) : (
              <div className="bidst ok">
                <b>Apply langsung ke perusahaan</b>
                <small>tidak ada sistem penawaran di sumber ini</small>
              </div>
            )}

            <div className="lab">Detail</div>
            <div className="rows">
              <div>
                <span className="k">Kategori</span>
                <span className="v">{c.label}</span>
              </div>
              <div>
                <span className="k">Jenis</span>
                <span className="v">{job.kind === "project" ? "Proyek freelance" : "Remote job"}</span>
              </div>
              <div>
                <span className="k">Sumber</span>
                <span className="v">{job.source_label}</span>
              </div>
              {job.location && (
                <div>
                  <span className="k">Lokasi</span>
                  <span className="v">{job.location}</span>
                </div>
              )}
              <div>
                <span className="k">Diposting</span>
                <span className="v">{postedDate(ts)}</span>
              </div>
              {job.kind === "project" && (
                <div>
                  <span className="k">Penawaran</span>
                  <span className="v">{job.bids != null ? job.bids : "—"}</span>
                </div>
              )}
            </div>

            <a href={job.url} target="_blank" rel="noopener noreferrer" className="cta">
              Buka di {label} <span className="ar">↗</span>
            </a>
            <CopyButton url={job.url} />
            {job.kind === "project" && (
              <div className="adv">⚠ Periksa reputasi klien & scope di sumber asli sebelum memasang penawaran.</div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
