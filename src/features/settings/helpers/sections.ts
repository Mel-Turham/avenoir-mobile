import type { SystemColor } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

import type { SettingsSection } from "../types";

export type SectionMeta = {
  id: SettingsSection;
  label: string;
  icon: Glyph;
  color: SystemColor;
};

export type SectionGroup = {
  label: string;
  sections: SectionMeta[];
};

export const sectionGroups: SectionGroup[] = [
  {
    label: "Compte",
    sections: [
      {
        id: "profile",
        label: "Profil",
        icon: { ios: "person.fill", android: "person" },
        color: "blue",
      },
      {
        id: "security",
        label: "Sécurité",
        icon: { ios: "lock.fill", android: "lock" },
        color: "gray",
      },
    ],
  },
  {
    label: "Espace de travail",
    sections: [
      {
        id: "workspace",
        label: "Espace actif",
        icon: { ios: "building.2.fill", android: "apartment" },
        color: "indigo",
      },
    ],
  },
  {
    label: "Préférences",
    sections: [
      {
        id: "appearance",
        label: "Apparence",
        icon: { ios: "paintpalette.fill", android: "palette" },
        color: "purple",
      },
      {
        id: "calendar",
        label: "Calendrier",
        icon: { ios: "calendar", android: "calendar_month" },
        color: "red",
      },
      {
        id: "region",
        label: "Format régional",
        icon: { ios: "globe", android: "language" },
        color: "blue",
      },
      {
        id: "notifications",
        label: "Notifications",
        icon: { ios: "bell.fill", android: "notifications" },
        color: "orange",
      },
    ],
  },
  {
    label: "Intégrations",
    sections: [
      {
        id: "integrations",
        label: "Intégrations",
        icon: { ios: "link", android: "link" },
        color: "green",
      },
    ],
  },
  ...(__DEV__
    ? [
        {
          label: "Développement",
          sections: [
            {
              id: "snackbar" as const,
              label: "Snackbars",
              icon: {
                ios: "text.bubble.fill",
                android: "chat_bubble",
              } satisfies Glyph,
              color: "teal" as const,
            },
            {
              id: "skeleton" as const,
              label: "Squelettes",
              icon: {
                ios: "rectangle.stack.fill",
                android: "view_agenda",
              } satisfies Glyph,
              color: "indigo" as const,
            },
          ],
        },
      ]
    : []),
];

export const sectionMeta = Object.fromEntries(
  sectionGroups.flatMap((group) =>
    group.sections.map((section) => [section.id, section]),
  ),
) as Record<SettingsSection, SectionMeta>;

export function isSection(value: string): value is SettingsSection {
  return value in sectionMeta;
}
