import type { SystemColor } from "@/shared/theme";

export type Person = {
  id: string;
  name: string;
  initials: string;
  color: SystemColor;
};

export const people: Record<string, Person> = {
  LM: { id: "LM", name: "Mel Turham", initials: "MT", color: "green" },
  SA: { id: "SA", name: "Sarah Amrani", initials: "SA", color: "pink" },
  HP: { id: "HP", name: "Hugo Petit", initials: "HP", color: "indigo" },
  TK: { id: "TK", name: "Théo Klein", initials: "TK", color: "orange" },
  IB: { id: "IB", name: "Inès Benali", initials: "IB", color: "purple" },
};
