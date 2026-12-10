import type { SystemColor } from "@/shared/theme";
import type { Attachment, Conversation, Message } from "../types";
import { splitOutgoing } from "./format";

type Line = {
  by: number;
  body: string;
  ago: number;
  attachments?: Omit<Attachment, "id">[];
};

type Script = {
  kind: Conversation["kind"];
  with: number[];
  name?: string;
  description?: string;
  color?: SystemColor;
  pinned?: boolean;
  typing?: number;
  recording?: number;
  unread?: number;
  lines: Line[];
};

const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;

export function waveformOf(seed: string, bars = 28) {
  let value = 0;
  for (const char of seed) value = (value * 31 + char.charCodeAt(0)) % 9973;
  return Array.from({ length: bars }, (_, index) => {
    value = (value * 1103 + 12345 + index) % 9973;
    return 0.25 + (value % 75) / 100;
  });
}

const scripts: Script[] = [
  {
    kind: "group",
    with: [1, 2, 3, 4, 5, 6, 7],
    name: "Équipe produit",
    color: "indigo",
    description:
      "Coordination du lancement : démo client, onboarding et board des tâches.",
    pinned: true,
    typing: 1,
    unread: 2,
    lines: [
      {
        by: 0,
        body: "Bienvenue dans le groupe produit 👋 On centralise ici tout ce qui concerne le lancement.",
        ago: 6 * day,
      },
      {
        by: 2,
        body: "Top ! Je partage le planning des sprints d’ici ce soir.",
        ago: 6 * day - 20 * minute,
      },
      {
        by: 3,
        body: "Le board des tâches est à jour, 14 cartes restantes avant la bêta.",
        ago: 5 * day + 3 * hour,
      },
      {
        by: 5,
        body: "J’ai fini les interviews utilisateurs, je fais la synthèse demain.",
        ago: 5 * day + 2 * hour,
      },
      {
        by: 0,
        body: "Merci Inès 🙏 Pense à noter les irritants sur l’onboarding.",
        ago: 5 * day + 90 * minute,
      },
      {
        by: 6,
        body: "Côté mobile, la tab bar en verre est prête sur iOS 26.",
        ago: 3 * day + 4 * hour,
      },
      {
        by: 1,
        body: "Trop bien ! Tu peux partager une capture ?",
        ago: 3 * day + 3 * hour,
      },
      {
        by: 6,
        body: "",
        ago: 3 * day + 2 * hour,
        attachments: [
          { kind: "image", name: "Tab bar iOS.png", width: 390, height: 844 },
        ],
      },
      {
        by: 4,
        body: "Pour le lancement, j’ai calé la newsletter au mardi 9 h.",
        ago: 2 * day + 5 * hour,
      },
      {
        by: 0,
        body: "Parfait. On valide la page d’atterrissage vendredi ?",
        ago: 2 * day + 4 * hour,
      },
      {
        by: 4,
        body: "",
        ago: 2 * day + 3 * hour,
        attachments: [{ kind: "audio", name: "Note vocale", duration: 27 }],
      },
      {
        by: 7,
        body: "Les premiers clients de la bêta demandent l’export PDF du calendrier.",
        ago: day + 6 * hour,
      },
      {
        by: 1,
        body: "Bonjour à tous ! La démo client est confirmée pour jeudi 14 h.",
        ago: day + 3 * hour,
      },
      {
        by: 3,
        body: "Parfait, je prépare l’environnement de staging d’ici mercredi.",
        ago: day + 2 * hour,
      },
      {
        by: 1,
        body: "Voici les maquettes mises à jour pour l’auth.",
        ago: 3 * hour,
        attachments: [
          { kind: "image", name: "Connexion.png", width: 390, height: 520 },
          { kind: "image", name: "Inscription.png", width: 390, height: 520 },
        ],
      },
      {
        by: 2,
        body: "Super boulot Sarah 👏 Je m’occupe de l’intégration cet après-midi.",
        ago: 2 * hour + 50 * minute,
      },
      {
        by: 4,
        body: "",
        ago: 2 * hour + 40 * minute,
        attachments: [{ kind: "audio", name: "Note vocale", duration: 42 }],
      },
      {
        by: 0,
        body: "Doc Figma à jour pour la démo 👉 figma.com/file/avenoir-demo",
        ago: 25 * minute,
        attachments: [
          {
            kind: "link",
            name: "figma.com",
            url: "https://figma.com/file/avenoir-demo",
            preview: {
              siteName: "Figma",
              title: "Avenoir – Démo client",
              description:
                "Parcours d’inscription, board des tâches et vue calendrier.",
            },
          },
        ],
      },
      {
        by: 5,
        body: "Le récap des retours utilisateurs est prêt.",
        ago: 12 * minute,
        attachments: [
          {
            kind: "file",
            name: "Retours_utilisateurs_novembre.pdf",
            size: 2_400_000,
          },
        ],
      },
      {
        by: 1,
        body: "Merci Hugo, je regarde ça avant la démo.",
        ago: 6 * minute,
      },
    ],
  },
  {
    kind: "direct",
    with: [1],
    pinned: true,
    recording: 1,
    lines: [
      {
        by: 1,
        body: "Salut Mel ! Tu es dispo pour un point design ?",
        ago: 5 * day,
      },
      {
        by: 0,
        body: "Oui, 15 min après le déjeuner ?",
        ago: 5 * day - 10 * minute,
      },
      { by: 1, body: "Parfait 👍", ago: 5 * day - 12 * minute },
      {
        by: 1,
        body: "Voici la nouvelle palette pour les badges.",
        ago: 3 * day,
        attachments: [
          {
            kind: "image",
            name: "Palette badges.png",
            width: 390,
            height: 300,
          },
        ],
      },
      {
        by: 1,
        body: "Le lien vers le design system à jour 👇",
        ago: 4 * day,
        attachments: [
          {
            kind: "link",
            name: "avenoir.app",
            url: "https://avenoir.app/design-system",
            preview: {
              siteName: "Avenoir",
              title: "Avenoir · Design system",
              description: "Couleurs, typographie et composants.",
            },
          },
        ],
      },
      {
        by: 1,
        body: "",
        ago: 4 * day - 3 * minute,
        attachments: [
          { kind: "file", name: "Guide_composants.pdf", size: 3_400_000 },
        ],
      },
      {
        by: 0,
        body: "Le vert est un peu trop saturé en mode sombre, non ?",
        ago: 3 * day - 30 * minute,
      },
      {
        by: 1,
        body: "Tu as raison, je baisse la luminosité de 10 %.",
        ago: 3 * day - 40 * minute,
      },
      {
        by: 1,
        body: "Voilà la v2 de la palette sombre.",
        ago: 2 * day,
        attachments: [
          {
            kind: "link",
            name: "figma.com",
            url: "https://figma.com/file/palette-dark-v2",
            preview: {
              siteName: "Figma",
              title: "Palette dark mode v2",
              description: "Variables couleurs pour le mode sombre.",
            },
          },
        ],
      },
      {
        by: 0,
        body: "On vérifie le contraste ici avant de valider.",
        ago: 2 * day - hour,
        attachments: [
          {
            kind: "link",
            name: "webaim.org",
            url: "https://webaim.org/resources/contrastchecker/",
            preview: {
              siteName: "WebAIM",
              title: "Contraste WCAG",
              description: "Vérificateur de contraste des couleurs.",
            },
          },
        ],
      },
      {
        by: 1,
        body: "",
        ago: 2 * day - 2 * hour,
        attachments: [
          { kind: "file", name: "Palette_dark_v2.fig", size: 12_800_000 },
          { kind: "image", name: "Contrastes.png", width: 390, height: 260 },
        ],
      },
      {
        by: 1,
        body: "Les nouvelles icônes de la tab bar sont dans Figma 🎉",
        ago: day + 2 * hour,
      },
      {
        by: 0,
        body: "Top, je les intègre demain matin.",
        ago: day + hour + 50 * minute,
      },
      {
        by: 1,
        body: "Tu as un moment pour revoir les couleurs du dark mode ?",
        ago: 5 * hour,
      },
      {
        by: 0,
        body: "Oui, je regarde ça après le point de 15 h.",
        ago: 4 * hour,
      },
      {
        by: 0,
        body: "Il faut encore améliorer le contraste des badges.",
        ago: 3 * hour + 58 * minute,
      },
    ],
  },
  {
    kind: "group",
    with: [1, 2, 5],
    name: "Design & Front",
    color: "pink",
    description: "Synchro entre le design et l’intégration.",
    pinned: true,
    lines: [
      {
        by: 2,
        body: "Le composant de calendrier est en review : github.com/avenoir/client/pull/42",
        ago: 2 * day,
        attachments: [
          {
            kind: "link",
            name: "github.com",
            url: "https://github.com/avenoir/client/pull/42",
            preview: {
              siteName: "GitHub",
              title: "feat(calendar): week view on mobile · Pull Request #42",
              description:
                "Enable the week view on small screens with horizontal scrolling.",
            },
          },
        ],
      },
      {
        by: 0,
        body: "Je joins la spec fonctionnelle et les exports.",
        ago: 2 * day - 30 * minute,
        attachments: [
          {
            kind: "file",
            name: "Spec_fonctionnelle_calendrier_v3.docx",
            size: 184_000,
          },
          {
            kind: "file",
            name: "Exports_maquettes_2026.zip",
            size: 46_000_000,
          },
        ],
      },
      { by: 5, body: "Pensez à vérifier la vue mobile 🙏", ago: 6 * hour },
    ],
  },
  {
    kind: "direct",
    with: [3],
    unread: 2,
    lines: [
      {
        by: 0,
        body: "Comment se passe la migration de l’API ?",
        ago: 26 * hour,
      },
      {
        by: 3,
        body: "Ça avance bien, il me reste les webhooks.",
        ago: 90 * minute,
      },
      { by: 3, body: "On peut en parler aujourd’hui ?", ago: 85 * minute },
    ],
  },
  {
    kind: "direct",
    with: [6],
    unread: 2,
    lines: [
      {
        by: 6,
        body: "Je cherche un binôme pour l’atelier de vendredi.",
        ago: 140 * minute,
      },
      {
        by: 6,
        body: "",
        ago: 130 * minute,
        attachments: [{ kind: "audio", name: "Note vocale", duration: 74 }],
      },
    ],
  },
  {
    kind: "direct",
    with: [2],
    lines: [
      {
        by: 2,
        body: "J’ai besoin d’un peu plus de temps pour la PR.",
        ago: day + 6 * hour,
      },
      {
        by: 0,
        body: "Pas de souci, prends le temps qu’il faut.",
        ago: day + 5 * hour,
      },
      {
        by: 0,
        body: "",
        ago: day + 4 * hour,
        attachments: [
          { kind: "image", name: "Board 1.png", width: 800, height: 600 },
          { kind: "image", name: "Board 2.png", width: 800, height: 600 },
          { kind: "image", name: "Board 3.png", width: 800, height: 600 },
        ],
      },
    ],
  },
  {
    kind: "direct",
    with: [4],
    lines: [
      { by: 4, body: "Excellente démo hier 🔥", ago: 4 * day },
      {
        by: 4,
        body: "",
        ago: 4 * day - 5 * minute,
        attachments: [{ kind: "audio", name: "Note vocale", duration: 18 }],
      },
      { by: 0, body: "Merci Hugo, belle équipe !", ago: 4 * day - 30 * minute },
      {
        by: 4,
        body: "",
        ago: 3 * day,
        attachments: [
          { kind: "file", name: "Compte_rendu_demo.docx", size: 420_000 },
        ],
      },
    ],
  },
];

