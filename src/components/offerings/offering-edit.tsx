"use client";

import { useEffect, useState } from "react";
import { OfferingForm } from "@/components/offerings/offering-form";

export function OfferingEdit({ id }: { id: string }) {
  const [offering, setOffering] = useState<any>();
  useEffect(() => {
    fetch(`/api/offerings/${id}`).then(async (response) => response.ok && setOffering(await response.json()));
  }, [id]);
  return offering ? <OfferingForm initial={offering} /> : <div className="card muted">Loading offering...</div>;
}
