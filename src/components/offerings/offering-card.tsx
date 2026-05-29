import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { truncate } from "@/lib/utils";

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
        <p className="muted">{truncate(offering.description, 220)}</p>
        {offering.sourceUrl ? <Badge>{offering.sourceUrl}</Badge> : <Badge>Manual</Badge>}
      </Card>
    </Link>
  );
}
