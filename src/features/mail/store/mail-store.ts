import { useSyncExternalStore } from "react";

import { previewOf } from "../helpers/format";
import { seedMails } from "../helpers/mock-data";
import type { Mail, MailAddress, MailFolderRole } from "../types";

let mails: Mail[] = seedMails();

const listeners = new Set<() => void>();

function set(next: Mail[]) {
  mails = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMails() {
  return useSyncExternalStore(
    subscribe,
    () => mails,
    () => mails,
  );
}

function patch(id: string, change: Partial<Mail>) {
  set(mails.map((mail) => (mail.id === id ? { ...mail, ...change } : mail)));
}

export function setRead(id: string, isRead: boolean) {
  patch(id, { isRead });
}

export function toggleFlag(id: string) {
  const mail = mails.find((item) => item.id === id);
  if (mail) patch(id, { flagged: !mail.flagged });
}

export function moveTo(id: string, folder: MailFolderRole) {
  patch(id, { folder });
}

export function removeMail(id: string) {
  const mail = mails.find((item) => item.id === id);
  if (!mail) return;
  if (mail.folder === "deleted") {
    set(mails.filter((item) => item.id !== id));
  } else {
    patch(id, { folder: "deleted" });
  }
}

export function restoreMail(snapshot: Mail) {
  set(
    mails.some((item) => item.id === snapshot.id)
      ? mails.map((item) => (item.id === snapshot.id ? snapshot : item))
      : [snapshot, ...mails],
  );
}

export function markAllRead(ids: string[]) {
  const targets = new Set(ids);
  set(
    mails.map((mail) =>
      targets.has(mail.id) ? { ...mail, isRead: true } : mail,
    ),
  );
}

export function sendMail(input: {
  accountId: string;
  from: MailAddress;
  to: MailAddress[];
  cc: MailAddress[];
  subject: string;
  body: string;
}) {
  const mail: Mail = {
    ...input,
    id: `sent-${Date.now()}`,
    folder: "sent",
    subject: input.subject || "(Sans objet)",
    preview: previewOf(input.body),
    date: new Date(),
    isRead: true,
    flagged: false,
    attachments: [],
  };
  set([mail, ...mails]);
  return mail;
}
