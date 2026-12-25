import { notFound } from "next/navigation";
import JobDetail from "@/components/JobDetail";
import ModalClose from "@/components/ModalClose";
import ModalShell from "@/components/ModalShell";
import { getJob } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export default async function JobModal({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = getJob(decodeURIComponent(id));
  if (!job) notFound();

  return (
    <ModalShell>
      <JobDetail job={job} slotClose={<ModalClose />} />
    </ModalShell>
  );
}
