import type { Category } from "../types";

export const mockCategories: Category[] = [
  {
    id: "cat-meeting",
    name: "Réunion",
    color: "blue",
    icon: "people",
    description: "Réunions d'équipe et points de synchro",
  },
  {
    id: "cat-focus",
    name: "Travail concentré",
    color: "purple",
    icon: "focus",
    description: "Blocs de travail sans interruption",
  },
  {
    id: "cat-client",
    name: "Client",
    color: "pink",
    icon: "briefcase",
    description: "Rendez-vous et appels clients",
  },
  {
    id: "cat-personal",
    name: "Personnel",
    color: "green",
    icon: "heart",
    description: "Pauses, déjeuners, rendez-vous perso",
  },
  {
    id: "cat-sport",
    name: "Sport",
    color: "orange",
    icon: "sport",
    description: "Activité physique",
  },
  {
    id: "cat-leave",
    name: "Congé",
    color: "cyan",
    icon: "leave",
    description: "Absences et jours off",
  },
];
