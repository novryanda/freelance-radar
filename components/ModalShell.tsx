"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

/** Overlay + panel untuk modal intercepting route (/job/[id]). */
export default function ModalShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.back();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [router]);
  return (
    <>
      <div className="ov" onClick={() => router.back()} aria-hidden />
      <div className="panel" role="dialog" aria-modal="true">
        {children}
      </div>
    </>
  );
}
