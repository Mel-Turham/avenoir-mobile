import type { OnboardingSlide } from "../types";

export const slides: OnboardingSlide[] = [
  {
    key: "calm",
    eyebrow: "01 Le calme",
    title: "Moins de bruit.",
    description:
      "Avenoir fait le tri et protège ta concentration. Il ne reste que l’essentiel du jour.",
    fragment: "today",
  },
  {
    key: "link",
    eyebrow: "02 Le lien",
    title: "Tout se tient.",
    description:
      "Un e-mail devient une tâche, la conversation suit. Tout reste relié.",
    fragment: "link",
  },
  {
    key: "advance",
    eyebrow: "03 L'avance",
    title: "Plus d'avance.",
    description:
      "Ta semaine se prépare d’elle-même. Tu arrives lundi en sachant déjà quoi faire.",
    fragment: "advance",
  },
];
