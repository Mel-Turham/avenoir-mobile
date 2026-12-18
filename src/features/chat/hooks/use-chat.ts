import { useMemo } from "react";

import {
  CURRENT_MEMBER_ID,
  type TeamMember,
  useWorkspaceMembers,
} from "@/features/team";
import { useWorkspace } from "@/features/workspace";

import { ensureChat, useChatState } from "../store/chat-store";
import type { Conversation, Message } from "../types";

export type ConversationSummary = {
  conversation: Conversation;
  title: string;
  others: TeamMember[];
  last?: Message;
  unread: number;
  activity: number;
};

export function useChat() {
  const { workspace } = useWorkspace();
  const members = useWorkspaceMembers();
  ensureChat(
    workspace.id,
    members.map((member) => member.id),
    CURRENT_MEMBER_ID,
  );
  const state = useChatState();
  const meId = CURRENT_MEMBER_ID;

  const memberOf = useMemo(() => {
    const map = new Map(members.map((member) => [member.id, member]));
    return (id: string) => map.get(id);
  }, [members]);

  const summaries = useMemo<ConversationSummary[]>(() => {
    const own = state.conversations.filter(
      (conversation) => conversation.workspaceId === workspace.id,
    );
    return own
      .map((conversation) => {
        const messages = state.messages.filter(
          (message) => message.conversationId === conversation.id,
        );
        const last = messages.reduce<Message | undefined>(
          (latest, message) =>
            !latest || message.sentAt > latest.sentAt ? message : latest,
          undefined,
        );
        const others = conversation.memberIds
          .filter((id) => id !== meId)
          .flatMap((id) => {
            const member = memberOf(id);
            return member ? [member] : [];
          });
        return {
          conversation,
          others,
          last,
          title:
            conversation.kind === "group"
              ? (conversation.name ??
                others.map((member) => member.name.split(" ")[0]).join(", "))
              : (others[0]?.name ?? "Conversation"),
          unread: messages.filter((message) => !message.readBy.includes(meId))
            .length,
          activity: (last?.sentAt ?? conversation.createdAt).getTime(),
        };
      })
      .sort((a, b) => b.activity - a.activity);
  }, [state, workspace.id, memberOf]);

  return { workspace, members, memberOf, meId, summaries, state };
}
