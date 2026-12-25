"use client";

import { useMemo, useState } from "react";
import { descBlocks } from "@/lib/format";

const LIMIT = 3200;

export default function ReadMore({ desc }: { desc: string }) {
  const full = useMemo(() => descBlocks(desc), [desc]);
  const short = useMemo(() => {
    const cut = desc.slice(0, LIMIT).replace(/\s+\S*$/, "") + "…";
    return descBlocks(cut);
  }, [desc]);
  const [open, setOpen] = useState(desc.length <= LIMIT);
  const blocks = open ? full : short;

  return (
    <>
      {blocks.map((b, i) =>
        b.type === "ul" ? (
          <ul key={i} className="dlist">
            {b.items.map((it, j) => (
              <li key={j}>{it}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{b.text}</p>
        )
      )}
      {desc.length > LIMIT && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          style={{
            border: "1px solid var(--line2)",
            background: "#fff",
            borderRadius: 9,
            padding: "8px 14px",
            fontWeight: 600,
            fontSize: 13,
            color: "var(--ink2)",
            marginTop: 4,
          }}
        >
          {open ? "Tutup ↓" : "Baca selengkapnya ↓"}
        </button>
      )}
    </>
  );
}
