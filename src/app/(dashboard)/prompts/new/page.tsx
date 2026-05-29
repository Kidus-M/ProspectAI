import { PageHeader } from "@/components/layout/page-header";
import { PromptEdit } from "@/components/prompts/prompt-edit";

export default function NewPromptPage() {
  return (
    <>
      <PageHeader eyebrow="Prompts" title="Create prompt" description="Set the rules the AI should follow." />
      <PromptEdit id="new" />
    </>
  );
}
