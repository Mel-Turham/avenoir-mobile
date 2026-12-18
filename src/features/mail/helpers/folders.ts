import type { Glyph } from "@/shared/types/glyph";

import type { MailFolderRole } from "../types";

export const folderOrder: MailFolderRole[] = [
  "inbox",
  "drafts",
  "sent",
  "archive",
  "junk",
  "deleted",
];

export const folderMeta: Record<
  MailFolderRole,
  { label: string; icon: Glyph }
> = {
  inbox: { label: "Réception", icon: { ios: "tray", android: "inbox" } },
  drafts: {
    label: "Brouillons",
    icon: { ios: "doc", android: "draft" },
  },
  sent: {
    label: "Envoyés",
    icon: { ios: "paperplane", android: "send" },
  },
  archive: {
    label: "Archives",
    icon: { ios: "archivebox", android: "archive" },
  },
  junk: {
    label: "Indésirables",
    icon: { ios: "xmark.bin", android: "report" },
  },
  deleted: {
    label: "Corbeille",
    icon: { ios: "trash", android: "delete" },
  },
};

export function isOutgoing(folder: MailFolderRole) {
  return folder === "sent" || folder === "drafts";
}

export function folderCount(
  folder: MailFolderRole,
  total: number,
  unread: number,
) {
  if (folder === "drafts") return total;
  if (folder === "sent" || folder === "deleted") return 0;
  return unread;
}
