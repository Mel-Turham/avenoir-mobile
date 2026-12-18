import { useState } from "react";

import { ConversationsView } from "@/features/chat";
import { MailboxView } from "@/features/mail";
import { useWorkspace } from "@/features/workspace";
import { SegmentedControl } from "@/shared/components/molecules/segmented-control";

type Section = "chat" | "mail";

export default function MessagesScreen() {
  const { workspace } = useWorkspace();
  const [section, setSection] = useState<Section>("chat");
  if (workspace.kind === "personal") return <MailboxView />;

  const switcher = (
    <SegmentedControl
      value={section}
      onChange={setSection}
      options={[
        { value: "chat", label: "Discussions" },
        { value: "mail", label: "E-mails" },
      ]}
    />
  );

  return section === "mail" ? (
    <MailboxView switcher={switcher} />
  ) : (
    <ConversationsView switcher={switcher} />
  );
}
