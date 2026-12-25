import Link from "next/link";
import { CATS } from "@/lib/cats";
import { ageLabel, avgMoney, cleanAvgFor, compLabel, isNew, moneyShort } from "@/lib/format";
import type { Job } from "@/lib/types";
import { ArrowIcon, CatIcon } from "./icons";

export default function JobRow({ job }: { job: Job }) {
  const c = CATS[job.cat] ?? { label: job.cat, icon: "code", color: "#60a5fa" };
  const bud = moneyShort(job);
  const avg = cleanAvgFor(job);
  const fresh = isNew(job.posted_ts ?? job.first_seen);
  const age = ageLabel(job.posted_ts ?? job.first_seen);

  return (
    <Link href={`/job/${job.id}`} scroll={false} className={`row${job.stale ? " stale" : ""}`} prefetch={false}>
      <div className="tile" style={{ background: `${c.color}1f`, color: c.color === "#fbbf24" ? "#a16207" : c.color === "#34d399" ? "#0f7a5a" : c.color }}>
        <CatIcon icon={c.icon} />
      </div>
      <div className="rbody">
        <div className="ttl">
          {job.title}
          {fresh && !job.stale && <span className="b new">baru</span>}
          {job.stale && <span className="b exp">kedaluwarsa</span>}
          {job.ai && <span className="aiTag">✦ AI</span>}
        </div>
        <div className="rm">
          <span className="src">{job.source_label}</span>
          {job.company && <span>· {job.company}</span>}
          {job.location && <span className="loc">· {job.location}</span>}
        </div>
        <div className="rp">
          {bud && <span className="pb">{bud}</span>}
          {job.kind === "project" ? (
            (job.bids ?? 0) > 0 ? (
              <span className="pb bid-n">
                ↗ {job.bids} penawaran{avg ? ` · ø ${avgMoney(job, avg)}` : ""}
              </span>
            ) : (
              <span className="pb bid-0">belum ada penawaran</span>
            )
          ) : (
            <span className="pb bid-n">apply langsung</span>
          )}
          <span className="pb age">
            <span className="ago">{age}</span>
          </span>
        </div>
        {job.tags.length > 0 && (
          <div className="rtags">
            {job.tags.slice(0, 4).map((t) => (
              <span key={t} className="rtag">
                {t}
              </span>
            ))}
            {job.tags.length > 4 && <span className="rtag more">+{job.tags.length - 4}</span>}
          </div>
        )}
      </div>
      <div className="rside">
        <span className="chev">
          <ArrowIcon />
        </span>
      </div>
    </Link>
  );
}

export { compLabel };
