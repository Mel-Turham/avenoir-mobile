export type MailAddress = { name: string | null; email: string };

export type MailFolderRole =
  | "inbox"
  | "drafts"
  | "sent"
  | "archive"
  | "junk"
  | "deleted";

export type MailAttachment = {
  id: string;
  name: string;
  contentType: string;
  size: number;
  uri?: string;
};

export type Mail = {
  id: string;
  accountId: string;
  folder: MailFolderRole;
  subject: string;
  preview: string;
  body: string;
  from: MailAddress;
  to: MailAddress[];
  cc: MailAddress[];
  date: Date;
  isRead: boolean;
  flagged: boolean;
  attachments: MailAttachment[];
};

export type MailFilter = "all" | "unread";

export type ComposeMode = "new" | "reply" | "replyAll" | "forward";

export const UNIFIED_INBOX = "all";
