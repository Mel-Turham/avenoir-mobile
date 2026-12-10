import { useEffect } from "react";

import { setTyping } from "../state/chat-store";
import type { Conversation } from "../types";

const sizes = [0, 1, 2, 3, 3, 4, 5];

function shuffle<T>(items: T[]) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

export function useTypingSimulation(
  conversation: Conversation | undefined,
  meId: string,
) {
  const id = conversation?.id;
  const group = conversation?.kind === "group";
  const members = conversation?.memberIds.join(",") ?? "";

  useEffect(() => {
    if (!id || !group) return;
    const candidates = members
      .split(",")
      .filter((memberId) => memberId && memberId !== meId);
    if (candidates.length < 2) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const size = Math.min(
        candidates.length,
        sizes[Math.floor(Math.random() * sizes.length)],
      );
      setTyping(id, shuffle(candidates).slice(0, size));
      timer = setTimeout(tick, 2800 + Math.random() * 2400);
    };
    setTyping(id, shuffle(candidates).slice(0, Math.min(3, candidates.length)));
    timer = setTimeout(tick, 4000);
    return () => clearTimeout(timer);
  }, [id, group, members, meId]);
}
