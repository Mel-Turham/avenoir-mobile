import type { OnboardingGoal, OnboardingStep, WallTile } from "../types";

export const steps: OnboardingStep[] = [
  {
    key: "intro",
    eyebrow: "Calendrier, tâches et planning d’équipe",
    title: "Moins de bruit.",
    titleMuted: "Plus d’avance.",
    description:
      "L’application gratuite qui réunit tes événements, tes tâches et ton équipe, synchronisée avec Google Calendar et Outlook.",
    action: "Commencer",
  },
  {
    key: "personal",
    title: "Planifie ta journée en un coup d’œil.",
    description:
      "Rendez-vous, tâches et créneaux de concentration sur une même vue. Tu sais toujours quoi faire ensuite.",
    action: "Continuer",
  },
  {
    key: "team",
    title: "Partage tes projets avec tes proches.",
    description:
      "Crée un projet, invite ta famille, tes amis ou ton équipe, et répartissez les tâches. Chacun voit qui fait quoi.",
    action: "Continuer",
  },
  {
    key: "goals",
    title: "Qu’est-ce que tu veux organiser ?",
    description:
      "On prépare Avenoir selon tes choix. Tu pourras les changer plus tard.",
    action: "Terminer",
  },
];

export const goals: OnboardingGoal[] = [
  {
    key: "tasks",
    label: "Organiser mes tâches",
    icon: { ios: "checklist", android: "checklist" },
  },
  {
    key: "focus",
    label: "Protéger ma concentration",
    icon: { ios: "moon.fill", android: "dark_mode" },
  },
  {
    key: "team",
    label: "Coordonner mon équipe",
    icon: { ios: "person.2.fill", android: "group" },
  },
  {
    key: "inbox",
    label: "Réunir e-mails et agenda",
    icon: { ios: "tray.full.fill", android: "inbox" },
  },
  {
    key: "other",
    label: "Autre chose",
    icon: { ios: "ellipsis", android: "more_horiz" },
  },
];

export const wallRows: WallTile[][] = [
  [
    {
      key: "review",
      title: "Point avec Sarah",
      meta: "Aujourd’hui · 10:00",
      icon: { ios: "calendar", android: "event" },
      color: "primary",
    },
    {
      key: "focus",
      title: "Concentration",
      meta: "14:00 – 16:00",
      icon: { ios: "moon.fill", android: "dark_mode" },
      color: "indigo",
    },
    {
      key: "budget",
      title: "Payer le loyer",
      meta: "Avant vendredi",
      icon: { ios: "checklist", android: "checklist" },
      color: "orange",
    },
    {
      key: "call",
      title: "Appeler maman",
      meta: "Ce soir · 19:30",
      icon: { ios: "phone.fill", android: "call" },
      color: "green",
    },
  ],
  [
    {
      key: "launch",
      title: "Voyage à Lisbonne",
      meta: "8 sur 12 tâches",
      icon: { ios: "airplane", android: "flight" },
      color: "primary",
    },
    {
      key: "mail",
      title: "Camille Roy",
      meta: "On se voit samedi ?",
      icon: { ios: "envelope.fill", android: "mail" },
      color: "pink",
    },
    {
      key: "done",
      title: "Réserver les billets",
      meta: "Fait par Hugo",
      icon: { ios: "checkmark.circle.fill", android: "check_circle" },
      color: "green",
    },
    {
      key: "standup",
      title: "Courses de la semaine",
      meta: "6 articles · Partagée",
      icon: { ios: "cart.fill", android: "shopping_cart" },
      color: "teal",
    },
  ],
  [
    {
      key: "website",
      title: "Rénover la cuisine",
      meta: "48 % · 3 personnes",
      icon: { ios: "house.fill", android: "home" },
      color: "indigo",
    },
    {
      key: "sport",
      title: "Séance de sport",
      meta: "Jeudi · 19:00",
      icon: { ios: "figure.run", android: "directions_run" },
      color: "orange",
    },
    {
      key: "payments",
      title: "Dossier mutuelle",
      meta: "À envoyer · Mardi",
      icon: { ios: "doc.text.fill", android: "description" },
      color: "primary",
    },
    {
      key: "notes",
      title: "Idées cadeaux",
      meta: "Partagées avec 4 personnes",
      icon: { ios: "gift.fill", android: "redeem" },
      color: "teal",
    },
  ],
];
