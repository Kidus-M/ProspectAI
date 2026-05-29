import { PageHeader } from "@/components/layout/page-header";
import { PromptEdit } from "@/components/prompts/prompt-edit";

export default async function PromptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <PageHeader eyebrow="Prompts" title="Edit prompt" description="Tune the outreach instructions." />
      <PromptEdit id={id} />
    </>
  );
}
