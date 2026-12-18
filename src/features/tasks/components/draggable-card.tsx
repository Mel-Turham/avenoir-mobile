import { StyleSheet, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, {
  FadeIn,
  LinearTransition,
  type SharedValue,
} from "react-native-reanimated";

import { useLongPressDrag } from "../helpers/use-long-press-drag";
import type { Task } from "../types";
import { BoardCard } from "./board-card";

export const cardLayout = LinearTransition.springify()
  .duration(220)
  .dampingRatio(1);

export type DragStart = {
  task: Task;
  offsetX: number;
  offsetY: number;
};

type DraggableCardProps = {
  task: Task;
  active: boolean;
  settling: boolean;
  fingerX: SharedValue<number>;
  fingerY: SharedValue<number>;
  onMeasure: (id: string, width: number, height: number) => void;
  onOpen: () => void;
  onToggle: () => void;
  onDragStart: (start: DragStart) => void;
  onDragEnd: () => void;
};

export function DraggableCard({
  task,
  active,
  settling,
  fingerX,
  fingerY,
  onMeasure,
  onOpen,
  onToggle,
  onDragStart,
  onDragEnd,
}: DraggableCardProps) {
  const pan = useLongPressDrag({
    fingerX,
    fingerY,
    onStart: (offsetX, offsetY) => onDragStart({ task, offsetX, offsetY }),
    onEnd: onDragEnd,
  });

  return (
    <Animated.View
      layout={active || settling ? undefined : cardLayout}
      entering={settling ? undefined : FadeIn.duration(150)}
      style={active ? styles.collapsed : undefined}
    >
      <GestureDetector gesture={pan}>
        <View
          style={active ? styles.hidden : undefined}
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout;
            onMeasure(task.id, width, height);
          }}
        >
          <BoardCard task={task} onOpen={onOpen} onToggle={onToggle} />
        </View>
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  collapsed: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  hidden: {
    opacity: 0,
  },
});
