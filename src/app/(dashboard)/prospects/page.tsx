"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProspectCard, ProspectView } from "@/components/prospects/prospect-card";
import { useDebounce } from "@/hooks/use-debounce";

export default function ProspectsPage() {
  const [prospects, setProspects] = useState<ProspectView[]>([]);
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query);
  useEffect(() => {
    fetch("/api/prospects").then(async (response) => response.ok && setProspects(await response.json()));
  }, []);
  const filtered = useMemo(
    () =>
      prospects.filter((prospect) =>
        [prospect.name, prospect.title, prospect.company, prospect.synthesizedContext].join(" ").toLowerCase().includes(debounced.toLowerCase())
      ),
    [prospects, debounced]
  );

  return (
    <>
      <PageHeader
        eyebrow="Prospects"
        title="Research people before writing"
        description="Collect sources, extract useful context, and keep a reusable profile for each prospect."
        action={
          <Link href="/prospects/new">
            <Button>
              <Plus size={16} />
              Add prospect
            </Button>
          </Link>
        }
      />
      <div className="card row" style={{ marginBottom: 16 }}>
        <Search size={16} />
        <Input placeholder="Search prospects" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <div className="grid grid-3">{filtered.map((prospect) => <ProspectCard key={prospect.id} prospect={prospect} />)}</div>
    </>
  );
}
