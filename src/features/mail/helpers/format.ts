import type { SystemColor } from "@/shared/theme";
import { capitalize, formatClock } from "@/shared/utils/time";

import type { ComposeMode, Mail, MailAddress } from "../types";

const palette: SystemColor[] = [
  "blue",
  "green",
  "orange",
  "pink",
  "purple",
  "indigo",
  "teal",
  "red",
];

export function addressLabel(address: MailAddress | null) {
  return address ? (address.name ?? address.email) : "Expéditeur inconnu";
}

export function addressInitials(address: MailAddress | null) {
  const parts = addressLabel(address)
    .split(/[\s.@_-]+/)
    .filter(Boolean);
  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
}

export function addressColor(address: MailAddress | null): SystemColor {
  const key = address?.email ?? "";
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return palette[Math.abs(hash) % palette.length];
}

export function counterpart(mail: Mail, outgoing: boolean) {
  if (!outgoing) return addressLabel(mail.from);
  const names = mail.to.map(addressLabel);
  return names.length > 0 ? `À : ${names.join(", ")}` : "Sans destinataire";
}

export function fullDate(date: Date, timeFormat: "12h" | "24h") {
  const day = date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return `${capitalize(day)} à ${formatClock(date, timeFormat)}`;
}

const prefixes = { reply: "RE", replyAll: "RE", forward: "TR" } as const;

function withPrefix(subject: string, mode: Exclude<ComposeMode, "new">) {
  const prefix = prefixes[mode];
  return new RegExp(`^${prefix}\\s*:`, "i").test(subject)
    ? subject
    : `${prefix} : ${subject}`;
}

function sameAddress(a: MailAddress, b: MailAddress) {
  return a.email.toLowerCase() === b.email.toLowerCase();
}

export function draftFrom(mail: Mail, mode: ComposeMode, me: MailAddress) {
  if (mode === "new") return { to: [], cc: [], subject: "" };
  const subject = withPrefix(mail.subject, mode);
  if (mode === "forward") return { to: [], cc: [], subject };
  const to = [mail.from];
  const cc =
    mode === "replyAll"
      ? [...mail.to, ...mail.cc].filter(
          (address) =>
            !sameAddress(address, me) &&
            !to.some((item) => sameAddress(item, address)),
        )
      : [];
  return { to, cc, subject };
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseAddresses(value: string): MailAddress[] | null {
  const parts = value
    .split(/[,;\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
  const list: MailAddress[] = [];
  for (const part of parts) {
    const match = part.match(/^(.*)<([^>]+)>$/);
    const email = (match?.[2] ?? part).trim();
    if (!emailPattern.test(email)) return null;
    const name = match?.[1]?.trim().replace(/^"|"$/g, "") || null;
    list.push({ name, email });
  }
  return list;
}

export function formatAddresses(list: MailAddress[]) {
  return list
    .map((address) =>
      address.name ? `${address.name} <${address.email}>` : address.email,
    )
    .join(", ");
}

export function previewOf(body: string) {
  return body.replace(/\s+/g, " ").trim().slice(0, 140);
}
