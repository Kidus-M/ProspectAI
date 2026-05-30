"use client";

import { ProspectForm } from "@/components/prospects/prospect-form";
import { Skeleton } from "@/components/ui/skeleton";
import { useCachedFetch } from "@/hooks/use-cached-fetch";

export function ProspectEdit({ id }: { id: string }) {
  const { data: prospect, loading } = useCachedFetch<any>(`/api/prospects/${id}`);
  return prospect ? <ProspectForm initial={prospect} /> : loading ? <Skeleton lines={6} /> : <div className="card muted">Prospect not found.</div>;
}
