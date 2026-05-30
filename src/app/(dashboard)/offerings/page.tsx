"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { SkeletonGrid } from "@/components/ui/skeleton";
import { OfferingCard, OfferingView } from "@/components/offerings/offering-card";
import { useCachedFetch } from "@/hooks/use-cached-fetch";

export default function OfferingsPage() {
  const { data: offerings = [], loading } = useCachedFetch<OfferingView[]>("/api/offerings", []);

  return (
    <>
      <PageHeader
        eyebrow="Offerings"
        title="Position what you sell"
        description="Keep the product, service, or partnership angle precise so generated outreach has something real to say."
        action={
          <Link href="/offerings/new">
            <Button>
              <Plus size={16} />
              Create offering
            </Button>
          </Link>
        }
      />
      {loading ? (
        <SkeletonGrid />
      ) : offerings.length ? (
        <div className="grid grid-3">{offerings.map((offering) => <OfferingCard key={offering.id} offering={offering} />)}</div>
      ) : (
        <div className="card">
          <h2>No offerings yet</h2>
          <p className="muted">Create one from a URL or write the positioning manually.</p>
        </div>
      )}
    </>
  );
}
