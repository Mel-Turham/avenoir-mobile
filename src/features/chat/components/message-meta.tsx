import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { formatClock } from "@/shared/utils/time";

import { type Receipt, receiptOf } from "../helpers/format";
import { onlineMemberIds } from "../helpers/mock-data";
import type { Conversation, Message } from "../types";
import { useBubbleColors } from "./message-bubble";

const readTint = "#A8E4FF";

const labels: Record<Receipt, string> = {
  sent: "Envoyé",
  delivered: "Distribué",
  read: "Lu",
};

export function Ticks({ receipt, color }: { receipt: Receipt; color: string }) {
  const double = receipt !== "sent";

  return (
    <Svg
      width={double ? 16 : 11}
      height={10}
      viewBox={double ? "0 0 16 10" : "0 0 11 10"}
    >
      <Path
        d="M1 5.4l2.9 2.9L10 1.6"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {double ? (
        <Path
          d="M7.6 7.9l.4.4L14.6 1.6"
          stroke={color}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ) : null}
    </Svg>
  );
}

export function MessageMeta({
  message,
  conversation,
  mine,
  timeFormat,
}: {
  message: Message;
  conversation: Conversation;
  mine: boolean;
  timeFormat: "12h" | "24h";
}) {
  const tone = useBubbleColors(mine);
  const receipt = mine
    ? receiptOf(message, conversation, onlineMemberIds)
    : null;

  return (
    <View
      style={styles.meta}
      accessible
      accessibilityLabel={`${formatClock(message.sentAt, timeFormat)}${receipt ? `, ${labels[receipt]}` : ""}`}
    >
      <Text style={[styles.time, { color: tone.muted }]}>
        {formatClock(message.sentAt, timeFormat)}
      </Text>
      {receipt ? (
        <Ticks
          receipt={receipt}
          color={receipt === "read" ? readTint : tone.muted}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  meta: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 3,
    paddingHorizontal: 8,
    paddingBottom: 2,
    marginTop: -2,
  },
  time: {
    fontSize: 11,
    fontVariant: ["tabular-nums"],
  },
});
