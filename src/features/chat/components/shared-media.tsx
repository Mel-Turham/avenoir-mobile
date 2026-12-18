import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import * as WebBrowser from "expo-web-browser";
import { Fragment, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Divider } from "@/shared/components/atoms/divider";
import type { EmptyIllustrationName } from "@/shared/components/atoms/empty-illustration";
import { FileBadge } from "@/shared/components/atoms/file-badge";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { FileGrid } from "@/shared/components/molecules/file-grid";
import { SegmentedControl } from "@/shared/components/molecules/segmented-control";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";
import { fileType, formatFileSize } from "@/shared/utils/files";

import { hostname, shortDay } from "../helpers/format";
import { useChat } from "../hooks/use-chat";
import type { Attachment } from "../types";
import { DetailCard } from "./detail-parts";
import { ImageViewer, type ViewerState } from "./image-viewer";

type Tab = "image" | "link" | "file";

const thumb = 44;

const empty: Record<
  Tab,
  { illustration: EmptyIllustrationName; title: string; message: string }
> = {
  image: {
    illustration: "photos",
    title: "Aucun média",
    message: "Les photos partagées dans la conversation apparaîtront ici.",
  },
  link: {
    illustration: "link",
    title: "Aucun lien",
    message: "Les liens partagés dans la conversation apparaîtront ici.",
  },
  file: {
    illustration: "documents",
    title: "Aucun fichier",
    message: "Les documents partagés dans la conversation apparaîtront ici.",
  },
};

export function SharedMedia({ conversationId }: { conversationId?: string }) {
  const { colors } = useTheme();
  const { state } = useChat();
  const [tab, setTab] = useState<Tab>("image");
  const [viewer, setViewer] = useState<ViewerState>(null);
  const now = new Date();
  const shared = state.messages
    .filter((message) => message.conversationId === conversationId)
    .sort((a, b) => b.sentAt.getTime() - a.sentAt.getTime())
    .flatMap((message) =>
      message.attachments.map((attachment) => ({
        attachment,
        sentAt: message.sentAt,
      })),
    );
  const items = shared.filter((item) => item.attachment.kind === tab);
  const images: Attachment[] = shared
    .filter((item) => item.attachment.kind === "image")
    .map((item) => item.attachment);

  return (
    <View style={styles.wrap}>
      <SegmentedControl
        value={tab}
        onChange={setTab}
        options={[
          { value: "image", label: "Médias" },
          { value: "link", label: "Liens" },
          { value: "file", label: "Fichiers" },
        ]}
      />

      {items.length === 0 ? (
        <EmptyState
          illustration={empty[tab].illustration}
          title={empty[tab].title}
          message={empty[tab].message}
        />
      ) : tab === "image" ? (
        <View style={styles.grid}>
          {images.map((image, index) => (
            <Pressable
              key={image.id}
              accessibilityRole="imagebutton"
              accessibilityLabel={`Ouvrir ${image.name}`}
              onPress={() => setViewer({ images, index })}
              style={[
                styles.cell,
                { backgroundColor: withAlpha(colors.foreground, 0.08) },
              ]}
            >
              {image.uri ? (
                <Image
                  source={{ uri: image.uri }}
                  style={styles.fill}
                  contentFit="cover"
                  transition={150}
                />
              ) : null}
            </Pressable>
          ))}
        </View>
      ) : tab === "file" ? (
        <FileGrid
          items={items.map(({ attachment, sentAt }) => ({
            id: attachment.id,
            name: attachment.name,
            size: attachment.size,
            meta: shortDay(sentAt, now),
            onPress: attachment.uri
              ? () => WebBrowser.openBrowserAsync(attachment.uri ?? "")
              : undefined,
          }))}
        />
      ) : (
        <DetailCard>
          {items.map(({ attachment, sentAt }, index) => {
            const link = tab === "link";
            const url = attachment.url ?? attachment.name;
            return (
              <Fragment key={attachment.id}>
                {index > 0 ? <Divider style={styles.divider} /> : null}
                <Pressable
                  disabled={!link && !attachment.uri}
                  onPress={() =>
                    WebBrowser.openBrowserAsync(
                      link
                        ? url.startsWith("http")
                          ? url
                          : `https://${url}`
                        : (attachment.uri ?? ""),
                    )
                  }
                  style={({ pressed }) => [
                    styles.row,
                    pressed && {
                      backgroundColor: withAlpha(colors.foreground, 0.05),
                    },
                  ]}
                >
                  {link ? (
                    <View
                      style={[
                        styles.thumb,
                        { backgroundColor: withAlpha(colors.foreground, 0.06) },
                      ]}
                    >
                      {attachment.preview?.image ? (
                        <Image
                          source={{ uri: attachment.preview.image }}
                          style={styles.fill}
                          contentFit="cover"
                        />
                      ) : (
                        <SymbolView
                          name={{ ios: "link", android: "link" }}
                          size={17}
                          tintColor={colors.mutedForeground}
                        />
                      )}
                    </View>
                  ) : (
                    <View style={styles.badge}>
                      <FileBadge name={attachment.name} scale={0.9} />
                    </View>
                  )}
                  <View style={styles.text}>
                    <ThemedText
                      variant="body"
                      numberOfLines={1}
                      style={styles.strong}
                    >
                      {link
                        ? (attachment.preview?.title ?? hostname(url))
                        : attachment.name}
                    </ThemedText>
                    <ThemedText
                      variant="footnote"
                      tone="muted"
                      numberOfLines={1}
                    >
                      {link
                        ? `${hostname(url)} · ${shortDay(sentAt, now)}`
                        : `${fileType(attachment.name).label} · ${formatFileSize(attachment.size)} · ${shortDay(sentAt, now)}`}
                    </ThemedText>
                  </View>
                </Pressable>
              </Fragment>
            );
          })}
        </DetailCard>
      )}
      <ImageViewer state={viewer} onClose={() => setViewer(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing[3],
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 3,
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
    overflow: "hidden",
  },
  cell: {
    width: "32.8%",
    aspectRatio: 1,
    overflow: "hidden",
  },
  fill: {
    width: "100%",
    height: "100%",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
  },
  thumb: {
    width: thumb,
    height: thumb,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    width: thumb,
    alignItems: "center",
  },
  text: {
    flex: 1,
  },
  strong: {
    fontWeight: "600",
  },
  divider: {
    marginLeft: spacing[3] + thumb + spacing[3],
  },
});
