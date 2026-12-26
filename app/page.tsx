import Link from "next/link";
import { Suspense } from "react";
import FilterToolbar from "@/components/FilterToolbar";
import JobRow from "@/components/JobRow";
import Pagination from "@/components/Pagination";
import SearchBox from "@/components/SearchBox";
import { parseFilters } from "@/components/url";
import { CATS } from "@/lib/cats";
import { getMeta, listJobs } from "@/lib/jobs";

export const dynamic = "force-dynamic";

type SP = Promise<Record<string, string | string[] | undefined>>;

function toParams(raw: Record<string, string | string[] | undefined>): URLSearchParams {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string" && v) sp.set(k, v);
  }
  return sp;
}

export default async function Home({ searchParams }: { searchParams: SP }) {
  const sp = toParams(await searchParams);
  const filters = parseFilters(sp as never);
  const meta = getMeta();
  const { jobs, total, pages } = listJobs(filters);
  const page = Math.min(Math.max(1, filters.page), pages);
  const filtered = !!(filters.cat || filters.kind || filters.src || filters.q);

  const hrefFor = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams(sp.toString());
    p.delete("p");
    for (const [k, v] of Object.entries(patch)) {
      if (v == null) p.delete(k);
      else p.set(k, v);
    }
    const s = p.toString();
    return s ? `/?${s}` : "/";
  };

  return (
    <>
      <section className="band">
        <div className="in">
          <h1>
            Radar <em>lowongan</em> freelance &amp; remote
          </h1>
          <p>Di-scrape otomatis dari {meta.sources.length} sumber, tiap lowongan dianalisis AI — skill yang dicari, kecocokan, dan tips melamar.</p>
          <Suspense>
            <SearchBox />
          </Suspense>
          <div className="statline">
            <span className="pill hl">
              <b>{meta.active.toLocaleString("id-ID")}</b> lowongan aktif
            </span>
            <span className="pill">
              <b>{meta.projects.toLocaleString("id-ID")}</b> proyek freelance
            </span>
            <span className="pill">
              <b>{meta.remote.toLocaleString("id-ID")}</b> remote job
            </span>
            <span className="pill">
              +<b>{meta.new24.toLocaleString("id-ID")}</b> baru 24 jam
            </span>
            <span className="pill">
              ≈<b>${Math.round(meta.budgetUsd / 1000).toLocaleString("id-ID")}k</b> budget terbuka
            </span>
            <span className="pill hl">
              ✦ <b>{meta.ai.toLocaleString("id-ID")}</b> analisis AI
            </span>
          </div>
        </div>
      </section>

      <main className="wrap">
        <Suspense>
          <FilterToolbar cats={meta.cats} sources={meta.sources} active={meta.active} count={total} staleShown={filters.stale} />
        </Suspense>

        <div className="chips">
          <Link href={hrefFor({ cat: null })} className={`chip${!filters.cat ? " on" : ""}`} scroll={false}>
            Semua <b>{meta.active}</b>
          </Link>
          {meta.cats.map((c) => (
            <Link
              key={c.key}
              href={hrefFor({ cat: c.key === filters.cat ? null : c.key })}
              className={`chip${filters.cat === c.key ? " on" : ""}`}
              scroll={false}
            >
              {CATS[c.key]?.label ?? c.label} <b>{c.count}</b>
            </Link>
          ))}
        </div>

        {jobs.length === 0 ? (
          <div className="none">
            <div className="big">Tidak ada lowongan yang cocok</div>
            Coba hapus filter atau kata kunci pencarian.
          </div>
        ) : (
          <div className="joblist">
            {jobs.map((j) => (
              <JobRow key={j.id} job={j} />
            ))}
          </div>
        )}

        <Suspense>
          <Pagination pages={pages} page={page} per={filters.per} />
        </Suspense>
        <p style={{ textAlign: "center", color: "var(--ink3)", fontSize: 12, marginTop: 14 }}>
          {filtered ? `${total.toLocaleString("id-ID")} hasil` : `${meta.active.toLocaleString("id-ID")} lowongan aktif`} · halaman {page} dari {pages} · data
          diperbarui {meta.refreshed ? new Date(meta.refreshed).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "—"}
        </p>
      </main>
    </>
  );
}
