import type { OnboardingStep, TeamMember, WallTile } from "../types";

export const steps: OnboardingStep[] = [
  {
    key: "intro",
    eyebrow: "Calendrier, tâches et planning d’équipe",
    title: "Moins de bruit.",
    titleMuted: "Plus d’avance.",
    description:
      "Fini de jongler entre ton agenda, tes listes, tes e-mails et les messages de l’équipe. Avenoir rassemble tout au même endroit, pour que plus rien ne t’échappe.",
    action: "Commencer",
  },
  {
    key: "personal",
    space: "personal",
    title: "Ta semaine, au même endroit.",
    description:
      "Rendez-vous, tâches et créneaux de concentration dans ton espace à toi. Tu sais toujours quoi faire ensuite.",
    action: "Continuer",
  },
  {
    key: "progress",
    title: "Vois tes progrès.",
    description:
      "Chaque tâche accomplie compte. Suis ton évolution sur la semaine, le mois et l’année, et garde le rythme.",
    action: "Continuer",
  },
  {
    key: "team",
    space: "team",
    title: "Ton équipe, sur le même planning.",
    description:
      "Vois qui est disponible, répartissez les tâches et échangez en direct. Chaque espace d’équipe garde ses propres données.",
    action: "Continuer",
  },
  {
    key: "connect",
    title: "Garde tes outils.",
    description:
      "Google Calendar, Outlook et jusqu’à cinq boîtes mail rejoignent ta semaine. Tes e-mails restent chez ton fournisseur.",
    action: "Continuer",
  },
];

export const teamMembers: TeamMember[] = [
  {
    key: "mathis",
    name: "Uriel Melvine",
    role: "Ventes",
    color: "teal",
    presence: "meeting",
    activity: "Démo client jusqu’à 11:30",
    doneTasks: 5,
    totalTasks: 9,
  },
  {
    key: "hugo",
    name: "Talia",
    role: "Développement",
    color: "orange",
    presence: "available",
    activity: "Revue de code · sprint 14",
    doneTasks: 6,
    totalTasks: 10,
  },
  {
    key: "camille",
    name: "Manuella",
    role: "Produit",
    color: "pink",
    presence: "meeting",
    activity: "Atelier roadmap jusqu’à 15:00",
    doneTasks: 3,
    totalTasks: 8,
  },
  {
    key: "lea",
    name: "Enzo",
    role: "Design",
    color: "indigo",
    presence: "available",
    activity: "Maquettes de l’onboarding",
    doneTasks: 5,
    totalTasks: 7,
  },
  {
    key: "sarah",
    name: "Sara Kathryn",
    role: "Direction",
    color: "purple",
    presence: "available",
    activity: "Préparation du comité de lundi",
    doneTasks: 9,
    totalTasks: 10,
  },
];

export const wallRows: WallTile[][] = [
  [
    {
      key: "productivity",
      title: "Productivité",
      meta: "Priorités claires, journées maîtrisées",
      icon: { ios: "bolt.fill", android: "bolt" },
      color: "orange",
    },
    {
      key: "planning",
      title: "Planification",
      meta: "Une semaine lisible en un coup d’œil",
      icon: { ios: "calendar", android: "event" },
      color: "primary",
    },
    {
      key: "focus",
      title: "Concentration",
      meta: "Plages de travail profond protégées",
      icon: { ios: "moon.fill", android: "dark_mode" },
      color: "indigo",
    },
    {
      key: "reminders",
      title: "Rappels",
      meta: "Échéances tenues, sans effort",
      icon: { ios: "bell.fill", android: "notifications" },
      color: "teal",
    },
  ],
  [
    {
      key: "collaboration",
      title: "Collaboration",
      meta: "Une équipe alignée sur les mêmes objectifs",
      icon: { ios: "person.2.fill", android: "group" },
      color: "primary",
    },
    {
      key: "discussions",
      title: "Discussions",
      meta: "Échanges reliés à chaque tâche",
      icon: { ios: "bubble.left.and.bubble.right.fill", android: "forum" },
      color: "pink",
    },
    {
      key: "mail",
      title: "E-mails",
      meta: "Boîtes réunies, réponses plus rapides",
      icon: { ios: "envelope.fill", android: "mail" },
      color: "teal",
    },
    {
      key: "sharing",
      title: "Partage",
      meta: "Accès maîtrisés, invitations en un lien",
      icon: { ios: "person.badge.plus", android: "person_add" },
      color: "green",
    },
  ],
  [
    {
      key: "progress",
      title: "Progression",
      meta: "Indicateurs de performance hebdomadaires",
      icon: { ios: "chart.bar.fill", android: "bar_chart" },
      color: "green",
    },
    {
      key: "organisation",
      title: "Organisation",
      meta: "Tableaux et catégories sur mesure",
      icon: { ios: "square.grid.2x2.fill", android: "grid_view" },
      color: "indigo",
    },
    {
      key: "calendars",
      title: "Agendas",
      meta: "Google et Outlook synchronisés",
      icon: { ios: "calendar.badge.clock", android: "event_available" },
      color: "primary",
    },
    {
      key: "team",
      title: "Équipe",
      meta: "Disponibilités et charge en temps réel",
      icon: { ios: "person.3.fill", android: "groups" },
      color: "orange",
    },
  ],
];
