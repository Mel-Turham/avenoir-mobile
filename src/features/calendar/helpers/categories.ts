import type { EventStatus } from "../types";

export { categoryOf } from "@/features/categories";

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
