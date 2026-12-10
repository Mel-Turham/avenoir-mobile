import type { SystemColor } from "@/shared/theme";

export type ConversationKind = "direct" | "group";

export type ChatFilter = "all" | ConversationKind;

export type Conversation = {
  id: string;
  workspaceId: string;
  kind: ConversationKind;
  name?: string;
  description?: string;
  color: SystemColor;
  image?: string;
  memberIds: string[];
  pinned: boolean;
  createdById: string;
  createdAt: Date;
  typingIds: string[];
  recordingIds: string[];
};

export type AttachmentKind = "image" | "file" | "audio" | "link";

export type LinkPreview = {
  siteName: string;
  title: string;
  description?: string;
  image?: string;
};

export type Attachment = {
  id: string;
  kind: AttachmentKind;
  name: string;
  uri?: string;
  url?: string;
  size?: number;
  duration?: number;
  waveform?: number[];
  preview?: LinkPreview;
  width?: number;
  height?: number;
};

export type Message = {
  id: string;
  conversationId: string;
  authorId: string;
  body: string;
  sentAt: Date;
  attachments: Attachment[];
  readBy: string[];
};

export type MessageBlock = {
  key: string;
  authorId: string;
  messages: Message[];
};

export type DaySection = {
  key: string;
  date: Date;
  blocks: MessageBlock[];
};
