"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { patchParams } from "./url";

function pageWindow(pages: number[], cur: number): (number | "…")[] {
  if (pages.length <= 7) return pages;
  const out: (number | "…")[] = [];
  for (const p of pages) {
    if (p === 1 || p === pages.length || Math.abs(p - cur) <= 1) out.push(p);
    else if (out[out.length - 1] !== "…") out.push("…");
  }
  return out;
}

export default function Pagination({ pages, page, per }: { pages: number; page: number; per: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const sp = useSearchParams();
  const nums = Array.from({ length: pages }, (_, i) => i + 1);

  const hrefFor = (p: number) => {
    const clamped = Math.min(Math.max(1, p), pages);
    return pathname + patchParams(sp, { p: clamped > 1 ? String(clamped) : null });
  };
  const goPer = (v: number) => pathname + patchParams(sp, { per: v > 30 ? String(v) : null, p: null });

  return (
    <div className="pager">
      <Link className={`pg${page <= 1 ? " ell" : ""}`} href={hrefFor(Math.max(1, page - 1))} aria-label="Sebelumnya" scroll={false} aria-disabled={page <= 1}>
        ←
      </Link>
      {pageWindow(nums, page).map((n, i) =>
        n === "…" ? (
          <span key={`e${i}`} className="pg ell">
            …
          </span>
        ) : (
          <Link key={n} className={`pg${n === page ? " on" : ""}`} href={hrefFor(n)} scroll={false}>
            {n}
          </Link>
        )
      )}
      <Link className={`pg${page >= pages ? " ell" : ""}`} href={hrefFor(Math.min(pages, page + 1))} aria-label="Berikutnya" scroll={false} aria-disabled={page >= pages}>
        →
      </Link>
      <select
        className="pgsel"
        value={String(per)}
        onChange={(e) => {
          const v = parseInt(e.target.value, 10) || 30;
          router.push(goPer(v), { scroll: false });
        }}
        aria-label="Baris per halaman"
      >
        {[30, 60, 120].map((v) => (
          <option key={v} value={String(v)}>
            {v} / hal
          </option>
        ))}
      </select>
    </div>
  );
}
