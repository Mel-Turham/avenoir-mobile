import type { SystemColor } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

import type { SettingsSection } from "../types";

export type SectionMeta = {
  id: SettingsSection;
  label: string;
  description: string;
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
        description: "Votre identité, visible par les membres de votre équipe.",
        icon: { ios: "person.fill", android: "person" },
        color: "blue",
      },
      {
        id: "security",
        label: "Sécurité",
        description: "Connexion, mot de passe et suppression du compte.",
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
        description: "Nom, couleur et image de l’espace de travail actif.",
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
        description: "Thème et couleur de l’application.",
        icon: { ios: "paintpalette.fill", android: "palette" },
        color: "purple",
      },
      {
        id: "calendar",
        label: "Calendrier",
        description: "Comment votre planning s’affiche et se remplit.",
        icon: { ios: "calendar", android: "calendar_month" },
        color: "red",
      },
      {
        id: "region",
        label: "Format régional",
        description: "Semaine, week-end et format de l’heure.",
        icon: { ios: "globe", android: "language" },
        color: "blue",
      },
      {
        id: "notifications",
        label: "Notifications",
        description: "Soyez prévenu avant vos événements.",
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
        description: "Connectez vos agendas et vos boîtes mail.",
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
              description:
                "Essaie chaque état, son rendu et son retour haptique.",
              icon: {
                ios: "text.bubble.fill",
                android: "chat_bubble",
              } satisfies Glyph,
              color: "teal" as const,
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
