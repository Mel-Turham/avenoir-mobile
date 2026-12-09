import type {
  AgendaEvent,
  Kpi,
  Person,
  PriorityTask,
  SplitDay,
  TeamMember,
  WeekDay,
  WorkCategory,
} from "../types";

export const currentUser = {
  firstName: "Léa",
  person: "LM",
  email: "lea.martin@exemple.com",
};

export const people: Record<string, Person> = {
  LM: { id: "LM", name: "Léa Martin", initials: "LM", color: "green" },
  SA: { id: "SA", name: "Sarah Amrani", initials: "SA", color: "pink" },
  HP: { id: "HP", name: "Hugo Petit", initials: "HP", color: "indigo" },
  TK: { id: "TK", name: "Théo Klein", initials: "TK", color: "orange" },
  IB: { id: "IB", name: "Inès Benali", initials: "IB", color: "purple" },
};

export const kpis: Kpi[] = [
  {
    key: "today",
    label: "Aujourd’hui",
    value: "3",
    caption: "événements restants",
    icon: { ios: "calendar", android: "calendar_today" },
    color: "blue",
  },
  {
    key: "week",
    label: "Cette semaine",
    value: "18 h 30",
    caption: "sur 14 événements",
    icon: { ios: "clock.fill", android: "schedule" },
    color: "purple",
  },
  {
    key: "open",
    label: "Tâches ouvertes",
    value: "12",
    caption: "dont 5 pour vous",
    icon: { ios: "list.bullet.rectangle.fill", android: "list_alt" },
    color: "orange",
  },
  {
    key: "progress",
    label: "Progression",
    value: "64 %",
    caption: "16 sur 25 terminées",
    icon: { ios: "checkmark.circle.fill", android: "check_circle" },
    color: "green",
  },
];

export const agenda: AgendaEvent[] = [
  {
    id: "standup",
    title: "Point quotidien",
    start: "09:00",
    end: "09:30",
    place: "Visio",
    color: "indigo",
    status: "past",
  },
  {
    id: "design-review",
    title: "Revue design",
    start: "10:00",
    end: "11:00",
    place: "Salle Atlas",
    color: "blue",
    status: "live",
    progress: 0.55,
    attendees: ["LM", "TK", "SA"],
  },
  {
    id: "sprint-review",
    title: "Revue sprint",
    start: "14:00",
    end: "15:00",
    place: "Visio",
    color: "green",
    status: "upcoming",
  },
  {
    id: "one-on-one",
    title: "Un-à-un avec Théo",
    start: "16:30",
    end: "17:00",
    place: "Bureau 2",
    color: "orange",
    status: "upcoming",
  },
];

export const priorityTasks: PriorityTask[] = [
  {
    id: "mockups",
    title: "Valider les maquettes mobile",
    priority: "urgent",
    due: "Hier",
    overdue: true,
    owner: "LM",
  },
  {
    id: "demo",
    title: "Préparer la démo client",
    priority: "high",
    due: "Aujourd’hui",
    owner: "LM",
  },
  {
    id: "outlook",
    title: "Corriger la synchro Outlook",
    priority: "high",
    due: "Demain",
    owner: "HP",
  },
  {
    id: "notes",
    title: "Rédiger les notes de version 2.4",
    priority: "medium",
    due: "Lun. 7 déc.",
    owner: "SA",
  },
];

export const taskProgress = { done: 16, total: 25 };

export const week: WeekDay[] = [
  { key: "mon", label: "L", hours: 3.5 },
  { key: "tue", label: "M", hours: 5 },
  { key: "wed", label: "M", hours: 2 },
  { key: "thu", label: "J", hours: 4.5 },
  { key: "fri", label: "V", hours: 3.5 },
  { key: "sat", label: "S", hours: 0, today: true },
  { key: "sun", label: "D", hours: 0 },
];

export const weekSummary = {
  planned: "18 h 30",
  capacity: "35 h",
  load: 0.53,
  events: 14,
  openTasks: 5,
};

export const team: TeamMember[] = [
  { person: "LM", status: "Product designer", presence: "available", load: 53 },
  { person: "SA", status: "Disponible", presence: "available", load: 45 },
  {
    person: "HP",
    status: "Développeur mobile",
    presence: "available",
    load: 60,
  },
  {
    person: "TK",
    status: "En réunion · Revue design",
    presence: "busy",
    load: 82,
  },
  { person: "IB", status: "Absente jusqu’à lundi", presence: "away", load: 0 },
];

export const categories: WorkCategory[] = [
  { key: "design", label: "Design", color: "indigo", share: 34 },
  { key: "meetings", label: "Réunions", color: "blue", share: 28 },
  { key: "dev", label: "Développement", color: "green", share: 24 },
  { key: "client", label: "Client", color: "orange", share: 14 },
];

export const split: SplitDay[] = [
  {
    key: "mon",
    label: "L",
    segments: [
      { category: "design", hours: 1.5 },
      { category: "meetings", hours: 1 },
      { category: "dev", hours: 1 },
    ],
  },
  {
    key: "tue",
    label: "M",
    segments: [
      { category: "design", hours: 1.5 },
      { category: "meetings", hours: 1.5 },
      { category: "dev", hours: 1 },
      { category: "client", hours: 1 },
    ],
  },
  {
    key: "wed",
    label: "M",
    segments: [
      { category: "design", hours: 0.5 },
      { category: "meetings", hours: 0.5 },
      { category: "dev", hours: 1 },
    ],
  },
  {
    key: "thu",
    label: "J",
    segments: [
      { category: "design", hours: 1 },
      { category: "meetings", hours: 1.5 },
      { category: "dev", hours: 1 },
      { category: "client", hours: 1 },
    ],
  },
  {
    key: "fri",
    label: "V",
    segments: [
      { category: "design", hours: 1.5 },
      { category: "meetings", hours: 0.5 },
      { category: "dev", hours: 1 },
      { category: "client", hours: 0.5 },
    ],
  },
  { key: "sat", label: "S", segments: [] },
  { key: "sun", label: "D", segments: [] },
];

export const splitSummary = { total: "18 h 30", peak: "5 h", peakDay: "mardi" };

export const unreadNotifications = 3;
