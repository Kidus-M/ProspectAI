"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Save, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { invalidateCachedFetch } from "@/hooks/use-cached-fetch";
import { defaultPrompt } from "@/lib/utils";

type Prompt = { id?: string; name: string; content: string; isDefault: boolean };

const templates = [
  "Concise, warm, and specific. One clear reason for reaching out, one proof point, one low-friction ask.",
  "Founder-to-founder tone. Direct, useful, respectful of time, and grounded in recent work.",
  "Enterprise sales tone. Mention business impact, reduce risk, and ask for the right owner."
];

export function PromptEditor({ initial }: { initial?: Prompt }) {
  const router = useRouter();
  const [prompt, setPrompt] = useState<Prompt>(initial ?? { name: "New outreach prompt", content: defaultPrompt, isDefault: false });

  async function save(event: React.FormEvent) {
    event.preventDefault();
    await fetch(initial?.id ? `/api/prompts/${initial.id}` : "/api/prompts", {
      method: initial?.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prompt)
    });
    invalidateCachedFetch("/api/prompts");
    router.push("/prompts");
    router.refresh();
  }

  async function remove() {
    if (!initial?.id) return;
    await fetch(`/api/prompts/${initial.id}`, { method: "DELETE" });
    invalidateCachedFetch("/api/prompts");
    router.push("/prompts");
    router.refresh();
  }

  return (
    <form className="card stack" onSubmit={save}>
      <label className="label">
        Name
        <Input value={prompt.name} onChange={(event) => setPrompt({ ...prompt, name: event.target.value })} required />
      </label>
      <label className="label">
        Prompt
        <Textarea style={{ minHeight: 320 }} value={prompt.content} onChange={(event) => setPrompt({ ...prompt, content: event.target.value })} required />
      </label>
      <div className="row between">
        <label className="row">
          <input type="checkbox" checked={prompt.isDefault} onChange={(event) => setPrompt({ ...prompt, isDefault: event.target.checked })} />
          Set as default
        </label>
        <span className="muted">{prompt.content.length} characters</span>
      </div>
      <div className="grid grid-3">
        {templates.map((template) => (
          <button key={template} type="button" className="card" onClick={() => setPrompt({ ...prompt, content: template })}>
            <Sparkles size={16} />
            <p className="muted" style={{ marginBottom: 0 }}>
              {template}
            </p>
          </button>
        ))}
      </div>
      <div className="row between">
        <Button>
          <Save size={16} />
          Save prompt
        </Button>
        {initial?.id ? (
          <Button type="button" className="danger" onClick={remove}>
            <Trash2 size={16} />
            Delete
          </Button>
        ) : null}
      </div>
    </form>
  );
}
