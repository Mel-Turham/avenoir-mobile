import type { EventCategory, EventStatus } from "../types";

export const eventCategories: EventCategory[] = [
  { id: "cat-meeting", name: "Réunion", color: "blue" },
  { id: "cat-focus", name: "Travail concentré", color: "purple" },
  { id: "cat-client", name: "Client", color: "pink" },
  { id: "cat-personal", name: "Personnel", color: "green" },
  { id: "cat-sport", name: "Sport", color: "orange" },
  { id: "cat-leave", name: "Congé", color: "cyan" },
];

const fallback: EventCategory = {
  id: "none",
  name: "Sans catégorie",
  color: "gray",
};

export function categoryOf(id: string) {
  return eventCategories.find((category) => category.id === id) ?? fallback;
}

export const statusMeta: Record<
  EventStatus,
  { label: string; color: "green" | "orange" | "red" }
> = {
  confirmed: { label: "Confirmé", color: "green" },
  tentative: { label: "À confirmer", color: "orange" },
  cancelled: { label: "Annulé", color: "red" },
};

export const statusOrder: EventStatus[] = [
  "confirmed",
  "tentative",
  "cancelled",
];
