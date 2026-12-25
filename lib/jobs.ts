import { getDb } from "./db";
import { CATS, SRC_LABEL } from "./cats";
import type { AiExplain, Filters, Job, Meta, RowMeta } from "./types";

function rowToJob(r: Record<string, unknown>): Job {
  let tags: string[] = [];
  try {
    tags = JSON.parse((r.tags as string) || "[]");
  } catch {
    tags = [];
  }
  let ai: AiExplain | null = null;
  try {
    ai = JSON.parse((r.ai_json as string) || "null");
  } catch {
    ai = null;
  }
  return {
    id: r.id as string,
    title: r.title as string,
    url: r.url as string,
    kind: (r.kind as "project" | "job") ?? "job",
    cat: r.cat as string,
    source: r.source as string,
    source_label: (r.source_label as string) ?? SRC_LABEL[r.source as string] ?? r.source,
    company: r.company === "None" || !r.company ? null : (r.company as string),
    location: r.location as string | null,
    budget_min: r.budget_min as number | null,
    budget_max: r.budget_max as number | null,
    currency: r.currency as string | null,
    bids: r.bids as number | null,
    bid_avg: r.bid_avg as number | null,
    desc: r.desc as string | null,
    summary: r.summary as string | null,
    tags,
    posted: r.posted as string | null,
    posted_ts: r.posted_ts as number | null,
    first_seen: r.first_seen as number,
    stale: (r.stale as number) === 1,
    ai,
    ai_ts: r.ai_ts as number | null,
  };
}

/** Bersihkan bid_avg ngawur (freelancer kadang lapor ø $153jt utk budget $1-5jt). */
export function cleanAvg(avg: number | null, bmax: number | null): number | null {
  if (avg == null) return null;
  if (bmax != null && (avg <= 0 || avg > bmax * 2)) return null;
  return avg;
}

type SqlArg = string | number | null;

function where(f: Filters): { sql: string; args: SqlArg[] } {
  const w: string[] = [];
  const a: SqlArg[] = [];
  if (!f.stale) w.push("stale=0");
  if (f.cat) {
    w.push("cat=?");
    a.push(f.cat);
  }
  if (f.kind) {
    w.push("kind=?");
    a.push(f.kind);
  }
  if (f.src) {
    w.push("source=?");
    a.push(f.src);
  }
  if (f.q) {
    w.push("(lower(title) LIKE '%'||lower(?)||'%' OR lower(summary) LIKE '%'||lower(?)||'%' OR lower(tags) LIKE '%'||lower(?)||'%' OR lower(company) LIKE '%'||lower(?)||'%')");
    a.push(f.q, f.q, f.q, f.q);
  }
  return { sql: w.length ? " WHERE " + w.join(" AND ") : "", args: a };
}

const ORDER: Record<string, string> = {
  new: "posted_ts IS NULL, posted_ts DESC, first_seen DESC",
  oldest: "posted_ts IS NULL, posted_ts ASC, first_seen ASC",
  budget: "budget_max IS NULL, budget_max DESC, posted_ts DESC",
  bids: "bids IS NULL, bids DESC, posted_ts DESC",
};

export function listJobs(f: Filters): { jobs: Job[]; total: number; pages: number } {
  const db = getDb();
  const w = where(f);
  const total = (db.prepare(`SELECT COUNT(*) n FROM jobs${w.sql}`).get(...w.args) as { n: number }).n;
  const pages = Math.max(1, Math.ceil(total / f.per));
  const page = Math.min(Math.max(1, f.page), pages);
  const order = ORDER[f.sort] ?? ORDER.new;
  const rows = db
    .prepare(`SELECT * FROM jobs${w.sql} ORDER BY ${order} LIMIT ? OFFSET ?`)
    .all(...w.args, f.per, (page - 1) * f.per) as Record<string, unknown>[];
  return { jobs: rows.map(rowToJob), total, pages };
}

export function getJob(id: string): Job | null {
  const db = getDb();
  const r = db.prepare("SELECT * FROM jobs WHERE id=?").get(id) as Record<string, unknown> | undefined;
  return r ? rowToJob(r) : null;
}

export function getMeta(): Meta {
  const db = getDb();
  const act = (db.prepare("SELECT COUNT(*) n FROM jobs WHERE stale=0").get() as { n: number }).n;
  const total = (db.prepare("SELECT COUNT(*) n FROM jobs").get() as { n: number }).n;
  const stale_count = total - act;
  const now = Math.floor(Date.now() / 1000);
  const new_count = (db.prepare("SELECT COUNT(*) n FROM jobs WHERE stale=0 AND posted_ts>=? AND posted_ts IS NOT NULL").get(now - 48 * 3600) as { n: number }).n;
  const new24 = (db.prepare("SELECT COUNT(*) n FROM jobs WHERE stale=0 AND posted_ts>=? AND posted_ts IS NOT NULL").get(now - 24 * 3600) as { n: number }).n;
  const projects = (db.prepare("SELECT COUNT(*) n FROM jobs WHERE stale=0 AND kind='project'").get() as { n: number }).n;
  const remote = (db.prepare("SELECT COUNT(*) n FROM jobs WHERE stale=0 AND kind='job'").get() as { n: number }).n;
  const ai = (db.prepare("SELECT COUNT(*) n FROM jobs WHERE stale=0 AND ai_json IS NOT NULL AND ai_json!=''").get() as { n: number }).n;
  const budget = (db.prepare("SELECT COALESCE(SUM(budget_max),0) s FROM jobs WHERE stale=0 AND kind='project' AND currency='USD' AND budget_max>0 AND budget_max<=200000").get() as { s: number }).s;
  const cats: RowMeta[] = (
    db.prepare("SELECT cat, COUNT(*) count FROM jobs WHERE stale=0 GROUP BY cat ORDER BY count DESC").all() as { cat: string; count: number }[]
  ).map((r) => ({ key: r.cat, label: CATS[r.cat]?.label ?? r.cat, count: r.count }));
  const sources: RowMeta[] = (
    db.prepare("SELECT source, COUNT(*) count FROM jobs WHERE stale=0 GROUP BY source ORDER BY count DESC").all() as { source: string; count: number }[]
  ).map((r) => ({ key: r.source, label: SRC_LABEL[r.source] ?? r.source, count: r.count }));
  const last = db.prepare("SELECT MAX(ts) ts FROM runs").get() as { ts: number | null };
  return {
    total,
    active: act,
    stale_count,
    new_count,
    new24,
    projects,
    remote,
    ai,
    budgetUsd: budget,
    cats,
    sources,
    refreshed: last.ts ? new Date(last.ts * 1000).toISOString() : null,
  };
}
