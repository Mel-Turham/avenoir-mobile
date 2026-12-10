import { formatClock, startOfDay } from "@/shared/utils/time";

import type { Attachment, Conversation, DaySection, Message } from "../types";

const groupWindow = 5 * 60_000;
const dayMs = 86_400_000;

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function daysBetween(now: Date, date: Date) {
  return Math.round(
    (startOfDay(now).getTime() - startOfDay(date).getTime()) / dayMs,
  );
}

export function listTime(date: Date, now: Date, timeFormat: "12h" | "24h") {
  const days = daysBetween(now, date);
  if (days === 0) return formatClock(date, timeFormat);
  if (days === 1) return "Hier";
  if (days < 7) {
    return capitalize(date.toLocaleDateString("fr-FR", { weekday: "short" }));
  }
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

export function dayLabel(date: Date, now: Date, timeFormat: "12h" | "24h") {
  const days = daysBetween(now, date);
  const clock = formatClock(date, timeFormat);
  if (days === 0) return `Aujourd’hui ${clock}`;
  if (days === 1) return `Hier ${clock}`;
  const label = date.toLocaleDateString(
    "fr-FR",
    days < 7
      ? { weekday: "long" }
      : { weekday: "long", day: "numeric", month: "long" },
  );
  return `${capitalize(label)} ${clock}`;
}

export function groupMessages(messages: Message[]): DaySection[] {
  const sorted = [...messages].sort(
    (a, b) => a.sentAt.getTime() - b.sentAt.getTime(),
  );
  const days: DaySection[] = [];
  for (const message of sorted) {
    let section = days.at(-1);
    const previousDay = section?.blocks.at(-1)?.messages.at(-1);
    if (
      !section ||
      !previousDay ||
      daysBetween(message.sentAt, previousDay.sentAt) !== 0 ||
      message.sentAt.getTime() - previousDay.sentAt.getTime() > 3 * 3_600_000
    ) {
      section = { key: message.id, date: message.sentAt, blocks: [] };
      days.push(section);
    }
    const block = section.blocks.at(-1);
    const previous = block?.messages.at(-1);
    if (
      block &&
      previous &&
      block.authorId === message.authorId &&
      message.sentAt.getTime() - previous.sentAt.getTime() < groupWindow
    ) {
      block.messages.push(message);
    } else {
      section.blocks.push({
        key: message.id,
        authorId: message.authorId,
        messages: [message],
      });
    }
  }
  return days;
}

export function formatDuration(seconds = 0) {
  const total = Math.max(0, Math.round(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function formatFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
}

export type PreviewKind = "text" | "audio" | "image" | "file" | "link";

export function messagePreview(message: Message): {
  kind: PreviewKind;
  text: string;
} {
  const body = message.body.trim();
  const media = message.attachments.find((item) => item.kind !== "link");
  const link = message.attachments.find((item) => item.kind === "link");
  if (media?.kind === "audio") {
    return { kind: "audio", text: formatDuration(media.duration) };
  }
  if (media?.kind === "image") {
    const count = message.attachments.filter(
      (item) => item.kind === "image",
    ).length;
    return {
      kind: "image",
      text: body || (count > 1 ? `${count} photos` : "Photo"),
    };
  }
  if (media?.kind === "file") return { kind: "file", text: body || media.name };
  if (link) {
    return {
      kind: "link",
      text: body || link.preview?.title || link.url || link.name,
    };
  }
  return { kind: "text", text: body };
}

export type FileType = {
  label: string;
  color:
    | "red"
    | "blue"
    | "green"
    | "orange"
    | "gray"
    | "purple"
    | "teal"
    | "pink";
  document: boolean;
};

const fileTypes: Record<string, FileType> = {
  pdf: { label: "PDF", color: "red", document: true },
  doc: { label: "DOC", color: "blue", document: true },
  docx: { label: "DOCX", color: "blue", document: true },
  xls: { label: "XLS", color: "green", document: true },
  xlsx: { label: "XLSX", color: "green", document: true },
  csv: { label: "CSV", color: "green", document: true },
  ppt: { label: "PPT", color: "orange", document: true },
  pptx: { label: "PPTX", color: "orange", document: true },
  txt: { label: "TXT", color: "gray", document: true },
  fig: { label: "FIG", color: "purple", document: false },
  sketch: { label: "SKT", color: "orange", document: false },
  psd: { label: "PSD", color: "blue", document: false },
  ai: { label: "AI", color: "orange", document: false },
  png: { label: "PNG", color: "teal", document: false },
  jpg: { label: "JPG", color: "teal", document: false },
  mp4: { label: "MP4", color: "pink", document: false },
  mp3: { label: "MP3", color: "pink", document: false },
  zip: { label: "ZIP", color: "gray", document: false },
  rar: { label: "RAR", color: "gray", document: false },
  "7z": { label: "7Z", color: "gray", document: false },
};

export function fileType(name: string): FileType {
  const ext = name.includes(".")
    ? (name.split(".").pop() ?? "").toLowerCase()
    : "";
  return (
    fileTypes[ext] ?? {
      label: ext.toUpperCase() || "FICHIER",
      color: "gray",
      document: false,
    }
  );
}

const urlPattern =
  /(?:https?:\/\/)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:com|net|org|io|app|dev|fr|me|co|design|so)(?:\/[^\s]*[^\s.,;:!?)])?/gi;

export function splitLinks(text: string) {
  const parts: { text: string; start: number; url?: string }[] = [];
  let index = 0;
  for (const match of text.matchAll(urlPattern)) {
    const start = match.index ?? 0;
    if (start > 0 && /[@\w]/.test(text.charAt(start - 1))) continue;
    if (start > index)
      parts.push({ text: text.slice(index, start), start: index });
    const raw = match[0];
    parts.push({
      text: raw,
      start,
      url: /^https?:\/\//i.test(raw) ? raw : `https://${raw}`,
    });
    index = start + raw.length;
  }
  if (index < text.length)
    parts.push({ text: text.slice(index), start: index });
  return parts;
}

export function firstUrl(text: string) {
  return splitLinks(text).find((part) => part.url)?.url;
}

export function hostname(url: string) {
  return url
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./, "")
    .split("/")[0];
}

