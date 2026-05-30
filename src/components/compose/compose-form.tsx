"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/ui/markdown";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageOutput, MessageView } from "@/components/compose/message-output";
import { invalidateCachedFetch, useCachedFetch } from "@/hooks/use-cached-fetch";

type Option = { id: string; name: string; description?: string; content?: string; synthesizedContext?: string; title?: string; company?: string };

export function ComposeForm() {
  const { data: offerings = [], loading: offeringsLoading } = useCachedFetch<Option[]>("/api/offerings", []);
  const { data: prompts = [], loading: promptsLoading } = useCachedFetch<Option[]>("/api/prompts", []);
  const { data: prospects = [], loading: prospectsLoading } = useCachedFetch<Option[]>("/api/prospects", []);
  const [offeringId, setOfferingId] = useState("");
  const [promptId, setPromptId] = useState("");
  const [prospectId, setProspectId] = useState("");
  const [adjustment, setAdjustment] = useState("");
  const [message, setMessage] = useState<MessageView>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setOfferingId((current) => current || offerings[0]?.id || "");
  }, [offerings]);

  useEffect(() => {
    setPromptId((current) => current || prompts[0]?.id || "");
  }, [prompts]);

  useEffect(() => {
    setProspectId((current) => current || prospects[0]?.id || "");
  }, [prospects]);

  const prospect = useMemo(() => prospects.find((item) => item.id === prospectId), [prospects, prospectId]);
  const optionsLoading = offeringsLoading || promptsLoading || prospectsLoading;

  async function generate() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offeringId, promptId, prospectId, adjustment })
      });
      const data = await response.json();
      if (response.ok) {
        invalidateCachedFetch("/api/conversations");
        invalidateCachedFetch("/api/analytics");
        setMessage(data.message ?? { content: data.content });
        return;
      }
      setError(data.error || "Could not generate a message.");
    } catch {
      setError("Could not generate a message.");
    } finally {
      setLoading(false);
    }
  }

  async function remove() {
    if (!message?.id) return;
    await fetch(`/api/messages/${message.id}`, { method: "DELETE" });
    setMessage(undefined);
  }

  return (
    <div className="compose-grid">
      <div className="card stack">
        {optionsLoading ? <Skeleton lines={4} style={{ boxShadow: "none" }} /> : null}
        <label className="label">
          Offering
          <select className="select" value={offeringId} onChange={(event) => setOfferingId(event.target.value)}>
            {offerings.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="label">
          Prompt
          <select className="select" value={promptId} onChange={(event) => setPromptId(event.target.value)}>
            {prompts.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="label">
          Prospect
          <select className="select" value={prospectId} onChange={(event) => setProspectId(event.target.value)}>
            {prospects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="label">
          Quick adjustment
          <select className="select" value={adjustment} onChange={(event) => setAdjustment(event.target.value)}>
            <option value="">Default angle</option>
            <option value="Make it warmer and more conversational.">Warmer</option>
            <option value="Make it shorter and more direct.">Shorter</option>
            <option value="Lead with a business impact angle.">Business impact</option>
          </select>
        </label>
        <Button onClick={generate} disabled={optionsLoading || loading || !offeringId || !promptId || !prospectId}>
          {loading ? <RefreshCw size={16} /> : <Send size={16} />}
          {loading ? "Generating..." : "Generate message"}
        </Button>
        {error ? <p className="toast">{error}</p> : null}
      </div>
      <MessageOutput message={message} loading={loading} onDelete={remove} />
      <div className="card stack">
        <h2>Prospect context</h2>
        <p className="muted">{prospect ? [prospect.title, prospect.company].filter(Boolean).join(" at ") : "No prospect selected"}</p>
        <Markdown content={prospect?.synthesizedContext || "Add sources to this prospect and synthesize context for better personalization."} className="muted" />
      </div>
    </div>
  );
}
