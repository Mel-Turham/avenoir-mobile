import * as WebBrowser from "expo-web-browser";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FileBadge } from "@/shared/components/atoms/file-badge";
import { PillButton } from "@/shared/components/atoms/pill-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { spacing } from "@/shared/theme";
import { fileType, formatFileSize } from "@/shared/utils/files";

import { downloadAttachment } from "../helpers/attachments";
import { useMails } from "../store/mail-store";

export function MailAttachmentView({
  mailId,
  attachmentId,
}: {
  mailId?: string;
  attachmentId?: string;
}) {
  const insets = useSafeAreaInsets();
  const attachment = useMails()
    .find((mail) => mail.id === mailId)
    ?.attachments.find((item) => item.id === attachmentId);

  if (!attachment) return null;

  return (
    <View
      style={[
        styles.root,
        { paddingBottom: Math.max(insets.bottom, spacing[4]) + spacing[2] },
      ]}
    >
      <FileBadge name={attachment.name} scale={1.6} />
      <View style={styles.text}>
        <ThemedText variant="headline" numberOfLines={2} style={styles.center}>
          {attachment.name}
        </ThemedText>
        <ThemedText variant="subheadline" tone="muted">
          {`${fileType(attachment.name).label} · ${formatFileSize(attachment.size)}`}
        </ThemedText>
      </View>
      <View style={styles.actions}>
        {attachment.uri ? (
          <PillButton
            title="Aperçu"
            systemImage="eye"
            onPress={() => {
              if (attachment.uri) WebBrowser.openBrowserAsync(attachment.uri);
            }}
          />
        ) : null}
        <PillButton
          title="Télécharger"
          systemImage="arrow.down.to.line"
          tone="neutral"
          onPress={() => downloadAttachment(attachment)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    gap: spacing[4],
    paddingTop: spacing[8],
    paddingHorizontal: spacing[6],
  },
  text: {
    alignItems: "center",
    gap: spacing[1],
  },
  center: {
    textAlign: "center",
  },
  actions: {
    flexDirection: "row",
    gap: spacing[2],
    marginTop: spacing[2],
  },
});