export type Receipt = "sent" | "delivered" | "read";

export function receiptOf(
  message: Message,
  conversation: Conversation,
  online: Set<string>,
): Receipt {
  const recipients = conversation.memberIds.filter(
    (id) => id !== message.authorId,
  );
  const readers = recipients.filter((id) => message.readBy.includes(id));
  if (recipients.length > 0 && readers.length === recipients.length)
    return "read";
  if (readers.length > 0 || recipients.some((id) => online.has(id)))
    return "delivered";
  return "sent";
}

export function shortDay(date: Date, now: Date) {
  const start = (value: Date) =>
    new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  const days = Math.round((start(now) - start(date)) / 86_400_000);
  if (days <= 0) return "Aujourd’hui";
  if (days === 1) return "Hier";
  if (days < 7) {
    const weekday = date.toLocaleDateString("fr-FR", { weekday: "short" });
    return weekday.charAt(0).toUpperCase() + weekday.slice(1);
  }
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export function groupSlug(name: string) {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const verbs = {
  typing: { one: "écrit…", many: "écrivent…" },
  recording: { one: "enregistre un audio…", many: "enregistrent un audio…" },
};

export function activityLabel(
  activity: "typing" | "recording",
  names: string[],
) {
  const { one, many } = verbs[activity];
  if (names.length === 1) return `${names[0]} ${one}`;
  if (names.length === 2) return `${names[0]} et ${names[1]} ${many}`;
  const rest = names.length - 2;
  return `${names[0]}, ${names[1]} et ${rest} autre${rest > 1 ? "s" : ""} ${many}`;
}

export function splitOutgoing<T extends { kind: Attachment["kind"] }>(
  body: string,
  attachments: T[],
) {
  const files = attachments.filter((item) => item.kind === "file");
  if (files.length === 0) return [{ body, attachments }];
  const links = attachments.filter((item) => item.kind === "link");
  const media = attachments.filter(
    (item) => item.kind !== "file" && item.kind !== "link",
  );
  const groups: T[][] = [
    ...(media.length ? [media] : []),
    ...files.map((file) => [file]),
  ];
  return groups.map((group, index) => ({
    body: index === 0 ? body : "",
    attachments: index === 0 ? [...group, ...links] : group,
  }));
}
