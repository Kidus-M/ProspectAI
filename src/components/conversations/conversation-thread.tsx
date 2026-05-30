"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Markdown } from "@/components/ui/markdown";
import { SkeletonGrid } from "@/components/ui/skeleton";
import { ReplyInput } from "@/components/conversations/reply-input";
import { useCachedFetch, invalidateCachedFetch } from "@/hooks/use-cached-fetch";

type Conversation = {
  id: string;
  prospect?: { name: string; synthesizedContext?: string | null };
  offering?: { name: string };
  messages?: { id: string; content: string; role: string; createdAt: string }[];
};

export function ConversationThread({ id }: { id: string }) {
  const { data: cachedConversation, loading } = useCachedFetch<Conversation>(`/api/conversations/${id}`);
  const [conversation, setConversation] = useState<Conversation>();

  useEffect(() => {
    if (cachedConversation) setConversation(cachedConversation);
  }, [cachedConversation]);

  const load = useCallback(async () => {
    const response = await fetch(`/api/conversations/${id}`);
    if (response.ok) {
      invalidateCachedFetch(`/api/conversations/${id}`);
      setConversation(await response.json());
    }
  }, [id]);

  if (loading && !conversation) return <SkeletonGrid count={2} className="split" />;
  if (!conversation) return <div className="card muted">Conversation not found.</div>;

  return (
    <div className="split">
      <div className="card stack">
        <h2>{conversation.prospect?.name}</h2>
        <Badge>{conversation.offering?.name}</Badge>
        <Markdown content={conversation.prospect?.synthesizedContext || "No context saved."} className="muted" />
      </div>
      <div className="stack">
        <div className="card stack">
          {(conversation.messages ?? []).map((message) => (
            <div key={message.id} className="card stack" style={{ boxShadow: "none" }}>
              <div className="row between">
                <Badge>{message.role}</Badge>
                <span className="muted">{new Date(message.createdAt).toLocaleString()}</span>
              </div>
              <Markdown content={message.content} className="message" />
            </div>
          ))}
        </div>
        <ReplyInput conversationId={id} onCreated={load} />
      </div>
    </div>
  );
}
