"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ScanText, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Toast } from "@/components/ui/toast";
import { invalidateCachedFetch } from "@/hooks/use-cached-fetch";

type Offering = {
  id?: string;
  name: string;
  description: string;
  sourceUrl?: string | null;
  extractedContent?: string | null;
};

export function OfferingForm({ initial }: { initial?: Offering }) {
  const router = useRouter();
  const [offering, setOffering] = useState<Offering>(initial ?? { name: "", description: "", sourceUrl: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function scrape() {
    if (!offering.sourceUrl) return;
    setLoading(true);
    const response = await fetch("/api/scrape", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: offering.sourceUrl })
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setMessage(data.error || "Scrape failed.");
      return;
    }
    setOffering((current) => ({
      ...current,
      name: current.name || data.title,
      description: data.content,
      extractedContent: data.content
    }));
    setMessage(data.warning || "Content extracted.");
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    const response = await fetch(initial?.id ? `/api/offerings/${initial.id}` : "/api/offerings", {
      method: initial?.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(offering)
    });
    setLoading(false);
    if (!response.ok) {
      const data = await response.json();
      setMessage(data.error || "Save failed.");
      return;
    }
    invalidateCachedFetch("/api/offerings");
    invalidateCachedFetch("/api/analytics");
    router.push("/offerings");
    router.refresh();
  }

  async function remove() {
    if (!initial?.id) return;
    await fetch(`/api/offerings/${initial.id}`, { method: "DELETE" });
    invalidateCachedFetch("/api/offerings");
    invalidateCachedFetch("/api/analytics");
    router.push("/offerings");
    router.refresh();
  }

  return (
    <form className="card stack" onSubmit={save}>
      <label className="label">
        Name
        <Input value={offering.name} onChange={(event) => setOffering({ ...offering, name: event.target.value })} required />
      </label>
      <label className="label">
        Source URL
        <div className="row">
          <Input value={offering.sourceUrl ?? ""} onChange={(event) => setOffering({ ...offering, sourceUrl: event.target.value })} />
          <Button type="button" className="secondary" onClick={scrape} disabled={loading || !offering.sourceUrl}>
            <ScanText size={16} />
            Scrape
          </Button>
        </div>
      </label>
      <label className="label">
        Description
        <Textarea value={offering.description} onChange={(event) => setOffering({ ...offering, description: event.target.value })} required />
      </label>
      <div className="card" style={{ boxShadow: "none" }}>
        <strong>Offering help</strong>
        <p className="muted" style={{ marginBottom: 0 }}>
          Capture the outcome, buyer, proof, and constraints. This is the source material the AI uses to make the outreach specific.
        </p>
      </div>
      <div className="row between">
        <Button disabled={loading}>
          <Save size={16} />
          Save offering
        </Button>
        {initial?.id ? (
          <Button type="button" className="danger" onClick={remove}>
            <Trash2 size={16} />
            Delete
          </Button>
        ) : null}
      </div>
      <Toast message={message} />
    </form>
  );
}
