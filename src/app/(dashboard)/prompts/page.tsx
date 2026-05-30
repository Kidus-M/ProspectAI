"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { SkeletonGrid } from "@/components/ui/skeleton";
import { PromptCard, PromptView } from "@/components/prompts/prompt-card";
import { useCachedFetch } from "@/hooks/use-cached-fetch";

export default function PromptsPage() {
  const { data: prompts = [], loading } = useCachedFetch<PromptView[]>("/api/prompts", []);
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
      {loading ? (
        <SkeletonGrid count={2} className="grid grid-2" />
      ) : prompts.length ? (
        <div className="grid grid-2">{prompts.map((prompt) => <PromptCard key={prompt.id} prompt={prompt} />)}</div>
      ) : (
        <div className="card">
          <h2>No prompts yet</h2>
          <p className="muted">Create a prompt to control generated message voice and structure.</p>
        </div>
      )}
    </>
  );
}
