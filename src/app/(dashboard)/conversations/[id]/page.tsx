import { PageHeader } from "@/components/layout/page-header";
import { ConversationThread } from "@/components/conversations/conversation-thread";

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <PageHeader eyebrow="Conversations" title="Conversation thread" description="Paste replies and generate natural follow-ups." />
      <ConversationThread id={id} />
    </>
  );
}
