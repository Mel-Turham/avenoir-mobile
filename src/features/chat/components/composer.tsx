import * as DocumentPicker from "expo-document-picker";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { SymbolView } from "expo-symbols";
import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  PanResponder,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { FileBadge } from "@/shared/components/atoms/file-badge";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing, type } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";
import { formatFileSize } from "@/shared/utils/files";

import { firstUrl, formatDuration, hostname } from "../helpers/format";
import { useLinkPreview } from "../helpers/link-preview";
import { useVoiceRecorder } from "../hooks/use-voice-recorder";
import type { Attachment } from "../types";

import { ProgressRing } from "./progress-ring";
import { RecordingDot, RecordingLevels } from "./recording-levels";

type Pending = Omit<Attachment, "id"> & { key: string; progress: number };

export type OutgoingMessage = {
  body: string;
  attachments: Omit<Attachment, "id">[];
};

const control = 44;

function Shell({
  children,
  round = false,
  style,
}: {
  children: ReactNode;
  round?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, scheme } = useTheme();
  const shape = round ? styles.round : styles.capsule;

  if (isLiquidGlassAvailable()) {
    return (
      <GlassView
        isInteractive
        tintColor={
          scheme === "light" ? withAlpha(colors.card, 0.72) : undefined
        }
        style={[
          shape,
          scheme === "light" && {
            boxShadow:
              "0 1px 2px rgba(0,0,0,0.06), 0 4px 14px rgba(0,0,0,0.08)",
          },
          style,
        ]}
      >
        {children}
      </GlassView>
    );
  }

  return (
    <View
      style={[
        shape,
        {
          backgroundColor: colors.card,
          borderColor: scheme === "dark" ? colors.border : "rgba(0,0,0,0.08)",
          borderWidth: StyleSheet.hairlineWidth,
          boxShadow:
            scheme === "dark"
              ? "0 2px 10px rgba(0,0,0,0.3)"
              : "0 1px 2px rgba(0,0,0,0.06), 0 4px 14px rgba(0,0,0,0.08)",
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Composer({
  onSend,
  onRecordingChange,
}: {
  onSend: (message: OutgoingMessage) => void;
  onRecordingChange?: (recording: boolean) => void;
}) {
  const { colors, scheme } = useTheme();
  const [draft, setDraft] = useState("");
  const [menu, setMenu] = useState(false);
  const [pending, setPending] = useState<Pending[]>([]);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const recorder = useVoiceRecorder();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const url = firstUrl(draft);
  const preview = useLinkPreview(url && url !== dismissed ? url : undefined);
  const uploading = pending.some((item) => item.progress < 1);
  const canSend = (draft.trim().length > 0 || pending.length > 0) && !uploading;

  useEffect(() => {
    if (!uploading) return;
    const timer = setInterval(() => {
      setPending((current) =>
        current.map((item) => ({
          ...item,
          progress: Math.min(
            1,
            item.progress +
              0.06 / Math.max(1, (item.size ?? 1_000_000) / 3_000_000),
          ),
        })),
      );
    }, 120);
    return () => clearInterval(timer);
  }, [uploading]);

  useEffect(() => {
    onRecordingChange?.(recorder.active);
  }, [recorder.active, onRecordingChange]);

  function add(items: Omit<Pending, "key" | "progress">[]) {
    setPending((current) => [
      ...current,
      ...items.map((item, index) => ({
        ...item,
        key: `${Date.now()}-${index}`,
        progress: 0,
      })),
    ]);
  }

  async function pickPhotos() {
    setMenu(false);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: 4,
      quality: 0.8,
    });
    if (result.canceled) return;
    add(
      result.assets.map((asset) => ({
        kind: "image" as const,
        name: asset.fileName ?? "Photo.jpg",
        uri: asset.uri,
        size: asset.fileSize,
        width: asset.width,
        height: asset.height,
      })),
    );
  }

  async function pickDocument() {
    setMenu(false);
    const result = await DocumentPicker.getDocumentAsync({
      multiple: true,
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;
    add(
      result.assets.map((asset) => ({
        kind: "file" as const,
        name: asset.name,
        uri: asset.uri,
        size: asset.size ?? undefined,
      })),
    );
  }

  function send() {
    if (!canSend) return;
    const attachments: Omit<Attachment, "id">[] = pending.map(
      ({ key: _key, progress: _progress, ...item }) => item,
    );
    if (url && url !== dismissed && preview) {
      attachments.push({
        kind: "link",
        name: hostname(url),
        url,
        preview,
      });
    }
    onSend({ body: draft, attachments });
    setDraft("");
    setPending([]);
    setDismissed(null);
  }

  async function startRecording() {
    input.current?.blur();
    setMenu(false);
    if (await recorder.start()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }

  async function sendRecording() {
    const result = await recorder.finish();
    if (!result.uri || result.duration < 0.8) return;
    onSend({
      body: "",
      attachments: [
        {
          kind: "audio",
          name: "Note vocale",
          uri: result.uri,
          duration: result.duration,
          waveform: result.waveform,
        },
      ],
    });
  }

  function cancelRecording() {
    recorder.cancel();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }

  const swipe = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 12 && Math.abs(gesture.dy) < 20,
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx < -80) cancelRecording();
      },
    }),
  ).current;

  if (recorder.active) {
    return (
      <View style={styles.wrap}>
        <Animated.View entering={FadeIn.duration(160)} style={styles.hintRow}>
          <Shell style={styles.hint}>
            <ThemedText variant="footnote" tone="muted">
              Glissez vers la gauche pour annuler
            </ThemedText>
          </Shell>
        </Animated.View>
        <View style={styles.bar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Annuler l’enregistrement"
            onPress={cancelRecording}
          >
            <Shell round>
              <SymbolView
                name={{ ios: "trash", android: "delete" }}
                size={19}
                tintColor={colors.destructive}
              />
            </Shell>
          </Pressable>
          <View style={styles.flex} {...swipe.panHandlers}>
            <Shell style={styles.recording}>
              <RecordingDot color={colors.primary} />
              <Text style={[styles.timer, { color: colors.foreground }]}>
                {formatDuration(recorder.seconds)}
              </Text>
              <RecordingLevels
                levels={recorder.levels}
                color={colors.primary}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Envoyer la note vocale"
                onPress={sendRecording}
                style={[styles.send, { backgroundColor: colors.primary }]}
              >
                <SymbolView
                  name={{ ios: "arrow.up", android: "arrow_upward" }}
                  size={16}
                  weight="bold"
                  tintColor={colors.primaryForeground}
                />
              </Pressable>
            </Shell>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      {pending.length ? (
        <Animated.ScrollView
          entering={FadeIn.duration(160)}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tray}
          style={styles.trayScroll}
        >
          {pending.map((item) => (
            <Shell key={item.key} style={styles.pending}>
              {item.kind === "image" && item.uri ? (
                <Image
                  source={{ uri: item.uri }}
                  style={styles.thumb}
                  contentFit="cover"
                />
              ) : (
                <FileBadge name={item.name} scale={0.82} />
              )}
              <View style={styles.pendingText}>
                <ThemedText
                  variant="subheadline"
                  numberOfLines={1}
                  style={styles.strong}
                >
                  {item.name}
                </ThemedText>
                <ThemedText variant="caption1" tone="muted" numberOfLines={1}>
                  {item.progress < 1
                    ? `Envoi… ${formatFileSize((item.size ?? 0) * item.progress)} / ${formatFileSize(item.size)}`
                    : formatFileSize(item.size)}
                </ThemedText>
              </View>
              {item.progress < 1 ? (
                <ProgressRing value={item.progress} />
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Retirer ${item.name}`}
                hitSlop={8}
                onPress={() =>
                  setPending((current) =>
                    current.filter((entry) => entry.key !== item.key),
                  )
                }
                style={[
                  styles.remove,
                  { backgroundColor: withAlpha(colors.foreground, 0.1) },
                ]}
              >
                <SymbolView
                  name={{ ios: "xmark", android: "close" }}
                  size={9}
                  weight="bold"
                  tintColor={colors.mutedForeground}
                />
              </Pressable>
            </Shell>
          ))}
        </Animated.ScrollView>
      ) : null}

      {url && url !== dismissed && preview ? (
        <Animated.View
          entering={FadeIn.duration(160)}
          exiting={FadeOut.duration(120)}
        >
          <Shell style={styles.linkChip}>
            <View
              style={[
                styles.linkIcon,
                { backgroundColor: withAlpha(colors.primary, 0.12) },
              ]}
            >
              {preview.image ? (
                <Image
                  source={{ uri: preview.image }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                />
              ) : (
                <SymbolView
                  name={{ ios: "link", android: "link" }}
                  size={15}
                  tintColor={colors.primary}
                />
              )}
            </View>
            <View style={styles.pendingText}>
              <ThemedText
                variant="subheadline"
                numberOfLines={1}
                style={styles.strong}
              >
                {preview.title}
              </ThemedText>
              <ThemedText variant="caption1" tone="muted" numberOfLines={1}>
                {hostname(url)}
              </ThemedText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retirer l’aperçu du lien"
              hitSlop={8}
              onPress={() => setDismissed(url)}
              style={[
                styles.remove,
                { backgroundColor: withAlpha(colors.foreground, 0.1) },
              ]}
            >
              <SymbolView
                name={{ ios: "xmark", android: "close" }}
                size={9}
                weight="bold"
                tintColor={colors.mutedForeground}
              />
            </Pressable>
          </Shell>
        </Animated.View>
      ) : null}

      {menu ? (
        <Animated.View
          entering={FadeIn.duration(140)}
          exiting={FadeOut.duration(120)}
          style={styles.menuWrap}
        >
          <Shell style={styles.menu}>
            {[
              {
                key: "photos",
                label: "Photos",
                icon: { ios: "photo.on.rectangle", android: "image" } as const,
                color: colors.system.blue,
                onPress: pickPhotos,
              },
              {
                key: "document",
                label: "Document",
                icon: { ios: "doc.text", android: "description" } as const,
                color: colors.system.orange,
                onPress: pickDocument,
              },
            ].map((item) => (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                onPress={item.onPress}
                style={({ pressed }) => [
                  styles.menuRow,
                  pressed && {
                    backgroundColor: withAlpha(colors.foreground, 0.06),
                  },
                ]}
              >
                <SymbolView name={item.icon} size={20} tintColor={item.color} />
                <ThemedText variant="body">{item.label}</ThemedText>
              </Pressable>
            ))}
          </Shell>
        </Animated.View>
      ) : null}

      <View style={styles.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={menu ? "Fermer" : "Joindre"}
          onPress={() => {
            Haptics.selectionAsync();
            setMenu((value) => !value);
          }}
        >
          <Shell round>
            <SymbolView
              name={{
                ios: menu ? "xmark" : "plus",
                android: menu ? "close" : "add",
              }}
              size={19}
              weight="medium"
              tintColor={colors.foreground}
            />
          </Shell>
        </Pressable>
        <Shell style={[styles.flex, styles.field]}>
          <TextInput
            ref={input}
            accessibilityLabel="Message"
            value={draft}
            onChangeText={setDraft}
            onFocus={() => setMenu(false)}
            placeholder="Écrire un message"
            placeholderTextColor={colors.placeholder}
            selectionColor={colors.primary}
            keyboardAppearance={scheme}
            multiline
            maxLength={4000}
            style={[styles.input, { color: colors.foreground }]}
          />
          {canSend || uploading ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Envoyer"
              accessibilityState={{ disabled: !canSend }}
              disabled={!canSend}
              onPress={send}
              style={[
                styles.send,
                {
                  backgroundColor: canSend
                    ? colors.primary
                    : withAlpha(colors.primary, 0.4),
                },
              ]}
            >
              <SymbolView
                name={{ ios: "arrow.up", android: "arrow_upward" }}
                size={16}
                weight="bold"
                tintColor={colors.primaryForeground}
              />
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Enregistrer une note vocale"
              hitSlop={6}
              onPress={startRecording}
              style={styles.mic}
            >
              <SymbolView
                name={{ ios: "mic", android: "mic" }}
                size={19}
                tintColor={colors.foreground}
              />
            </Pressable>
          )}
        </Shell>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
    paddingBottom: spacing[2],
  },
  bar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing[2],
  },
  flex: {
    flex: 1,
  },
  round: {
    width: control,
    height: control,
    borderRadius: control / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  capsule: {
    borderRadius: 22,
    borderCurve: "continuous",
  },
  field: {
    flexDirection: "row",
    alignItems: "flex-end",
    minHeight: control,
    paddingLeft: spacing[4],
    paddingRight: 5,
    paddingVertical: 5,
  },
  input: {
    flex: 1,
    fontSize: type.body.fontSize,
    maxHeight: 120,
    paddingTop: 7,
    paddingBottom: 7,
  },
  mic: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  send: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  recording: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    height: control,
    paddingLeft: spacing[4],
    paddingRight: 5,
  },
  recDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  timer: {
    fontSize: 17,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
    minWidth: 40,
  },
  levels: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 2,
    overflow: "hidden",
  },
  level: {
    width: 3,
    borderRadius: 1.5,
  },
  hintRow: {
    alignItems: "center",
  },
  hint: {
    paddingHorizontal: spacing[3],
    paddingVertical: 6,
  },
  trayScroll: {
    marginHorizontal: -spacing[4],
    flexGrow: 0,
  },
  tray: {
    gap: spacing[2],
    paddingHorizontal: spacing[4],
  },
  pending: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    padding: spacing[2],
    paddingRight: spacing[3],
    maxWidth: 280,
  },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  fileBadge: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  fileBadgeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  pendingText: {
    flexShrink: 1,
    gap: 1,
  },
  strong: {
    fontWeight: "600",
  },
  remove: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  linkChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    padding: spacing[2],
    paddingRight: spacing[3],
  },
  linkIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  menuWrap: {
    alignItems: "flex-start",
  },
  menu: {
    minWidth: 210,
    paddingVertical: spacing[1.5],
    borderRadius: radius["3xl"],
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
});
