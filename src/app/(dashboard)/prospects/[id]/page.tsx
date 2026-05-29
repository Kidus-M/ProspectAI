import Link from "next/link";
import { Send } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ProspectEdit } from "@/components/prospects/prospect-edit";
import { Button } from "@/components/ui/button";

export default async function ProspectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <PageHeader
        eyebrow="Prospects"
        title="Prospect profile"
        description="Review sources, edit context, and compose from this profile."
        action={
          <Link href={`/compose?prospectId=${id}`}>
            <Button>
              <Send size={16} />
              Quick compose
            </Button>
          </Link>
        }
      />
      <ProspectEdit id={id} />
    </>
  );
}
