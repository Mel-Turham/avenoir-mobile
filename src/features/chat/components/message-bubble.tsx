import { Image } from "expo-image";
import * as WebBrowser from "expo-web-browser";
import type { ReactNode } from "react";
import {
  Alert,
  Pressable,
  Share,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import type { TeamMember } from "@/features/team";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing, type } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";
import {
  fileType,
  firstUrl,
  formatFileSize,
  hostname,
  splitLinks,
} from "../helpers/format";
import { useLinkPreview } from "../helpers/link-preview";

import type { Attachment, LinkPreview, Message } from "../types";
import { VoiceNote } from "./voice-note";

export const bubbleMaxWidth = "82%";
export const richWidth = 264;
const gridGap = 2;

function openUrl(url: string) {
  WebBrowser.openBrowserAsync(url.startsWith("http") ? url : `https://${url}`);
}

export function useBubbleColors(mine: boolean) {
  const { colors, scheme } = useTheme();
  const dark = scheme === "dark";
  return {
    fill: mine ? colors.primary : dark ? "#2C2C2E" : "#FFFFFF",
    text: mine ? colors.primaryForeground : colors.foreground,
    muted: mine
      ? withAlpha(colors.primaryForeground, 0.75)
      : colors.mutedForeground,
    inset: mine
      ? "rgba(0,0,0,0.15)"
      : withAlpha(colors.foreground, dark ? 0.08 : 0.05),
    line: mine
      ? withAlpha(colors.primaryForeground, 0.2)
      : withAlpha(colors.foreground, 0.1),
    action: mine ? colors.primaryForeground : colors.primary,
    shadow: dark ? undefined : "0 1px 0.5px rgba(0,0,0,0.13)",
  };
}

export function BubbleTail({ mine, color }: { mine: boolean; color: string }) {
  return (
    <Svg
      width={8}
      height={13}
      viewBox="0 0 8 13"
      style={[styles.tail, mine ? styles.tailMine : styles.tailOther]}
    >
      <Path fill={color} d="M0 0h8L1.5 9.5C1 10.2 0 9.9 0 9V0z" />
    </Svg>
  );
}

export function ImageGrid({
  images,
  width = richWidth - 8,
  onOpen,
}: {
  images: Attachment[];
  width?: number;
  onOpen: (index: number) => void;
}) {
  const shown = images.slice(0, 4);
  const extra = images.length - shown.length;
  const half = (width - gridGap) / 2;

  function size(index: number) {
    if (shown.length === 1) return { width, height: (width * 3) / 4 };
    if (shown.length === 3 && index === 0) return { width, height: width / 2 };
    return { width: half, height: half };
  }

  return (
    <View style={[styles.grid, { width }]}>
      {shown.map((image, index) => (
        <Pressable
          key={image.id}
          accessibilityRole="imagebutton"
          accessibilityLabel={`Ouvrir ${image.name}`}
          onPress={() => onOpen(index)}
          style={[styles.tile, size(index)]}
        >
          {image.uri ? (
            <Image
              source={{ uri: image.uri }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={150}
            />
          ) : null}
          {extra > 0 && index === shown.length - 1 ? (
            <View style={styles.extra}>
              <Text style={styles.extraText}>+{extra}</Text>
            </View>
          ) : null}
        </Pressable>
      ))}
    </View>
  );
}

export function LinkPreviewCard({
  url,
  preview,
  mine,
}: {
  url: string;
  preview: LinkPreview;
  mine: boolean;
}) {
  const tone = useBubbleColors(mine);

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={preview.title}
      onPress={() => openUrl(url)}
      style={({ pressed }) => [
        styles.linkCard,
        { backgroundColor: tone.inset },
        pressed && { opacity: 0.75 },
      ]}
    >
      {preview.image ? (
        <Image
          source={{ uri: preview.image }}
          style={styles.linkImage}
          contentFit="cover"
          transition={150}
        />
      ) : null}
      <View style={styles.linkText}>
        <Text
          numberOfLines={2}
          style={[styles.linkTitle, { color: tone.text }]}
        >
          {preview.title}
        </Text>
        {preview.description ? (
          <Text
            numberOfLines={2}
            style={[styles.linkDescription, { color: tone.muted }]}
          >
            {preview.description}
          </Text>
        ) : null}
        <Text numberOfLines={1} style={[styles.meta, { color: tone.muted }]}>
          {hostname(url)}
        </Text>
      </View>
    </Pressable>
  );
}

