import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Markdown } from "@/components/ui/markdown";

export type PromptView = {
  id: string;
  name: string;
  content: string;
  isDefault: boolean;
};

export function PromptCard({ prompt }: { prompt: PromptView }) {
  return (
    <Link href={`/prompts/${prompt.id}`}>
      <Card className="stack">
        <div className="row between">
          <h3 style={{ margin: 0 }}>{prompt.name}</h3>
          {prompt.isDefault ? <Badge>Default</Badge> : null}
        </div>
        <Markdown content={prompt.content} className="muted markdown-preview" />
      </Card>
    </Link>
  );
}
