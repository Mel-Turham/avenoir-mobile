import { people } from "@/shared/data/people";

import type { SplitDay, TeamMember, WeekDay, WorkCategory } from "../types";

export const currentUser = {
  firstName: "Mel",
  person: "LM",
  email: "mel.turham@exemple.com",
};

export const week: WeekDay[] = [
  { key: "mon", label: "L", hours: 3.5 },
  { key: "tue", label: "M", hours: 5 },
  { key: "wed", label: "M", hours: 2 },
  { key: "thu", label: "J", hours: 4.5 },
  { key: "fri", label: "V", hours: 3.5 },
  { key: "sat", label: "S", hours: 0, today: true },
  { key: "sun", label: "D", hours: 0 },
];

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

export const monthHours = [
  { key: "w1", label: "S1", value: 22 },
  { key: "w2", label: "S2", value: 31 },
  { key: "w3", label: "S3", value: 26 },
  { key: "w4", label: "S4", value: 18.5, current: true },
];

export const unreadNotifications = 3;

export { people };