scripts.push(
  {
    kind: "group",
    with: [4, 5, 7],
    name: "Marketing & Growth",
    color: "orange",
    description: "Campagnes, contenus et acquisition.",
    unread: 3,
    lines: [
      {
        by: 4,
        body: "Le brief de la campagne de rentrée est prêt.",
        ago: 3 * day,
      },
      {
        by: 4,
        body: "",
        ago: 3 * day - 5 * minute,
        attachments: [
          { kind: "file", name: "Brief_campagne_rentree.pdf", size: 1_200_000 },
        ],
      },
      { by: 0, body: "Merci Hugo, je relis ce soir.", ago: 3 * day - hour },
      {
        by: 7,
        body: "J’ai trois témoignages clients à intégrer.",
        ago: 30 * hour,
      },
      {
        by: 5,
        body: "Le taux d’ouverture de la dernière newsletter : 48 % 🎉",
        ago: 3 * hour,
      },
      { by: 4, body: "Record battu !", ago: 2 * hour + 50 * minute },
      {
        by: 7,
        body: "On en parle au point de demain ?",
        ago: 2 * hour + 40 * minute,
      },
    ],
  },
  {
    kind: "group",
    with: [2, 3],
    name: "Ops & Infra",
    color: "teal",
    description: "Déploiements, monitoring et incidents.",
    lines: [
      { by: 3, body: "Déploiement de la v2.3 en production ✅", ago: 4 * day },
      {
        by: 2,
        body: "Les temps de réponse sont stables, rien à signaler.",
        ago: 4 * day - hour,
      },
      {
        by: 3,
        body: "Le tableau de bord de monitoring : grafana.com/avenoir/prod",
        ago: 2 * day,
        attachments: [
          {
            kind: "link",
            name: "grafana.com",
            url: "https://grafana.com/avenoir/prod",
            preview: {
              siteName: "Grafana",
              title: "Avenoir · Production",
              description: "Latence, erreurs et charge des serveurs.",
            },
          },
        ],
      },
      {
        by: 0,
        body: "Merci ! On prévoit la migration de base la semaine prochaine.",
        ago: 26 * hour,
      },
    ],
  },
  {
    kind: "group",
    with: [5, 6, 7],
    name: "Support client",
    color: "green",
    description: "Retours, tickets et questions des clients.",
    unread: 1,
    typing: 7,
    lines: [
      {
        by: 7,
        body: "Trois tickets ouverts sur la synchro Google Agenda.",
        ago: 2 * day,
      },
      {
        by: 6,
        body: "Je regarde, c’est sûrement le jeton expiré.",
        ago: 2 * day - 20 * minute,
      },
      {
        by: 6,
        body: "Corrigé, le jeton se renouvelle maintenant tout seul.",
        ago: day,
      },
      {
        by: 5,
        body: "Nouvelle demande : un mode hors ligne sur mobile.",
        ago: 4 * hour,
      },
    ],
  },
  {
    kind: "direct",
    with: [5],
    lines: [
      {
        by: 5,
        body: "La synthèse des interviews est dans le drive.",
        ago: 2 * day,
      },
      {
        by: 5,
        body: "",
        ago: 2 * day - 2 * minute,
        attachments: [
          { kind: "file", name: "Synthese_interviews.pptx", size: 8_700_000 },
        ],
      },
      { by: 0, body: "Génial, merci Inès !", ago: 2 * day - 30 * minute },
      {
        by: 5,
        body: "",
        ago: 2 * day - 40 * minute,
        attachments: [
          {
            kind: "link",
            name: "notion.so",
            url: "https://notion.so/avenoir/interviews",
            preview: {
              siteName: "Notion",
              title: "Interviews utilisateurs · Synthèse",
              description: "Verbatims, irritants et pistes d’amélioration.",
            },
          },
        ],
      },
    ],
  },
  {
    kind: "direct",
    with: [7],
    lines: [
      {
        by: 7,
        body: "Tu peux valider la réponse au client Lumen ?",
        ago: 6 * day,
      },
      { by: 0, body: "C’est validé, tu peux envoyer.", ago: 6 * day - hour },
      {
        by: 7,
        body: "",
        ago: 6 * day - 2 * hour,
        attachments: [{ kind: "audio", name: "Note vocale", duration: 35 }],
      },
    ],
  },
);

