import { ConversationsView } from "@/features/chat";
import { useWorkspace } from "@/features/workspace";
import { TabScreen } from "@/shared/components/templates/tab-screen";

export default function MessagesScreen() {
  const { workspace } = useWorkspace();
  if (workspace.kind === "personal") return <TabScreen />;
  return <ConversationsView />;
}
