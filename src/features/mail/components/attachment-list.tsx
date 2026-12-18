import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import {
  type ChatAttachment,
  ImageViewer,
  type ViewerState,
} from "@/features/chat";
import { LazyImage } from "@/shared/components/atoms/lazy-image";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { FileCard } from "@/shared/components/molecules/file-card";
import { kpiCardWidth } from "@/shared/components/molecules/kpi-strip";
import { radius, spacing } from "@/shared/theme";

import { isImage } from "../helpers/attachments";
import type { MailAttachment } from "../types";

export function AttachmentList({
  mailId,
  attachments,
}: {
  mailId: string;
  attachments: MailAttachment[];
}) {
  const [viewer, setViewer] = useState<ViewerState>(null);
  const count = attachments.length;
  const images: ChatAttachment[] = attachments.filter(isImage).map((item) => ({
    id: item.id,
    kind: "image",
    name: item.name,
    uri: item.uri,
    size: item.size,
  }));

  function open(attachment: MailAttachment) {
    if (isImage(attachment)) {
      setViewer({
        images,
        index: images.findIndex((image) => image.id === attachment.id),
      });
      return;
    }
    router.push({
      pathname: "/messages/mail/attachment",
      params: { mail: mailId, attachment: attachment.id },
    });
  }

  return (
    <View style={styles.wrap}>
      <ThemedText variant="footnote" tone="muted" style={styles.label}>
        {`${count} pièce${count > 1 ? "s" : ""} jointe${count > 1 ? "s" : ""}`}
      </ThemedText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={styles.row}
      >
        {attachments.map((attachment) =>
          isImage(attachment) ? (
            <Pressable
              key={attachment.id}
              accessibilityRole="imagebutton"
              accessibilityLabel={`Ouvrir ${attachment.name}`}
              onPress={() => open(attachment)}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <LazyImage uri={attachment.uri} style={styles.image} />
            </Pressable>
          ) : (
            <FileCard
              key={attachment.id}
              width={kpiCardWidth}
              item={{
                id: attachment.id,
                name: attachment.name,
                size: attachment.size,
                onPress: () => open(attachment),
              }}
            />
          ),
        )}
      </ScrollView>
      <ImageViewer state={viewer} onClose={() => setViewer(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing[2],
  },
  label: {
    fontWeight: "500",
  },
  scroll: {
    marginHorizontal: -spacing[4],
  },
  row: {
    alignItems: "stretch",
    gap: spacing[2],
    paddingHorizontal: spacing[4],
  },
  image: {
    flex: 1,
    width: kpiCardWidth,
    minHeight: kpiCardWidth * 0.8,
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
  },
  pressed: {
    opacity: 0.7,
  },
});
