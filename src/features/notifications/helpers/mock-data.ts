import type { AppNotification, NotificationPayload } from "../types";

const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;

export function seedNotifications(now: Date): AppNotification[] {
  const ago = (ms: number) => new Date(now.getTime() - ms);
  const make = (
    id: string,
    workspaceId: string,
    payload: NotificationPayload,
    createdAt: Date,
    options: { actorId?: string; read?: boolean; archived?: boolean } = {},
  ): AppNotification => ({
    id,
    workspaceId,
    actorId: options.actorId,
    createdAt,
    readAt: options.read ? createdAt : null,
    archivedAt: options.archived ? createdAt : null,
    payload,
  });

  return [
    make(
      "n-1",
      "avenoir",
      {
        kind: "message",
        conversationId: "conv-avenoir-0",
        conversationName: "Équipe produit",
        preview:
          "On cale la démo client à 15 h ? J’ai mis à jour le déroulé dans le doc partagé.",
        count: 3,
      },
      ago(4 * minute),
      { actorId: "m-2" },
    ),
    make(
      "n-2",
      "avenoir",
      {
        kind: "task_assigned",
        taskId: "demo-client",
        taskTitle: "Préparer la démo client",
        priority: "high",
        dueAt: new Date(now.getTime() + day),
      },
      ago(38 * minute),
      { actorId: "m-3" },
    ),
    make(
      "n-3",
      "personal",
      {
        kind: "task_reminder",
        taskId: "page-tarifs",
        taskTitle: "Rédiger la page tarifs",
        dueAt: new Date(now.getTime() + 2 * hour),
        personal: true,
      },
      ago(1 * hour),
    ),
    make(
      "n-4",
      "avenoir",
      {
        kind: "invitation",
        workspaceName: "Atelier Lumen",
        role: "member",
        status: "pending",
      },
      ago(3 * hour),
      { actorId: "m-6" },
    ),
    make(
      "n-5",
      "avenoir",
      {
        kind: "task_completed",
        taskId: "parcours-invitation",
        taskTitle: "Tester le parcours d’invitation",
      },
      ago(5 * hour),
      { actorId: "m-5", read: true },
    ),
    make(
      "n-6",
      "avenoir",
      { kind: "member_joined", role: "member" },
      ago(day + 2 * hour),
      { actorId: "m-8" },
    ),
    make(
      "n-7",
      "avenoir",
      {
        kind: "group_added",
        conversationId: "conv-avenoir-2",
        conversationName: "Design & Front",
      },
      ago(day + 5 * hour),
      { actorId: "m-2", read: true },
    ),
    make(
      "n-8",
      "avenoir",
      {
        kind: "message",
        conversationId: "conv-avenoir-1",
        preview: "Tu as pu regarder les maquettes de l’écran de connexion ?",
        count: 1,
      },
      ago(day + 7 * hour),
      { actorId: "m-4", read: true },
    ),
    make(
      "n-9",
      "avenoir",
      {
        kind: "task_assigned",
        taskId: "alertes-sentry",
        taskTitle: "Configurer les alertes Sentry",
        priority: "medium",
        dueAt: new Date(now.getTime() + 4 * day),
      },
      ago(3 * day),
      { actorId: "m-7", read: true },
    ),
    make(
      "n-10",
      "studio-nova",
      { kind: "member_joined", role: "admin" },
      ago(4 * day),
      { actorId: "m-6", read: true },
    ),
    make(
      "n-11",
      "personal",
      {
        kind: "task_reminder",
        taskId: "faq-equipe",
        taskTitle: "Mettre à jour la FAQ",
        dueAt: ago(4 * day - 3 * hour),
        personal: true,
      },
      ago(5 * day),
      { read: true },
    ),
    make(
      "n-12",
      "avenoir",
      {
        kind: "invitation",
        workspaceName: "Studio Nova",
        role: "admin",
        status: "accepted",
      },
      ago(9 * day),
      { actorId: "m-3", read: true },
    ),
    make(
      "n-13",
      "avenoir",
      {
        kind: "task_completed",
        taskId: "ecran-connexion",
        taskTitle: "Finaliser l’écran de connexion",
      },
      ago(12 * day),
      { actorId: "m-4", read: true, archived: true },
    ),
    make(
      "n-14",
      "avenoir",
      {
        kind: "message",
        conversationId: "conv-avenoir-0",
        conversationName: "Équipe produit",
        preview: "Merci à tous pour le sprint, super boulot !",
        count: 1,
      },
      ago(15 * day),
      { actorId: "m-5", read: true, archived: true },
    ),
  ];
}
