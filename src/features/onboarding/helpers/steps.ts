import type {
  OnboardingStep,
  TeamMember,
  UsageOption,
  WallTile,
} from "../types";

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
    space: "personal",
    title: "Ta semaine, au même endroit.",
    description:
      "Rendez-vous, tâches et créneaux de concentration dans ton espace à toi. Tu sais toujours quoi faire ensuite.",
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
  {
    key: "start",
    title: "Comment vas-tu utiliser Avenoir ?",
    description:
      "Ton espace personnel est toujours inclus. Tu pourras créer ou rejoindre une équipe à tout moment.",
    action: "Continuer",
  },
];

export const usageOptions: UsageOption[] = [
  { key: "personal", title: "Pour moi" },
  { key: "team", title: "Avec une équipe" },
];

export const teamMembers: TeamMember[] = [
  {
    key: "sarah",
    name: "Sarah Kone",
    role: "Direction",
    color: "purple",
    presence: "off",
  },
  {
    key: "mathis",
    name: "Mathis Tran",
    role: "Ventes",
    color: "teal",
    presence: "meeting",
  },
  {
    key: "hugo",
    name: "Hugo Bernard",
    role: "Développement",
    color: "orange",
    presence: "available",
  },
  {
    key: "camille",
    name: "Camille Roy",
    role: "Produit",
    color: "pink",
    presence: "meeting",
  },
  {
    key: "lea",
    name: "Léa Martin",
    role: "Design",
    color: "indigo",
    presence: "available",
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