function LiveLinkPreview({ url, mine }: { url: string; mine: boolean }) {
  const preview = useLinkPreview(url);
  if (!preview || preview.title === hostname(url)) return null;
  return <LinkPreviewCard url={url} preview={preview} mine={mine} />;
}

export function FileBadge({
  name,
  scale = 1,
}: {
  name: string;
  scale?: number;
}) {
  const { colors } = useTheme();
  const kind = fileType(name);
  const width = 36 * scale;
  const height = 44 * scale;

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} viewBox="0 0 36 44">
        <Path
          d="M5 0h20.2L36 9.7V39a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5V5a5 5 0 0 1 5-5z"
          fill={colors.system[kind.color]}
        />
        <Path
          d="M25.2 0L36 9.7h-7.8a3 3 0 0 1-3-3V0z"
          fill="rgba(255,255,255,0.4)"
        />
      </Svg>
      <Text
        style={[styles.badgeLabel, { fontSize: 9 * scale, bottom: 5 * scale }]}
      >
        {kind.label.slice(0, 4)}
      </Text>
    </View>
  );
}

function DocumentPage() {
  return (
    <View style={styles.page}>
      <View
        style={[
          styles.pageLine,
          { width: "40%", height: 10, backgroundColor: "#D4D4D4" },
        ]}
      />
      <View style={[styles.pageLine, { width: "100%" }]} />
      <View style={[styles.pageLine, { width: "92%" }]} />
      <View style={[styles.pageLine, { width: "80%" }]} />
      <View style={[styles.pageBlock]} />
      <View style={[styles.pageLine, { width: "75%" }]} />
      <View style={[styles.pageLine, { width: "100%" }]} />
    </View>
  );
}

