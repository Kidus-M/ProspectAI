"use client";

import { useEffect, useState } from "react";
import { ProspectForm } from "@/components/prospects/prospect-form";

export function ProspectEdit({ id }: { id: string }) {
  const [prospect, setProspect] = useState<any>();
  useEffect(() => {
    fetch(`/api/prospects/${id}`).then(async (response) => response.ok && setProspect(await response.json()));
  }, [id]);
  return prospect ? <ProspectForm initial={prospect} /> : <div className="card muted">Loading prospect...</div>;
}
