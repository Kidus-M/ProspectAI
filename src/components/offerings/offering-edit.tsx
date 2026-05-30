"use client";

import { OfferingForm } from "@/components/offerings/offering-form";
import { Skeleton } from "@/components/ui/skeleton";
import { useCachedFetch } from "@/hooks/use-cached-fetch";

export function OfferingEdit({ id }: { id: string }) {
  const { data: offering, loading } = useCachedFetch<any>(`/api/offerings/${id}`);
  return offering ? <OfferingForm initial={offering} /> : loading ? <Skeleton lines={5} /> : <div className="card muted">Offering not found.</div>;
}
