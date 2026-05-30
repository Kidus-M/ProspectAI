import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Markdown } from "@/components/ui/markdown";

type Conversation = {
  id: string;
  status: string;
  prospect?: { name: string };
  messages?: { content: string; role: string }[];
};

export function ConversationList({ conversations }: { conversations: Conversation[] }) {
  if (!conversations.length) {
    return (
      <div className="card">
        <h2>No conversations yet</h2>
        <p className="muted">Generate a message from Compose to start a conversation thread.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-2">
      {conversations.map((conversation) => {
        const latest = conversation.messages?.at(-1);
        return (
          <Link key={conversation.id} href={`/conversations/${conversation.id}`}>
            <Card className="stack">
              <div className="row between">
                <h3 style={{ margin: 0 }}>{conversation.prospect?.name ?? "Conversation"}</h3>
                <Badge>{conversation.status}</Badge>
              </div>
              <Markdown content={latest?.content || "No messages yet"} className="muted markdown-preview" />
              <Badge>{conversation.messages?.length ?? 0} messages</Badge>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
