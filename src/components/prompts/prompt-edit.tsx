"use client";

import { useEffect, useState } from "react";
import { PromptEditor } from "@/components/prompts/prompt-editor";

export function PromptEdit({ id }: { id?: string }) {
  const [prompt, setPrompt] = useState<any>();
  useEffect(() => {
    if (!id || id === "new") return;
    fetch(`/api/prompts/${id}`).then(async (response) => response.ok && setPrompt(await response.json()));
  }, [id]);
  if (!id || id === "new") return <PromptEditor />;
  return prompt ? <PromptEditor initial={prompt} /> : <div className="card muted">Loading prompt...</div>;
}
