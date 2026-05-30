"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SkeletonGrid } from "@/components/ui/skeleton";
import { ProspectCard, ProspectView } from "@/components/prospects/prospect-card";
import { useCachedFetch } from "@/hooks/use-cached-fetch";
import { useDebounce } from "@/hooks/use-debounce";

export default function ProspectsPage() {
  const { data: prospects = [], loading } = useCachedFetch<ProspectView[]>("/api/prospects", []);
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query);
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
      {loading ? (
        <SkeletonGrid />
      ) : filtered.length ? (
        <div className="grid grid-3">{filtered.map((prospect) => <ProspectCard key={prospect.id} prospect={prospect} />)}</div>
      ) : (
        <div className="card">
          <h2>No prospects found</h2>
          <p className="muted">Add a prospect or adjust your search.</p>
        </div>
      )}
    </>
  );
}
