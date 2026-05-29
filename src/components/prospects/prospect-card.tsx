import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { truncate } from "@/lib/utils";

export type ProspectView = {
  id: string;
  name: string;
  title?: string | null;
  company?: string | null;
  notes?: string | null;
  synthesizedContext?: string | null;
  sources?: unknown[];
};

export function ProspectCard({ prospect }: { prospect: ProspectView }) {
  return (
    <Link href={`/prospects/${prospect.id}`}>
      <Card className="stack">
        <div>
          <h3 style={{ marginBottom: 4 }}>{prospect.name}</h3>
          <p className="muted" style={{ marginBottom: 0 }}>
            {[prospect.title, prospect.company].filter(Boolean).join(" at ") || "No title yet"}
          </p>
        </div>
        <p className="muted">{truncate(prospect.synthesizedContext || prospect.notes, 180)}</p>
        <Badge>{prospect.sources?.length ?? 0} sources</Badge>
      </Card>
    </Link>
  );
}
