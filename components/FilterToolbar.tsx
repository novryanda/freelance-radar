"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SORTS } from "@/lib/cats";
import type { RowMeta } from "@/lib/types";
import { patchParams } from "./url";

export default function FilterToolbar({
  cats,
  sources,
  active,
  count,
  staleShown,
}: {
  cats: RowMeta[];
  sources: RowMeta[];
  active: number;
  count: number;
  staleShown: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const go = (patch: Record<string, string | null>, drop: string[] = []) => {
    router.push(pathname + patchParams(sp, patch, drop), { scroll: false });
  };
  const set = (k: string) => (e: React.ChangeEvent<HTMLSelectElement>) => go({ [k]: e.target.value || null, p: null });

  return (
    <div className="toolbar">
      <span className="sel">
        <select aria-label="Kategori" value={sp.get("cat") ?? ""} onChange={set("cat")}>
          <option value="">Semua kategori</option>
          {cats.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label} ({c.count})
            </option>
          ))}
        </select>
      </span>
      <span className="sel">
        <select aria-label="Jenis" value={sp.get("kind") ?? ""} onChange={set("kind")}>
          <option value="">Proyek + job</option>
          <option value="project">Proyek freelance</option>
          <option value="job">Remote job</option>
        </select>
      </span>
      <span className="sel">
        <select aria-label="Urutkan" value={sp.get("sort") ?? "new"} onChange={set("sort")}>
          {Object.entries(SORTS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </span>
      <span className="sel">
        <select aria-label="Sumber" value={sp.get("src") ?? ""} onChange={set("src")}>
          <option value="">Semua sumber</option>
          {sources.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label} ({s.count})
            </option>
          ))}
        </select>
      </span>
      <span className="countline">
        <b>{count.toLocaleString("id-ID")}</b> {count === active ? "lowongan aktif" : `hasil dari ${active.toLocaleString("id-ID")} aktif`}
      </span>
      <span className="spacer" />
      <button
        type="button"
        className={`tglbtn${staleShown ? " on" : ""}`}
        onClick={() => go({ stale: staleShown ? null : "1", p: null })}
      >
        <span className="sw" /> Tampilkan kedaluwarsa
      </button>
    </div>
  );
}

