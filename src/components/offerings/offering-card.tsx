import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Markdown } from "@/components/ui/markdown";

export type OfferingView = {
  id: string;
  name: string;
  description: string;
  sourceUrl?: string | null;
};

export function OfferingCard({ offering }: { offering: OfferingView }) {
  return (
    <Link href={`/offerings/${offering.id}`}>
      <Card className="stack">
        <div className="row between">
          <h3 style={{ margin: 0 }}>{offering.name}</h3>
          {offering.sourceUrl ? <ExternalLink size={16} /> : null}
        </div>
        <Markdown content={offering.description} className="muted markdown-preview" />
        {offering.sourceUrl ? <Badge>{offering.sourceUrl}</Badge> : <Badge>Manual</Badge>}
      </Card>
    </Link>
  );
}
