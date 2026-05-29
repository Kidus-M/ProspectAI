"use client";

import { useEffect, useState } from "react";
import { Activity, MessageSquare, Star, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { truncate } from "@/lib/utils";

type Analytics = {
  stats: { messages: number; prospects: number; conversations: number; replies: number; averageRating: number };
  perDay: { day: string; total: number }[];
  byOffering: { name: string; total: number }[];
  recent: { id: string; prospect?: { name: string }; messages?: { content: string }[] }[];
};

export default function DashboardPage() {
  const [data, setData] = useState<Analytics>();
  useEffect(() => {
    fetch("/api/analytics").then(async (response) => response.ok && setData(await response.json()));
  }, []);

  const stats = data?.stats ?? { messages: 0, prospects: 0, conversations: 0, replies: 0, averageRating: 0 };
  const statCards = [
    { label: "Messages generated", value: stats.messages, icon: MessageSquare },
    { label: "Prospects saved", value: stats.prospects, icon: Users },
    { label: "Conversations", value: stats.conversations, icon: Activity },
    { label: "Avg rating", value: stats.averageRating.toFixed(1), icon: Star }
  ];
  const maxDay = Math.max(...(data?.perDay.map((item) => item.total) ?? [1]), 1);
  const maxOffering = Math.max(...(data?.byOffering.map((item) => item.total) ?? [1]), 1);

  return (
    <>
      <PageHeader eyebrow="Analytics" title="Outreach performance" description="A quick read on volume, replies, ratings, and recent work." />
      <div className="grid" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))", marginBottom: 16 }}>
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="stack">
              <div className="row between">
                <Badge>{stat.label}</Badge>
                <Icon size={18} />
              </div>
              <div className="metric">{stat.value}</div>
            </Card>
          );
        })}
      </div>
      <div className="grid grid-2">
        <Card className="stack">
          <h2>Messages over 30 days</h2>
          {(data?.perDay ?? []).map((item) => (
            <div key={item.day} className="stack" style={{ gap: 6 }}>
              <div className="row between">
                <span className="muted">{item.day}</span>
                <strong>{item.total}</strong>
              </div>
              <div className="bar">
                <span style={{ width: `${(item.total / maxDay) * 100}%` }} />
              </div>
            </div>
          ))}
          {!data?.perDay?.length ? <p className="muted">No message activity yet.</p> : null}
        </Card>
        <Card className="stack">
          <h2>Most used offerings</h2>
          {(data?.byOffering ?? []).map((item) => (
            <div key={item.name} className="stack" style={{ gap: 6 }}>
              <div className="row between">
                <span className="muted">{item.name}</span>
                <strong>{item.total}</strong>
              </div>
              <div className="bar">
                <span style={{ width: `${(item.total / maxOffering) * 100}%` }} />
              </div>
            </div>
          ))}
          {!data?.byOffering?.length ? <p className="muted">No conversations yet.</p> : null}
        </Card>
        <Card className="stack">
          <h2>Recent activity</h2>
          {(data?.recent ?? []).map((item) => (
            <div key={item.id} className="card" style={{ boxShadow: "none" }}>
              <strong>{item.prospect?.name ?? "Conversation"}</strong>
              <p className="muted" style={{ marginBottom: 0 }}>
                {truncate(item.messages?.at(-1)?.content, 120) || "No message yet"}
              </p>
            </div>
          ))}
          {!data?.recent?.length ? <p className="muted">No recent activity.</p> : null}
        </Card>
        <Card className="stack">
          <h2>Replies</h2>
          <div className="metric">{stats.replies}</div>
          <p className="muted">Conversations with pasted prospect replies are ready for follow-up generation.</p>
        </Card>
      </div>
    </>
  );
}
