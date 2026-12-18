import { startOfDay } from "@/shared/utils/time";

import type { Completion, TaskPriority } from "../types";

export type HistoryItem = Completion & { title: string; categoryId: string };

const priorities: TaskPriority[] = ["high", "medium", "medium", "low"];

const templates: { title: string; categoryId: string }[] = [
  { title: "Mettre à jour la roadmap", categoryId: "cat-focus" },
  { title: "Répondre aux retours utilisateurs", categoryId: "cat-client" },
  { title: "Préparer le point hebdo", categoryId: "cat-meeting" },
  { title: "Revoir les maquettes du profil", categoryId: "cat-focus" },
  { title: "Corriger les bugs remontés", categoryId: "cat-focus" },
  { title: "Rédiger le compte rendu client", categoryId: "cat-client" },
  { title: "Planifier le sprint suivant", categoryId: "cat-meeting" },
  { title: "Tester la synchronisation", categoryId: "cat-focus" },
  { title: "Envoyer la facture du mois", categoryId: "cat-client" },
  { title: "Nettoyer le backlog", categoryId: "cat-meeting" },
  { title: "Documenter l’API des tâches", categoryId: "cat-focus" },
  { title: "Relancer le client pour validation", categoryId: "cat-client" },
  { title: "Organiser l’atelier d’idéation", categoryId: "cat-meeting" },
  { title: "Optimiser le chargement de l’accueil", categoryId: "cat-focus" },
];

function noise(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

export function completionHistory(now: Date, days = 730): HistoryItem[] {
  const today = startOfDay(now);
  const history: HistoryItem[] = [];

  for (let offset = days; offset >= 1; offset -= 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - offset);
    const weekend = day.getDay() === 0 || day.getDay() === 6;
    const trend = 1 + (days - offset) / days;
    const count = Math.floor(
      noise(offset) * (weekend ? 1.6 : 3.4) * trend + (weekend ? 0 : 0.4),
    );
    for (let index = 0; index < count; index += 1) {
      const seed = offset * 7 + index;
      const template =
        templates[Math.floor(noise(seed + 0.25) * templates.length)];
      history.push({
        id: `history-${offset}-${index}`,
        title: template.title,
        categoryId: template.categoryId,
        date: new Date(day.getTime() + (9 + index * 2) * 3_600_000),
        priority: priorities[Math.floor(noise(seed) * priorities.length)],
        onTime: noise(seed + 0.5) > 0.18,
      });
    }
  }

  return history;
}
