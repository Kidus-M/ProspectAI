"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SourceInput, ProspectSourceDraft } from "@/components/prospects/source-input";
import { invalidateCachedFetch } from "@/hooks/use-cached-fetch";

type Prospect = {
  id?: string;
  name: string;
  title?: string | null;
  company?: string | null;
  notes?: string | null;
  synthesizedContext?: string | null;
  sources?: ProspectSourceDraft[];
};

export function ProspectForm({ initial }: { initial?: Prospect }) {
  const router = useRouter();
  const [prospect, setProspect] = useState<Prospect>(initial ?? { name: "", title: "", company: "", notes: "", synthesizedContext: "", sources: [] });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const sources = prospect.sources ?? [];

  function setSource(index: number, source: ProspectSourceDraft) {
    setProspect({ ...prospect, sources: sources.map((item, itemIndex) => (itemIndex === index ? source : item)) });
  }

  async function synthesize(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setMessage("");
    const response = await fetch("/api/prospects/synthesize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sources })
    });
    const data = await response.json();
    setLoading(false);
    if (data.warning) setMessage(data.warning);
    if (response.ok) {
      setProspect({ ...prospect, synthesizedContext: data.synthesizedContext });
    }
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setMessage("");
    const response = await fetch(initial?.id ? `/api/prospects/${initial.id}` : "/api/prospects", {
      method: initial?.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...prospect, synthesize: false })
    });
    const data = await response.json();
    setLoading(false);
    if (data.warning) setMessage(data.warning);
    if (!response.ok) {
      setMessage(data.error || "Could not save prospect.");
      return;
    }
    invalidateCachedFetch("/api/prospects");
    invalidateCachedFetch("/api/analytics");
    router.push("/prospects");
    router.refresh();
  }

  async function remove() {
    if (!initial?.id) return;
    if (loading) return;
    setLoading(true);
    await fetch(`/api/prospects/${initial.id}`, { method: "DELETE" });
    invalidateCachedFetch("/api/prospects");
    invalidateCachedFetch("/api/analytics");
    router.push("/prospects");
    router.refresh();
  }

  return (
    <form className="stack" onSubmit={save}>
      <div className="card stack">
        <div className="grid grid-3">
          <label className="label">
            Name
            <Input value={prospect.name} onChange={(event) => setProspect({ ...prospect, name: event.target.value })} required />
          </label>
          <label className="label">
            Title
            <Input value={prospect.title ?? ""} onChange={(event) => setProspect({ ...prospect, title: event.target.value })} />
          </label>
          <label className="label">
            Company
            <Input value={prospect.company ?? ""} onChange={(event) => setProspect({ ...prospect, company: event.target.value })} />
          </label>
        </div>
        <label className="label">
          Notes
          <Textarea value={prospect.notes ?? ""} onChange={(event) => setProspect({ ...prospect, notes: event.target.value })} />
        </label>
      </div>
      <div className="card stack">
        <div className="row between">
          <h2 style={{ margin: 0 }}>Sources</h2>
          <Button type="button" className="secondary" onClick={() => setProspect({ ...prospect, sources: [...sources, { sourceType: "personal_site", url: "", extractedContent: "" }] })}>
            <Plus size={16} />
            Add source
          </Button>
        </div>
        {sources.map((source, index) => (
          <SourceInput
            key={index}
            source={source}
            onChange={(next) => setSource(index, next)}
            onRemove={() => setProspect({ ...prospect, sources: sources.filter((_, itemIndex) => itemIndex !== index) })}
          />
        ))}
      </div>
      <div className="card stack">
        <div className="row between">
          <h2 style={{ margin: 0 }}>Synthesized context</h2>
          <Button type="button" className="secondary" onClick={synthesize} disabled={loading || !sources.length}>
            {loading ? "Working..." : "Synthesize context"}
          </Button>
        </div>
        <Textarea value={prospect.synthesizedContext ?? ""} onChange={(event) => setProspect({ ...prospect, synthesizedContext: event.target.value })} />
      </div>
      <div className="row between">
        <Button disabled={loading}>
          <Save size={16} />
          {loading ? "Saving..." : "Save prospect"}
        </Button>
        {initial?.id ? (
          <Button type="button" className="danger" onClick={remove} disabled={loading}>
            <Trash2 size={16} />
            Delete
          </Button>
        ) : null}
      </div>
      {message ? <p className="toast">{message}</p> : null}
    </form>
  );
}
