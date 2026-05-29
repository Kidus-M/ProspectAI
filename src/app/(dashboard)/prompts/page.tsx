"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { PromptCard, PromptView } from "@/components/prompts/prompt-card";

export default function PromptsPage() {
  const [prompts, setPrompts] = useState<PromptView[]>([]);
  useEffect(() => {
    fetch("/api/prompts").then(async (response) => response.ok && setPrompts(await response.json()));
  }, []);
  return (
    <>
      <PageHeader
        eyebrow="Prompts"
        title="Control the voice"
        description="Prompts define the message style, boundaries, and structure."
        action={
          <Link href="/prompts/new">
            <Button>
              <Plus size={16} />
              Create prompt
            </Button>
          </Link>
        }
      />
      <div className="grid grid-2">{prompts.map((prompt) => <PromptCard key={prompt.id} prompt={prompt} />)}</div>
    </>
  );
}
