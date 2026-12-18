import { useSegments } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";
import { useState } from "react";

import { useInboxUnread } from "@/features/mail";
import { useWorkspace } from "@/features/workspace";
import { useTheme } from "@/shared/hooks/use-theme";
import { tabRoute } from "@/shared/navigation/tab-sheets";
import { useSnackbarInset } from "@/shared/utils/snackbar";

const tabBarClearance = 64;

function Tabs() {
  const { colors } = useTheme();
  const { workspace } = useWorkspace();
  const personal = workspace.kind === "personal";
  const unreadMail = useInboxUnread();
  const current = tabRoute(useSegments() as string[]);
  const [nested, setNested] = useState(false);
  const hidden = current && !current.sheet ? current.route !== "" : nested;
  if (hidden !== nested) setNested(hidden);
  useSnackbarInset(hidden ? 0 : tabBarClearance);

  return (
    <NativeTabs
      tintColor={colors.primary}
      iconColor={{ default: colors.mutedForeground, selected: colors.primary }}
      labelStyle={{
        default: { color: colors.mutedForeground },
        selected: { color: colors.primary },
      }}
      hidden={hidden}
    >
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Icon
          sf={{ default: "house", selected: "house.fill" }}
          md="home"
        />
        <NativeTabs.Trigger.Label>Accueil</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="tasks">
        <NativeTabs.Trigger.Icon
          sf="pencil.and.list.clipboard"
          md="assignment"
        />
        <NativeTabs.Trigger.Label>Tâches</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="calendar">
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
        <NativeTabs.Trigger.Label>Calendrier</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="messages">
        <NativeTabs.Trigger.Icon
          sf={
            personal
              ? { default: "envelope", selected: "envelope.fill" }
              : { default: "ellipsis.bubble", selected: "ellipsis.bubble.fill" }
          }
          md={personal ? "mail" : "chat"}
        />
        <NativeTabs.Trigger.Label>
          {personal ? "E-mails" : "Messages"}
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Badge>
          {personal ? (unreadMail ? String(unreadMail) : undefined) : "3"}
        </NativeTabs.Trigger.Badge>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Icon
          sf={{ default: "gearshape", selected: "gearshape.fill" }}
          md="settings"
        />
        <NativeTabs.Trigger.Label>Réglages</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

export default function TabsLayout() {
  return <Tabs />;
}
