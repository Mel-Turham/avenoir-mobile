import type { CalendarEvent, EventStatus } from "../types";
import { addDays, startOfWeek } from "./dates";
import { currentMemberId } from "./members";

type Template = {
  title: string;
  start?: [number, number];
  end?: [number, number];
  categoryId: string;
  attendeeIds?: string[];
  location?: string;
  description?: string;
  status?: EventStatus;
  createdById?: string;
};

const everyone = ["m-1", "m-2", "m-3", "m-4", "m-5", "m-6"];

const standup: Template = {
  title: "Standup quotidien",
  start: [9, 0],
  end: [9, 15],
  categoryId: "cat-meeting",
  attendeeIds: everyone,
  location: "Google Meet",
};

const week: Record<number, Template[]> = {
  0: [
    standup,
    {
      title: "Deep work roadmap",
      start: [9, 30],
      end: [11, 30],
      categoryId: "cat-focus",
      attendeeIds: ["m-1"],
    },
    {
      title: "Point backend",
      start: [11, 30],
      end: [12, 0],
      categoryId: "cat-meeting",
      attendeeIds: ["m-1", "m-3", "m-5"],
      location: "Google Meet",
      description: "Alignement sur les endpoints à livrer cette semaine.",
    },
    {
      title: "Séance de yoga",
      start: [12, 15],
      end: [13, 0],
      categoryId: "cat-sport",
      attendeeIds: ["m-1", "m-4"],
      location: "Studio Zen",
    },
  ],
  1: [
    standup,
    {
      title: "Revue design system",
      start: [9, 30],
      end: [10, 30],
      categoryId: "cat-meeting",
      attendeeIds: ["m-1", "m-4", "m-5"],
      location: "Figma",
    },
    {
      title: "Déjeuner équipe",
      start: [12, 30],
      end: [13, 30],
      categoryId: "cat-personal",
      attendeeIds: everyone,
      location: "Café Pinson",
    },
    {
      title: "Sprint planning",
      start: [14, 0],
      end: [15, 30],
      categoryId: "cat-meeting",
      attendeeIds: everyone,
      location: "Salle Horizon",
    },
  ],
  2: [
    standup,
    {
      title: "Atelier produit",
      start: [10, 0],
      end: [11, 30],
      categoryId: "cat-focus",
      attendeeIds: ["m-1", "m-4"],
    },
    {
      title: "Appel Studio Nova",
      start: [16, 0],
      end: [17, 0],
      categoryId: "cat-client",
      attendeeIds: ["m-1", "m-6"],
      location: "Visio",
      status: "tentative",
    },
  ],
  3: [
    {
      title: "Congé - Hugo Leroy",
      categoryId: "cat-leave",
      attendeeIds: ["m-5"],
      createdById: "m-5",
    },
    {
      title: "Rendez-vous dentiste",
      start: [8, 0],
      end: [8, 45],
      categoryId: "cat-personal",
      attendeeIds: ["m-1"],
    },
    standup,
    {
      title: "Revue du design system",
      start: [9, 30],
      end: [10, 30],
      categoryId: "cat-meeting",
      attendeeIds: ["m-1", "m-4", "m-5"],
      location: "Figma",
    },
    {
      title: "Point client Studio Nova",
      start: [11, 0],
      end: [12, 0],
      categoryId: "cat-client",
      attendeeIds: ["m-1", "m-6"],
      location: "Google Meet",
    },
    {
      title: "Webinaire marketing",
      start: [13, 0],
      end: [14, 0],
      categoryId: "cat-meeting",
      attendeeIds: ["m-1", "m-6"],
      location: "Livestorm",
    },
    {
      title: "Formation sécurité",
      start: [15, 0],
      end: [16, 30],
      categoryId: "cat-focus",
      attendeeIds: ["m-2", "m-3", "m-4"],
      location: "Salle Horizon",
      description:
        "Bonnes pratiques d’authentification et gestion des secrets.",
      createdById: "m-2",
    },
  ],
  4: [
    standup,
    {
      title: "Démo de fin de sprint",
      start: [11, 0],
      end: [12, 0],
      categoryId: "cat-meeting",
      attendeeIds: everyone,
      location: "Salle Horizon",
    },
    {
      title: "Course à pied",
      start: [18, 30],
      end: [19, 30],
      categoryId: "cat-sport",
      attendeeIds: ["m-1"],
      location: "Parc Monceau",
    },
  ],
  5: [
    {
      title: "Marché du samedi",
      start: [10, 0],
      end: [11, 0],
      categoryId: "cat-personal",
      attendeeIds: ["m-1"],
    },
    {
      title: "Séance de yoga",
      start: [12, 30],
      end: [13, 30],
      categoryId: "cat-sport",
      attendeeIds: ["m-1"],
      location: "Studio Prana",
    },
    {
      title: "Dîner entre amis",
      start: [20, 0],
      end: [22, 30],
      categoryId: "cat-personal",
      attendeeIds: ["m-1"],
      location: "Chez Camille",
    },
  ],
  6: [
    {
      title: "Brunch en famille",
      start: [11, 0],
      end: [13, 0],
      categoryId: "cat-personal",
      attendeeIds: ["m-1"],
      location: "Café des Arts",
    },
    {
      title: "Préparer la semaine",
      start: [17, 0],
      end: [17, 45],
      categoryId: "cat-focus",
      attendeeIds: ["m-1"],
    },
  ],
};

function at(day: Date, [hours, minutes]: [number, number]) {
  const date = new Date(day);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export function seedEvents(today = new Date()): CalendarEvent[] {
  const monday = startOfWeek(today, 1);
  const events: CalendarEvent[] = [];
  for (let offset = -5; offset <= 6; offset += 1) {
    const weekStart = addDays(monday, offset * 7);
    for (const [weekday, templates] of Object.entries(week)) {
      const day = addDays(weekStart, Number(weekday));
      templates.forEach((template, index) => {
        if (template.categoryId === "cat-leave" && offset !== 0) return;
        const allDay = !template.start;
        events.push({
          id: `seed-${offset}-${weekday}-${index}`,
          title: template.title,
          description: template.description,
          location: template.location,
          start: template.start ? at(day, template.start) : day,
          end: template.end ? at(day, template.end) : day,
          allDay,
          categoryId: template.categoryId,
          attendeeIds: template.attendeeIds ?? [currentMemberId],
          status: template.status ?? "confirmed",
          createdById: template.createdById ?? currentMemberId,
          source: "avenoir",
        });
      });
    }
  }
  return events;
}
