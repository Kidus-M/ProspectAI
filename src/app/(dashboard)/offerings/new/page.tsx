import { PageHeader } from "@/components/layout/page-header";
import { OfferingForm } from "@/components/offerings/offering-form";

export default function NewOfferingPage() {
  return (
    <>
      <PageHeader eyebrow="Offerings" title="Create offering" description="Scrape a product page or write the description yourself." />
      <OfferingForm />
    </>
  );
}
