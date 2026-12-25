import Link from "next/link";
import { notFound } from "next/navigation";
import JobDetail from "@/components/JobDetail";
import { getJob } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = getJob(decodeURIComponent(id));
  if (!job) notFound();

  return (
    <main className="wrap" style={{ maxWidth: 940, paddingTop: 20 }}>
      <Link
        href="/"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          fontWeight: 600,
          fontSize: 13,
          color: "var(--ink2)",
          marginBottom: 12,
        }}
      >
        ← Kembali ke daftar
      </Link>
      <div className="panel" style={{ position: "static", transform: "none", width: "100%", borderRadius: "var(--r2)", boxShadow: "0 1px 3px rgba(20,24,20,.06)", maxHeight: "none" }}>
        <JobDetail job={job} slotClose={<Link href="/" className="x" aria-label="Tutup">✕</Link>} />
      </div>
    </main>
  );
}
