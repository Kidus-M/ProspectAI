"use client";

import { Copy, Heart, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/ui/markdown";
import { Rating } from "@/components/ui/rating";
import { Skeleton } from "@/components/ui/skeleton";

export type MessageView = {
  id?: string;
  content: string;
  rating?: number | null;
  isFavorite?: boolean;
};

export function MessageOutput({ message, loading, onDelete }: { message?: MessageView; loading?: boolean; onDelete?: () => void }) {
  const [local, setLocal] = useState(message);

  useEffect(() => {
    setLocal(message);
  }, [message]);

  if (loading) {
    return (
      <div className="card stack">
        <h2>Generated message</h2>
        <Skeleton lines={6} style={{ boxShadow: "none" }} />
      </div>
    );
  }

  if (!local) {
    return (
      <div className="card stack">
        <h2>Generated message</h2>
        <p className="muted">Select an offering, prompt, and prospect to generate a message.</p>
      </div>
    );
  }

  async function patch(update: Partial<MessageView>) {
    if (!local?.id) return;
    setLocal({ ...local, ...update });
    await fetch(`/api/messages/${local.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(update)
    });
  }

  return (
    <div className="card stack">
      <div className="row between">
        <h2 style={{ margin: 0 }}>Generated message</h2>
        <div className="row">
          <Button type="button" className="secondary" onClick={() => navigator.clipboard.writeText(local.content)}>
            <Copy size={16} />
          </Button>
          <Button type="button" className="secondary" onClick={() => patch({ isFavorite: !local.isFavorite })}>
            <Heart size={16} fill={local.isFavorite ? "currentColor" : "none"} />
          </Button>
          {local.id ? (
            <Button type="button" className="danger" onClick={onDelete}>
              <Trash2 size={16} />
            </Button>
          ) : null}
        </div>
      </div>
      <Markdown content={local.content} className="message" />
      <Rating value={local.rating ?? 0} onChange={(rating) => patch({ rating })} />
    </div>
  );
}
