import { useSyncExternalStore } from "react";
import { splitOutgoing } from "../helpers/format";

import { seedChat } from "../helpers/mock-data";
import type {
  Attachment,
  Conversation,
  ConversationKind,
  Message,
} from "../types";

type ChatState = {
  seeded: Record<string, true>;
  conversations: Conversation[];
  messages: Message[];
};

let state: ChatState = { seeded: {}, conversations: [], messages: [] };

const listeners = new Set<() => void>();

function set(next: ChatState) {
  state = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function ensureChat(
  workspaceId: string,
  memberIds: string[],
  meId: string,
) {
  if (state.seeded[workspaceId] || memberIds.length < 2) return;
  const seed = seedChat(workspaceId, memberIds, meId, new Date());
  state = {
    seeded: { ...state.seeded, [workspaceId]: true },
    conversations: [...state.conversations, ...seed.conversations],
    messages: [...state.messages, ...seed.messages],
  };
}

export function useChatState() {
  return useSyncExternalStore(subscribe, () => state);
}

let sequence = 0;

export function sendMessage(
  conversationId: string,
  authorId: string,
  body: string,
  attachments: Omit<Attachment, "id">[] = [],
) {
  const now = Date.now();
  const created: Message[] = splitOutgoing(body.trim(), attachments).map(
    (part, position) => {
      sequence += 1;
      const id = `msg-${now}-${sequence}`;
      return {
        id,
        conversationId,
        authorId,
        body: part.body,
        sentAt: new Date(now + position),
        attachments: part.attachments.map((attachment, index) => ({
          ...attachment,
          id: `${id}-a${index}`,
        })),
        readBy: [authorId],
      };
    },
  );
  set({ ...state, messages: [...state.messages, ...created] });
  return created[0]?.id;
}

export function deleteMessage(id: string) {
  set({ ...state, messages: state.messages.filter((item) => item.id !== id) });
}

export function markRead(conversationId: string, memberId: string) {
  let changed = false;
  const messages = state.messages.map((message) => {
    if (
      message.conversationId !== conversationId ||
      message.readBy.includes(memberId)
    ) {
      return message;
    }
    changed = true;
    return { ...message, readBy: [...message.readBy, memberId] };
  });
  if (changed) set({ ...state, messages });
}

export function togglePin(conversationId: string) {
  set({
    ...state,
    conversations: state.conversations.map((conversation) =>
      conversation.id === conversationId
        ? { ...conversation, pinned: !conversation.pinned }
        : conversation,
    ),
  });
}

export function createConversation({
  workspaceId,
  meId,
  memberIds,
  name,
}: {
  workspaceId: string;
  meId: string;
  memberIds: string[];
  name?: string;
}) {
  const kind: ConversationKind = memberIds.length > 1 ? "group" : "direct";
  if (kind === "direct") {
    const existing = state.conversations.find(
      (conversation) =>
        conversation.workspaceId === workspaceId &&
        conversation.kind === "direct" &&
        conversation.memberIds.includes(memberIds[0]),
    );
    if (existing) return existing.id;
  }
  const conversation: Conversation = {
    id: `conv-${Date.now()}`,
    workspaceId,
    kind,
    name: kind === "group" ? name?.trim() || undefined : undefined,
    color: "blue",
    memberIds: [meId, ...memberIds],
    pinned: false,
    createdById: meId,
    createdAt: new Date(),
    typingIds: [],
    recordingIds: [],
  };
  set({ ...state, conversations: [conversation, ...state.conversations] });
  return conversation.id;
}

function patchConversation(id: string, patch: Partial<Conversation>) {
  set({
    ...state,
    conversations: state.conversations.map((conversation) =>
      conversation.id === id ? { ...conversation, ...patch } : conversation,
    ),
  });
}

export function updateGroup(
  id: string,
  patch: Pick<Conversation, "name" | "description" | "image">,
) {
  patchConversation(id, patch);
}

export function addMembers(id: string, memberIds: string[]) {
  const conversation = state.conversations.find((item) => item.id === id);
  if (!conversation) return;
  patchConversation(id, {
    memberIds: [
      ...conversation.memberIds,
      ...memberIds.filter(
        (memberId) => !conversation.memberIds.includes(memberId),
      ),
    ],
  });
}

export function leaveConversation(id: string) {
  set({
    ...state,
    conversations: state.conversations.filter((item) => item.id !== id),
    messages: state.messages.filter((message) => message.conversationId !== id),
  });
}

export function markUnread(conversationId: string, memberId: string) {
  const last = [...state.messages]
    .filter(
      (message) =>
        message.conversationId === conversationId &&
        message.authorId !== memberId,
    )
    .sort((a, b) => a.sentAt.getTime() - b.sentAt.getTime())
    .at(-1);
  if (!last) return;
  set({
    ...state,
    messages: state.messages.map((message) =>
      message.id === last.id
        ? { ...message, readBy: message.readBy.filter((id) => id !== memberId) }
        : message,
    ),
  });
}

export function setTyping(conversationId: string, typingIds: string[]) {
  patchConversation(conversationId, { typingIds });
}
