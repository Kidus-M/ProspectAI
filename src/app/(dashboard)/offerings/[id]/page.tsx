import { PageHeader } from "@/components/layout/page-header";
import { OfferingEdit } from "@/components/offerings/offering-edit";

export default async function OfferingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <PageHeader eyebrow="Offerings" title="Edit offering" description="Refine the source material used during generation." />
      <OfferingEdit id={id} />
    </>
  );
}
