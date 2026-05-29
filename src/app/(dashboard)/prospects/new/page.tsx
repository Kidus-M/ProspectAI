import { PageHeader } from "@/components/layout/page-header";
import { ProspectForm } from "@/components/prospects/prospect-form";

export default function NewProspectPage() {
  return (
    <>
      <PageHeader eyebrow="Prospects" title="Add prospect" description="Add profile sources, screenshot context, and notes." />
      <ProspectForm />
    </>
  );
}
