"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ReplyInput } from "@/components/conversations/reply-input";

type Conversation = {
  id: string;
  prospect?: { name: string; synthesizedContext?: string | null };
  offering?: { name: string };
  messages?: { id: string; content: string; role: string; createdAt: string }[];
};

export function ConversationThread({ id }: { id: string }) {
  const [conversation, setConversation] = useState<Conversation>();

  const load = useCallback(async () => {
    const response = await fetch(`/api/conversations/${id}`);
    if (response.ok) setConversation(await response.json());
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (!conversation) return <div className="card muted">Loading conversation...</div>;

  return (
    <div className="split">
      <div className="card stack">
        <h2>{conversation.prospect?.name}</h2>
        <Badge>{conversation.offering?.name}</Badge>
        <p className="muted">{conversation.prospect?.synthesizedContext || "No context saved."}</p>
      </div>
      <div className="stack">
        <div className="card stack">
          {(conversation.messages ?? []).map((message) => (
            <div key={message.id} className="card stack" style={{ boxShadow: "none" }}>
              <div className="row between">
                <Badge>{message.role}</Badge>
                <span className="muted">{new Date(message.createdAt).toLocaleString()}</span>
              </div>
              <div className="message">{message.content}</div>
            </div>
          ))}
        </div>
        <ReplyInput conversationId={id} onCreated={load} />
      </div>
    </div>
  );
}
