import { roleLabels, type TeamMember } from "@/features/team";
import { daysBetween } from "@/shared/utils/time";

import type { AppNotification } from "../types";

type Part = { text: string; strong?: boolean };

export type SentencePart = Part & { key: string };

function distance(ms: number) {
  const minutes = Math.round(Math.abs(ms) / 60_000);
  if (minutes < 60) return `${Math.max(minutes, 1)} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} j`;
  const weeks = Math.round(days / 7);
  return `${weeks} sem.`;
}

export function timeAgo(date: Date, now: Date) {
  const ms = now.getTime() - date.getTime();
  if (ms < 60_000) return "À l’instant";
  return `Il y a ${distance(ms)}`;
}

export function relativeDue(date: Date, now: Date) {
  const ms = date.getTime() - now.getTime();
  return ms >= 0 ? `dans ${distance(ms)}` : `il y a ${distance(ms)}`;
}

export function dayGroup(date: Date, now: Date) {
  const days = daysBetween(now, date);
  if (days <= 0) return "Aujourd’hui";
  if (days === 1) return "Hier";
  if (days < 7) return "Cette semaine";
  return "Plus ancien";
}

export function sentence(
  notification: AppNotification,
  actor: TeamMember | undefined,
  workspaceName: string | undefined,
  now: Date,
): SentencePart[] {
  return parts(notification, actor, workspaceName, now).map((part, index) => ({
    ...part,
    key: `part-${index}`,
  }));
}

function parts(
  notification: AppNotification,
  actor: TeamMember | undefined,
  workspaceName: string | undefined,
  now: Date,
): Part[] {
  const { payload } = notification;
  const who = { text: actor?.name ?? "Quelqu’un", strong: true };
  switch (payload.kind) {
    case "invitation":
      return [
        who,
        { text: " vous invite à rejoindre " },
        { text: payload.workspaceName, strong: true },
        { text: ` en tant que ${roleLabels[payload.role].toLowerCase()}` },
      ];
    case "member_joined":
      return [
        who,
        { text: " a rejoint " },
        { text: workspaceName ?? "l’espace", strong: true },
        { text: ` en tant que ${roleLabels[payload.role].toLowerCase()}` },
      ];
    case "task_reminder":
      return [
        { text: payload.taskTitle, strong: true },
        { text: ` arrive à échéance ${relativeDue(payload.dueAt, now)}` },
      ];
    case "message":
      return payload.conversationName
        ? [
            who,
            { text: " a écrit dans " },
            { text: payload.conversationName, strong: true },
          ]
        : [
            who,
            {
              text: ` vous a envoyé ${payload.count > 1 ? `${payload.count} messages` : "un message"}`,
            },
          ];
    case "task_assigned":
      return [
        who,
        { text: " vous a assigné " },
        { text: payload.taskTitle, strong: true },
      ];
    case "task_completed":
      return [
        who,
        { text: " a terminé " },
        { text: payload.taskTitle, strong: true },
      ];
    case "group_added":
      return [
        who,
        { text: " vous a ajouté au groupe " },
        { text: payload.conversationName, strong: true },
      ];
  }
}
