import { PageHeader } from "@/components/layout/page-header";
import { ComposeForm } from "@/components/compose/compose-form";

export default function ComposePage() {
  return (
    <>
      <PageHeader eyebrow="Compose" title="Generate personalized outreach" description="Blend an offering, a prompt, and prospect research into a message." />
      <ComposeForm />
    </>
  );
}
