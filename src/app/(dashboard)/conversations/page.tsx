"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ConversationList } from "@/components/conversations/conversation-list";

export default function ConversationsPage() {
  const [conversations, setConversations] = useState([]);
  useEffect(() => {
    fetch("/api/conversations").then(async (response) => response.ok && setConversations(await response.json()));
  }, []);

  return (
    <>
      <PageHeader eyebrow="Conversations" title="Manage replies and follow-ups" description="Keep outreach threads together by prospect." />
      <ConversationList conversations={conversations} />
    </>
  );
}