export function seedChat(
  workspaceId: string,
  memberIds: string[],
  meId: string,
  now: Date,
) {
  const others = memberIds.filter((id) => id !== meId);
  const pick = (index: number) => (index === 0 ? meId : others[index - 1]);
  const conversations: Conversation[] = [];
  const messages: Message[] = [];

  scripts.forEach((script, scriptIndex) => {
    const participants = script.with.map(pick).filter(Boolean);
    if (participants.length !== script.with.length) return;
    const id = `conv-${workspaceId}-${scriptIndex}`;
    const members = [meId, ...participants];
    const oldest = Math.max(...script.lines.map((line) => line.ago));

    conversations.push({
      id,
      workspaceId,
      kind: script.kind,
      name: script.name,
      description: script.description,
      color: script.color ?? "blue",
      memberIds: members,
      pinned: script.pinned ?? false,
      createdById: meId,
      createdAt: new Date(now.getTime() - oldest - day),
      typingIds: script.typing === undefined ? [] : [pick(script.typing)],
      recordingIds:
        script.recording === undefined ? [] : [pick(script.recording)],
    });

    const unreadFrom = script.lines.length - (script.unread ?? 0);
    script.lines.forEach((line, index) => {
      const authorId = pick(line.by);
      const last = index === script.lines.length - 1;
      const prepared = (line.attachments ?? []).map((attachment, position) => ({
        ...attachment,
        id: `${id}-m${index}-a${position}`,
        uri:
          attachment.kind === "image" && !attachment.uri
            ? `https://picsum.photos/seed/${id}-${index}-${position}/${attachment.width ?? 800}/${attachment.height ?? 600}`
            : attachment.uri,
        preview:
          attachment.kind === "link" && attachment.preview
            ? {
                ...attachment.preview,
                image:
                  attachment.preview.image ??
                  `https://picsum.photos/seed/${encodeURIComponent(attachment.name)}-${index}/1200/630`,
              }
            : attachment.preview,
        waveform:
          attachment.kind === "audio"
            ? waveformOf(`${id}-${index}`)
            : undefined,
      }));
      const readBy = members.filter((member, position) =>
        member === authorId
          ? true
          : member === meId
            ? index < unreadFrom
            : !last || (script.kind === "group" && position % 2 === 0),
      );
      splitOutgoing(line.body, prepared).forEach((part, piece) => {
        messages.push({
          id: piece === 0 ? `${id}-m${index}` : `${id}-m${index}-p${piece}`,
          conversationId: id,
          authorId,
          body: part.body,
          sentAt: new Date(now.getTime() - line.ago + piece),
          attachments: part.attachments,
          readBy,
        });
      });
    });
  });

  return { conversations, messages };
}

export const onlineMemberIds = new Set(["m-2", "m-3", "m-4"]);

const seen = [
  "Vu il y a 5 min",
  "Vu il y a 20 min",
  "Vu il y a 1 h",
  "Vu hier",
];

export function presenceLabel(memberId: string) {
  if (onlineMemberIds.has(memberId)) return "En ligne";
  const index = Number(memberId.replace(/\D/g, "")) % seen.length;
  return seen[index];
}
