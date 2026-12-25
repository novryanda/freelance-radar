"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { patchParams } from "./url";

export default function SearchBox() {
  const router = useRouter();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [focused, setFocused] = useState(false);

  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(sp.get("q") !== q ? patchParams(sp, { q: q.trim() || null, p: null }) : patchParams(sp, { p: null }), {
          scroll: false,
        });
      }}
    >
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Cari judul, skill, perusahaan…"
        aria-label="Cari lowongan"
        style={focused ? undefined : undefined}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      <button type="submit">Cari</button>
    </form>
  );
}
