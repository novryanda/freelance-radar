import type { ReadonlyURLSearchParams } from "next/navigation";

export function patchParams(
  sp: ReadonlyURLSearchParams,
  patch: Record<string, string | null>,
  drop: string[] = []
): string {
  const p = new URLSearchParams(sp.toString());
  for (const k of drop) p.delete(k);
  for (const [k, v] of Object.entries(patch)) {
    if (v == null || v === "") p.delete(k);
    else p.set(k, v);
  }
  const s = p.toString();
  return s ? `?${s}` : "/";
}

export function parseFilters(sp: ReadonlyURLSearchParams) {
  const num = (k: string, d: number) => {
    const v = sp.get(k);
    const n = v ? parseInt(v, 10) : NaN;
    return Number.isFinite(n) && n > 0 ? n : d;
  };
  return {
    cat: sp.get("cat") ?? "",
    kind: sp.get("kind") ?? "",
    sort: sp.get("sort") ?? "new",
    src: sp.get("src") ?? "",
    q: sp.get("q") ?? "",
    stale: sp.get("stale") === "1",
    page: num("p", 1),
    per: [30, 60, 120].includes(num("per", 30)) ? num("per", 30) : 30,
  };
}
