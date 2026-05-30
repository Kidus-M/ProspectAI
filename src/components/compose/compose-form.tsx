"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MessageOutput, MessageView } from "@/components/compose/message-output";

type Option = { id: string; name: string; description?: string; content?: string; synthesizedContext?: string; title?: string; company?: string };

export function ComposeForm() {
  const [offerings, setOfferings] = useState<Option[]>([]);
  const [prompts, setPrompts] = useState<Option[]>([]);
  const [prospects, setProspects] = useState<Option[]>([]);
  const [offeringId, setOfferingId] = useState("");
  const [promptId, setPromptId] = useState("");
  const [prospectId, setProspectId] = useState("");
  const [adjustment, setAdjustment] = useState("");
  const [message, setMessage] = useState<MessageView>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([fetch("/api/offerings"), fetch("/api/prompts"), fetch("/api/prospects")])
      .then(async ([offeringRes, promptRes, prospectRes]) => {
        const [offeringData, promptData, prospectData] = await Promise.all([offeringRes.json(), promptRes.json(), prospectRes.json()]);
        setOfferings(offeringData);
        setPrompts(promptData);
        setProspects(prospectData);
        setOfferingId(offeringData[0]?.id ?? "");
        setPromptId(promptData[0]?.id ?? "");
        setProspectId(prospectData[0]?.id ?? "");
      })
      .catch(() => undefined);
  }, []);

  const prospect = useMemo(() => prospects.find((item) => item.id === prospectId), [prospects, prospectId]);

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
        <Button onClick={generate} disabled={loading || !offeringId || !promptId || !prospectId}>
          {loading ? <RefreshCw size={16} /> : <Send size={16} />}
          {loading ? "Generating..." : "Generate message"}
        </Button>
        {error ? <p className="toast">{error}</p> : null}
      </div>
      <MessageOutput message={message} onDelete={remove} />
      <div className="card stack">
        <h2>Prospect context</h2>
        <p className="muted">{prospect ? [prospect.title, prospect.company].filter(Boolean).join(" at ") : "No prospect selected"}</p>
        <div className="message muted">{prospect?.synthesizedContext || "Add sources to this prospect and synthesize context for better personalization."}</div>
      </div>
    </div>
  );
}
