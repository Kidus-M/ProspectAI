"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { invalidateCachedFetch } from "@/hooks/use-cached-fetch";

export function ReplyInput({ conversationId, onCreated }: { conversationId: string; onCreated: () => void }) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(generateFollowUp: boolean) {
    if (!content) return;
    setLoading(true);
    await fetch(`/api/conversations/${conversationId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, role: "prospect_reply", generateFollowUp })
    });
    setContent("");
    setLoading(false);
    invalidateCachedFetch("/api/conversations");
    invalidateCachedFetch("/api/analytics");
    onCreated();
  }

  return (
    <div className="card stack">
      <h2>Prospect reply</h2>
      <Textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder="Paste the prospect reply..." />
      <div className="row">
        <Button className="secondary" disabled={loading || !content} onClick={() => submit(false)}>
          Save reply
        </Button>
        <Button disabled={loading || !content} onClick={() => submit(true)}>
          <Send size={16} />
          Generate follow-up
        </Button>
      </div>
    </div>
  );
}
