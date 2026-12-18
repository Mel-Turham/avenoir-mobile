import { ConversationsView } from "@/features/chat";
import { MailboxView } from "@/features/mail";
import { useWorkspace } from "@/features/workspace";

export default function MessagesScreen() {
  const { workspace } = useWorkspace();
  return workspace.kind === "personal" ? (
    <MailboxView />
  ) : (
    <ConversationsView />
  );
}
