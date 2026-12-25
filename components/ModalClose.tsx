"use client";

import { useRouter } from "next/navigation";

/** Tombol tutup modal (intercepting route) — kembali ke daftar. */
export default function ModalClose() {
  const router = useRouter();
  return (
    <button type="button" className="x" aria-label="Tutup" onClick={() => router.back()}>
      ✕
    </button>
  );
}
