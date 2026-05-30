"use client";

import { PromptEditor } from "@/components/prompts/prompt-editor";
import { Skeleton } from "@/components/ui/skeleton";
import { useCachedFetch } from "@/hooks/use-cached-fetch";

export function PromptEdit({ id }: { id?: string }) {
  const promptKey = id && id !== "new" ? `/api/prompts/${id}` : null;
  const { data: prompt, loading } = useCachedFetch<any>(promptKey);

  if (!id || id === "new") return <PromptEditor />;
  return prompt ? <PromptEditor initial={prompt} /> : loading ? <Skeleton lines={5} /> : <div className="card muted">Prompt not found.</div>;
}
