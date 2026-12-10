import { Image } from "expo-image";
import { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  Share,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton } from "@/shared/components/atoms/icon-button";

import type { Attachment } from "../types";

export type ViewerState = { images: Attachment[]; index: number } | null;

export function ImageViewer({
  state,
  onClose,
}: {
  state: ViewerState;
  onClose: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const images = state?.images ?? [];
  const current = images[index] ?? images[0];

  return (
    <Modal
      visible={state !== null}
      animationType="fade"
      presentationStyle="overFullScreen"
      transparent
      statusBarTranslucent
      onShow={() => setIndex(state?.index ?? 0)}
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        {state ? (
          <FlatList
            data={images}
            keyExtractor={(item) => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={state.index}
            getItemLayout={(_, position) => ({
              length: width,
              offset: width * position,
              index: position,
            })}
            onMomentumScrollEnd={(event) =>
              setIndex(Math.round(event.nativeEvent.contentOffset.x / width))
            }
            renderItem={({ item }) => (
              <Pressable onPress={onClose} style={{ width, height }}>
                <Image
                  source={{ uri: item.uri }}
                  style={styles.fill}
                  contentFit="contain"
                  accessibilityLabel={item.name}
                />
              </Pressable>
            )}
          />
        ) : null}
        <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
          <IconButton
            icon={{ ios: "xmark", android: "close" }}
            accessibilityLabel="Fermer"
            appearance="dark"
            onPress={onClose}
          />
          <View style={styles.title}>
            <Text numberOfLines={1} style={styles.name}>
              {current?.name ?? ""}
            </Text>
            {images.length > 1 ? (
              <Text style={styles.count}>
                {index + 1} sur {images.length}
              </Text>
            ) : null}
          </View>
          <IconButton
            icon={{ ios: "square.and.arrow.up", android: "share" }}
            accessibilityLabel="Partager"
            appearance="dark"
            onPress={() => {
              if (current?.uri)
                Share.share({ url: current.uri, title: current.name });
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000000",
  },
  fill: {
    width: "100%",
    height: "100%",
  },
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  title: {
    flex: 1,
    alignItems: "center",
  },
  name: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  count: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
  },
});