export function DocumentCard({
  attachment,
  mine,
}: {
  attachment: Attachment;
  mine: boolean;
}) {
  const tone = useBubbleColors(mine);
  const kind = fileType(attachment.name);
  const details = [kind.label, formatFileSize(attachment.size)].join(" • ");

  function open() {
    if (!attachment.uri) {
      Alert.alert("Aperçu indisponible", "Le fichier n’est pas encore prêt.");
      return;
    }
    WebBrowser.openBrowserAsync(attachment.uri);
  }

  function save() {
    if (!attachment.uri) {
      Alert.alert(
        "Enregistrement indisponible",
        "Le fichier n’est pas encore prêt.",
      );
      return;
    }
    Share.share({ url: attachment.uri, title: attachment.name });
  }

  return (
    <View style={styles.document}>
      <View style={[styles.documentBox, { backgroundColor: tone.inset }]}>
        {kind.document ? <DocumentPage /> : null}
        <View style={styles.documentRow}>
          <FileBadge name={attachment.name} />
          <View style={styles.flex}>
            <Text style={[styles.documentName, { color: tone.text }]}>
              {attachment.name}
            </Text>
            <Text style={[styles.meta, { color: tone.muted }]}>{details}</Text>
          </View>
        </View>
      </View>
      <View style={[styles.actions, { borderColor: tone.line }]}>
        <Pressable
          accessibilityRole="button"
          onPress={open}
          style={({ pressed }) => [styles.action, pressed && { opacity: 0.6 }]}
        >
          <Text style={[styles.actionText, { color: tone.action }]}>
            Ouvrir
          </Text>
        </Pressable>
        <View style={[styles.actionDivider, { backgroundColor: tone.line }]} />
        <Pressable
          accessibilityRole="button"
          onPress={save}
          style={({ pressed }) => [styles.action, pressed && { opacity: 0.6 }]}
        >
          <Text style={[styles.actionText, { color: tone.action }]}>
            Enregistrer
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export function isVoiceOnly(message: Message) {
  return (
    !message.body &&
    message.attachments.length > 0 &&
    message.attachments.every((item) => item.kind === "audio")
  );
}

export function MessageBubble({
  message,
  mine,
  tail,
  header,
  footer,
  author,
  onOpenImage,
}: {
  message: Message;
  mine: boolean;
  tail: boolean;
  header?: ReactNode;
  footer?: ReactNode;
  author?: TeamMember;
  onOpenImage: (images: Attachment[], index: number) => void;
}) {
  const tone = useBubbleColors(mine);
  const images = message.attachments.filter((item) => item.kind === "image");
  const audio = message.attachments.find((item) => item.kind === "audio");
  const links = message.attachments.filter((item) => item.kind === "link");
  const files = message.attachments.filter((item) => item.kind === "file");
  const bodyUrl = links.length ? undefined : firstUrl(message.body);
  const voiceOnly = isVoiceOnly(message);
  const screen = useWindowDimensions().width;
  const voiceWidth = Math.min(380, screen - (mine ? 76 : 96));
  const rich =
    images.length > 0 ||
    links.length > 0 ||
    files.length > 0 ||
    Boolean(bodyUrl);

  return (
    <View
      style={[
        styles.bubble,
        rich && { width: richWidth },
        voiceOnly && { width: voiceWidth },
        { backgroundColor: tone.fill, boxShadow: tone.shadow },
        tail && (mine ? styles.cornerMine : styles.cornerOther),
      ]}
    >
      {tail ? <BubbleTail mine={mine} color={tone.fill} /> : null}
      {header}
      {images.length ? (
        <ImageGrid
          images={images}
          onOpen={(index) => onOpenImage(images, index)}
        />
      ) : null}
      {audio ? (
        <View style={styles.padded}>
          <VoiceNote
            attachment={audio}
            mine={mine}
            author={author}
            meta={voiceOnly ? footer : undefined}
          />
        </View>
      ) : null}
      {links.map((link) =>
        link.preview ? (
          <LinkPreviewCard
            key={link.id}
            url={link.url ?? link.name}
            preview={link.preview}
            mine={mine}
          />
        ) : null,
      )}
      {bodyUrl ? <LiveLinkPreview url={bodyUrl} mine={mine} /> : null}
      {message.body ? (
        <Text style={[styles.body, { color: tone.text }]}>
          {splitLinks(message.body).map((part) =>
            part.url ? (
              <Text
                key={`${message.id}-${part.start}`}
                accessibilityRole="link"
                onPress={() => openUrl(part.url as string)}
                style={styles.link}
              >
                {part.text}
              </Text>
            ) : (
              part.text
            ),
          )}
        </Text>
      ) : null}
      {files.map((file) => (
        <DocumentCard key={file.id} attachment={file} mine={mine} />
      ))}
      {voiceOnly ? null : footer}
    </View>
  );
}

const styles = StyleSheet.create({
  tail: {
    position: "absolute",
    top: 0,
  },
  tailMine: {
    right: -7,
  },
  tailOther: {
    left: -7,
    transform: [{ scaleX: -1 }],
  },
  cornerMine: {
    borderTopRightRadius: 4,
  },
  cornerOther: {
    borderTopLeftRadius: 4,
  },
  bubble: {
    borderRadius: 18,
    borderCurve: "continuous",
    padding: 4,
    gap: 4,
  },
  padded: {
    paddingHorizontal: 4,
  },
  body: {
    fontSize: type.body.fontSize,
    lineHeight: 22,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  link: {
    textDecorationLine: "underline",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: gridGap,
    borderRadius: 14,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  tile: {
    backgroundColor: "rgba(127,127,127,0.2)",
    overflow: "hidden",
  },
  extra: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  extraText: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "600",
  },
  linkCard: {
    borderRadius: 14,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  linkImage: {
    width: "100%",
    aspectRatio: 1.91,
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  linkText: {
    gap: 3,
    paddingHorizontal: spacing[3],
    paddingVertical: 10,
  },
  linkTitle: {
    fontSize: 15,
    lineHeight: 19,
    fontWeight: "600",
  },
  linkDescription: {
    fontSize: 13,
    lineHeight: 17,
  },
  meta: {
    fontSize: 12,
  },
  badgeLabel: {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  document: {
    overflow: "hidden",
  },
  documentBox: {
    borderRadius: 14,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  page: {
    height: 112,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingTop: 18,
    gap: 7,
    overflow: "hidden",
  },
  pageLine: {
    height: 7,
    borderRadius: 2,
    backgroundColor: "#E5E5E5",
  },
  pageBlock: {
    height: 26,
    marginTop: 4,
    borderRadius: 2,
    backgroundColor: "#F5F5F5",
  },
  documentRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
    padding: spacing[3],
  },
  flex: {
    flex: 1,
  },
  documentName: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "500",
    marginBottom: 2,
  },
  actions: {
    flexDirection: "row",
    marginTop: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  action: {
    flex: 1,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  actionDivider: {
    width: StyleSheet.hairlineWidth,
  },
  actionText: {
    fontSize: 15,
    fontWeight: "600",
  },
});
