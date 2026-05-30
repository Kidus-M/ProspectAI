"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ConversationList } from "@/components/conversations/conversation-list";
import { SkeletonGrid } from "@/components/ui/skeleton";
import { useCachedFetch } from "@/hooks/use-cached-fetch";

export default function ConversationsPage() {
  const { data: conversations = [], loading } = useCachedFetch<any[]>("/api/conversations", []);

  return (
    <>
      <PageHeader eyebrow="Conversations" title="Manage replies and follow-ups" description="Keep outreach threads together by prospect." />
      {loading ? <SkeletonGrid count={4} className="grid grid-2" /> : <ConversationList conversations={conversations} />}
    </>
  );
}
