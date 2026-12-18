import type { Mail, MailAddress, MailAttachment } from "../types";
import { previewOf } from "./format";

const me = {
  gmail: { name: "Mel Turham", email: "mel.turham@gmail.com" },
  outlook: { name: "Mel Turham", email: "mel.turham@outlook.fr" },
};

const contacts = {
  sarah: { name: "Sarah Amrani", email: "sarah.amrani@avenoir.app" },
  hugo: { name: "Hugo Petit", email: "hugo.petit@avenoir.app" },
  camille: { name: "Camille Durand", email: "camille@studio-durand.fr" },
  ines: { name: "Inès Benali", email: "ines.benali@avenoir.app" },
  theo: { name: "Théo Klein", email: "theo.klein@avenoir.app" },
  compta: { name: "Cabinet Lemaire", email: "contact@cabinet-lemaire.fr" },
  bank: { name: "Ma Banque", email: "no-reply@mabanque.fr" },
  travel: { name: "Voyages Horizon", email: "reservations@horizon-voyages.fr" },
  design: { name: "Design Weekly", email: "hello@designweekly.io" },
  coworking: { name: "La Fabrique", email: "accueil@lafabrique-cowork.fr" },
  doctor: {
    name: "Cabinet médical Voltaire",
    email: "rdv@cabinet-voltaire.fr",
  },
  promo: { name: "Offres Express", email: "promo@offres-express.biz" },
} satisfies Record<string, MailAddress>;

function at(daysAgo: number, hour: number, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date;
}

function file(
  id: string,
  name: string,
  contentType: string,
  size: number,
): MailAttachment {
  return {
    id,
    name,
    contentType,
    size,
    uri: contentType.startsWith("image/")
      ? `https://picsum.photos/seed/${id}/1200/900`
      : contentType === "application/pdf"
        ? "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
        : undefined,
  };
}

type Seed = Omit<Mail, "preview" | "cc" | "attachments" | "flagged"> &
  Partial<Pick<Mail, "cc" | "attachments" | "flagged">>;

function mail(seed: Seed): Mail {
  return {
    cc: [],
    attachments: [],
    flagged: false,
    ...seed,
    preview: previewOf(seed.body),
  };
}

const extraSenders: MailAddress[] = [
  { name: "Lucas Martin", email: "lucas.martin@avenoir.app" },
  { name: "Nadia Haddad", email: "nadia@agence-lumen.fr" },
  { name: "Julien Moreau", email: "julien.moreau@freelance.dev" },
  { name: "Emma Lefèvre", email: "emma.lefevre@studio-nord.fr" },
  { name: "Service client", email: "support@boutique-atelier.fr" },
  { name: "Équipe RH", email: "rh@avenoir.app" },
  { name: "Mairie de Lyon", email: "contact@mairie-exemple.fr" },
  { name: "Club de running", email: "bureau@run-club-lyon.fr" },
  { name: "Assurance Habitat", email: "service@assurance-habitat.fr" },
  { name: "Librairie du Parc", email: "commandes@librairie-du-parc.fr" },
  { name: "Antoine Girard", email: "antoine.girard@client-retail.com" },
  { name: "Léo Fontaine", email: "leo.fontaine@avenoir.app" },
  contacts.sarah,
  contacts.hugo,
  contacts.ines,
  contacts.theo,
  contacts.camille,
];

const topics: {
  subject: string;
  body: string;
  files?: [string, string, number][];
}[] = [
  {
    subject: "Compte rendu de la réunion",
    body: "Bonjour,\n\nVoici le compte rendu de notre réunion avec les décisions prises et les prochaines étapes. N’hésitez pas à compléter si j’ai oublié quelque chose.\n\nBonne journée",
    files: [
      [
        "compte-rendu.docx",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        186_000,
      ],
    ],
  },
  {
    subject: "Budget prévisionnel du trimestre",
    body: "Bonjour,\n\nJe vous partage le budget prévisionnel mis à jour. Les lignes en jaune sont à valider avant vendredi.\n\nMerci",
    files: [
      [
        "budget-t3.xlsx",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        92_000,
      ],
    ],
  },
  {
    subject: "Présentation pour le comité",
    body: "Hello,\n\nVoici la présentation pour le comité de mardi. J’ai ajouté les chiffres d’usage et deux slides sur la roadmap.\n\nÀ toi de jouer pour les retours !",
    files: [
      [
        "comite-produit.pptx",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        6_400_000,
      ],
    ],
  },
  {
    subject: "Captures de l’application",
    body: "Salut,\n\nComme promis, les captures d’écran pour la fiche du store. Dis-moi si tu veux d’autres formats.\n\nÀ plus",
    files: [
      ["capture-accueil.png", "image/png", 1_120_000],
      ["capture-taches.png", "image/png", 980_000],
    ],
  },
  {
    subject: "Fichiers sources du logo",
    body: "Bonjour,\n\nVous trouverez ci-joint l’archive avec les fichiers sources du logo et la charte graphique.\n\nCordialement",
    files: [
      ["logo-sources.zip", "application/zip", 14_200_000],
      ["charte.fig", "application/octet-stream", 8_300_000],
    ],
  },
  {
    subject: "Votre facture est disponible",
    body: "Bonjour,\n\nVotre facture du mois est disponible. Le prélèvement sera effectué dans les prochains jours.\n\nMerci de votre confiance.",
    files: [["facture.pdf", "application/pdf", 128_000]],
  },
  {
    subject: "Disponibilités pour un appel ?",
    body: "Bonjour Mel,\n\nAuriez-vous un créneau cette semaine pour un appel de 30 minutes ? Je suis disponible mardi après-midi ou jeudi matin.\n\nBien à vous",
  },
  {
    subject: "Petite question sur le planning",
    body: "Hello,\n\nEst-ce qu’on garde la date de livraison du 15 ou on décale d’une semaine pour intégrer les retours des tests ?\n\nMerci !",
  },
  {
    subject: "Invitation : atelier design system",
    body: "Bonjour à tous,\n\nJe vous propose un atelier de deux heures pour faire le point sur notre design system : composants, tokens et documentation.\n\nInscrivez-vous en répondant à ce message.",
  },
  {
    subject: "Votre commande a été expédiée",
    body: "Bonjour,\n\nBonne nouvelle : votre commande a été expédiée. Vous pouvez suivre sa livraison depuis votre espace client.\n\nÀ bientôt",
  },
  {
    subject: "Retours des tests utilisateurs",
    body: "Salut l’équipe,\n\nSynthèse des tests de cette semaine : l’onboarding est bien compris, la création de tâche reste un peu longue, et la vue calendrier plaît beaucoup.\n\nLe détail est dans le document joint.",
    files: [["synthese-tests.pdf", "application/pdf", 2_050_000]],
  },
  {
    subject: "Rappel : entretien annuel",
    body: "Bonjour,\n\nPetit rappel pour votre entretien annuel prévu la semaine prochaine. Pensez à remplir le formulaire de préparation.\n\nL’équipe RH",
    files: [
      [
        "preparation-entretien.docx",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        64_000,
      ],
    ],
  },
  {
    subject: "Sortie du dimanche",
    body: "Salut à tous,\n\nRendez-vous dimanche 9 h au parc pour la sortie longue. Parcours de 15 km, allure tranquille.\n\nÀ dimanche !",
  },
  {
    subject: "Mise à jour de votre contrat",
    body: "Bonjour,\n\nVotre contrat évolue au prochain renouvellement. Retrouvez le détail des garanties dans le document joint.\n\nVotre conseiller",
    files: [["conditions-generales.pdf", "application/pdf", 540_000]],
  },
  {
    subject: "Votre réservation est prête",
    body: "Bonjour,\n\nLe livre que vous avez réservé est disponible en magasin pendant 10 jours.\n\nÀ bientôt à la librairie",
  },
  {
    subject: "Lien vers la démo",
    body: "Hello,\n\nVoici le lien vers l’enregistrement de la démo d’hier : avenoir.app/demo. Il reste accessible pendant 30 jours.\n\nBonne journée",
  },
];

function noise(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

function generated(count: number): Mail[] {
  const folders: Mail["folder"][] = [
    "inbox",
    "inbox",
    "inbox",
    "inbox",
    "inbox",
    "inbox",
    "archive",
    "archive",
    "sent",
    "deleted",
    "junk",
  ];
  return Array.from({ length: count }, (_, index) => {
    const accountId = noise(index + 0.3) > 0.45 ? "gmail" : "outlook";
    const owner = me[accountId as keyof typeof me];
    const topic = topics[Math.floor(noise(index + 0.7) * topics.length)];
    const other =
      extraSenders[Math.floor(noise(index + 1.1) * extraSenders.length)];
    const folder = folders[Math.floor(noise(index + 1.9) * folders.length)];
    const outgoing = folder === "sent";
    const daysAgo = Math.floor(index * 1.15 + noise(index + 2.3) * 2);
    return mail({
      id: `gen-${index}`,
      accountId,
      folder,
      subject: outgoing ? `RE : ${topic.subject}` : topic.subject,
      body: topic.body,
      from: outgoing ? owner : other,
      to: outgoing ? [other] : [owner],
      date: at(
        daysAgo,
        8 + Math.floor(noise(index + 3.1) * 11),
        Math.floor(noise(index + 4.7) * 60),
      ),
      isRead: outgoing || daysAgo > 2 || noise(index + 5.3) > 0.55,
      flagged: noise(index + 6.1) > 0.9,
      attachments: (topic.files ?? []).map(
        ([name, contentType, size], position) =>
          file(`gen-${index}-${position}`, name, contentType, size),
      ),
    });
  });
}

export function seedMails(): Mail[] {
  return [
    ...generated(80),
    mail({
      id: "g-10",
      accountId: "gmail",
      folder: "inbox",
      subject: "Photos du séminaire",
      body: "Coucou l’équipe,\n\nVoici une sélection des photos du séminaire ! Merci à tous pour ces deux jours, c’était top.\n\nLes autres arrivent dans la semaine.\n\nInès",
      from: contacts.ines,
      to: [me.gmail, contacts.sarah, contacts.hugo, contacts.theo],
      date: at(0, 11, 5),
      isRead: false,
      attachments: [
        file("img-1", "seminaire-01.jpg", "image/jpeg", 2_300_000),
        file("img-2", "seminaire-02.jpg", "image/jpeg", 2_100_000),
        file("img-3", "seminaire-03.jpg", "image/jpeg", 1_900_000),
        file("img-4", "seminaire-04.jpg", "image/jpeg", 2_600_000),
        file("img-5", "seminaire-05.jpg", "image/jpeg", 2_200_000),
      ],
    }),
    mail({
      id: "o-7",
      accountId: "outlook",
      folder: "inbox",
      subject: "Visuels de la campagne",
      body: "Bonjour Mel,\n\nVoici les deux visuels retenus pour la campagne, ainsi que le brief mis à jour.\n\nDites-moi ce que vous en pensez.\n\nCamille",
      from: contacts.camille,
      to: [me.outlook],
      date: at(1, 10, 30),
      isRead: false,
      attachments: [
        file("img-6", "visuel-a.png", "image/png", 1_400_000),
        file("img-7", "visuel-b.png", "image/png", 1_250_000),
        file("a-9", "brief-campagne.pdf", "application/pdf", 640_000),
      ],
    }),
    mail({
      id: "g-11",
      accountId: "gmail",
      folder: "inbox",
      subject: "La vue depuis le nouveau bureau",
      body: "Regarde ça ! On emménage la semaine prochaine, j’ai hâte que tu voies l’espace.\n\nHugo",
      from: contacts.hugo,
      to: [me.gmail],
      date: at(3, 17, 12),
      isRead: true,
      attachments: [file("img-8", "vue-bureau.jpg", "image/jpeg", 3_100_000)],
    }),
    mail({
      id: "g-1",
      accountId: "gmail",
      folder: "inbox",
      subject: "Maquettes v3 de l’onboarding",
      body: "Salut Mel,\n\nJe t’envoie la v3 des maquettes de l’onboarding avec les retours de lundi intégrés. J’ai simplifié l’étape des espaces et revu les illustrations.\n\nTu peux jeter un œil avant le point de jeudi ? Dis-moi si quelque chose te bloque.\n\nMerci !\nSarah",
      from: contacts.sarah,
      to: [me.gmail],
      cc: [contacts.hugo],
      date: at(0, 9, 42),
      isRead: false,
      flagged: true,
      attachments: [
        file("a-1", "onboarding-v3.pdf", "application/pdf", 2_480_000),
        file("a-2", "illustrations.png", "image/png", 864_000),
      ],
    }),
    mail({
      id: "o-1",
      accountId: "outlook",
      folder: "inbox",
      subject: "Proposition commerciale – refonte du site",
      body: "Bonjour Mel,\n\nSuite à notre échange de la semaine dernière, voici notre proposition pour la refonte du site vitrine. Vous trouverez le détail des lots et le planning prévisionnel en pièce jointe.\n\nJe reste disponible pour en discuter lors d’un appel cette semaine.\n\nBien cordialement,\nCamille Durand\nStudio Durand",
      from: contacts.camille,
      to: [me.outlook],
      date: at(0, 8, 15),
      isRead: false,
      attachments: [
        file("a-3", "proposition-refonte.pdf", "application/pdf", 1_320_000),
      ],
    }),
    mail({
      id: "g-2",
      accountId: "gmail",
      folder: "inbox",
      subject: "Revue de code : synchro Outlook",
      body: "Hello,\n\nJ’ai poussé la PR pour la synchronisation bidirectionnelle avec Outlook. Il reste un cas limite sur les événements récurrents que je traiterai demain.\n\nSi tu as 10 minutes pour la relire, ce serait top.\n\nHugo",
      from: contacts.hugo,
      to: [me.gmail],
      date: at(0, 7, 58),
      isRead: true,
    }),
    mail({
      id: "o-2",
      accountId: "outlook",
      folder: "inbox",
      subject: "Votre relevé de compte est disponible",
      body: "Bonjour,\n\nVotre relevé de compte du mois est disponible dans votre espace client.\n\nPour des raisons de sécurité, nous ne vous demanderons jamais vos identifiants par e-mail.\n\nVotre conseiller",
      from: contacts.bank,
      to: [me.outlook],
      date: at(1, 18, 30),
      isRead: false,
    }),
    mail({
      id: "g-3",
      accountId: "gmail",
      folder: "inbox",
      subject: "Point produit de jeudi",
      body: "Bonjour à tous,\n\nPour le point produit de jeudi, je propose qu’on passe en revue :\n\n• l’avancement de la refonte de l’accueil\n• les retours des premiers testeurs\n• les priorités du prochain sprint\n\nN’hésitez pas à compléter.\n\nInès",
      from: contacts.ines,
      to: [me.gmail, contacts.sarah, contacts.hugo],
      date: at(1, 14, 5),
      isRead: true,
    }),
    mail({
      id: "o-3",
      accountId: "outlook",
      folder: "inbox",
      subject: "Confirmation de votre réservation",
      body: "Bonjour Mel,\n\nNous avons le plaisir de vous confirmer votre réservation pour Lisbonne, du 12 au 15 du mois prochain.\n\nVotre carte d’embarquement sera disponible 24 h avant le départ.\n\nBon voyage !\nL’équipe Voyages Horizon",
      from: contacts.travel,
      to: [me.outlook],
      date: at(2, 11, 20),
      isRead: true,
      flagged: true,
      attachments: [
        file("a-4", "reservation-lisbonne.pdf", "application/pdf", 412_000),
      ],
    }),
    mail({
      id: "g-4",
      accountId: "gmail",
      folder: "inbox",
      subject: "Pièces pour la clôture trimestrielle",
      body: "Bonjour,\n\nAfin de préparer la clôture du trimestre, pourriez-vous nous transmettre les factures fournisseurs manquantes ainsi que les relevés bancaires ?\n\nMerci par avance.\n\nCabinet Lemaire",
      from: contacts.compta,
      to: [me.gmail],
      date: at(3, 10, 0),
      isRead: false,
    }),
    mail({
      id: "g-5",
      accountId: "gmail",
      folder: "inbox",
      subject: "Les 5 tendances UI de la semaine",
      body: "Cette semaine : le retour des interfaces tactiles, les illustrations au trait, les micro-interactions et les palettes plus douces.\n\nBonne lecture !",
      from: contacts.design,
      to: [me.gmail],
      date: at(4, 7, 30),
      isRead: true,
    }),
    mail({
      id: "o-4",
      accountId: "outlook",
      folder: "inbox",
      subject: "Rappel : rendez-vous mardi à 9 h",
      body: "Bonjour,\n\nNous vous rappelons votre rendez-vous mardi à 9 h au cabinet.\n\nEn cas d’empêchement, merci de nous prévenir au moins 24 h à l’avance.\n\nLe secrétariat",
      from: contacts.doctor,
      to: [me.outlook],
      date: at(5, 16, 45),
      isRead: true,
    }),
    mail({
      id: "g-6",
      accountId: "gmail",
      folder: "inbox",
      subject: "Votre badge d’accès est prêt",
      body: "Bonjour Mel,\n\nVotre badge d’accès au coworking est prêt. Vous pouvez le récupérer à l’accueil dès demain matin.\n\nÀ bientôt,\nLa Fabrique",
      from: contacts.coworking,
      to: [me.gmail],
      date: at(9, 12, 10),
      isRead: true,
    }),
    mail({
      id: "g-7",
      accountId: "gmail",
      folder: "sent",
      subject: "RE : Point produit de jeudi",
      body: "Merci Inès, j’ajouterais un point sur la nouvelle page d’activité.\n\nMel",
      from: me.gmail,
      to: [contacts.ines],
      date: at(1, 15, 2),
      isRead: true,
    }),
    mail({
      id: "o-5",
      accountId: "outlook",
      folder: "sent",
      subject: "Devis validé",
      body: "Bonjour Camille,\n\nC’est validé de notre côté pour le premier lot. On peut caler un lancement la semaine prochaine.\n\nBien à vous,\nMel",
      from: me.outlook,
      to: [contacts.camille],
      date: at(6, 17, 40),
      isRead: true,
    }),
    mail({
      id: "g-8",
      accountId: "gmail",
      folder: "drafts",
      subject: "Retours sur la démo",
      body: "Salut Théo,\n\nQuelques retours après la démo d’hier :",
      from: me.gmail,
      to: [contacts.theo],
      date: at(0, 8, 50),
      isRead: true,
    }),
    mail({
      id: "g-9",
      accountId: "gmail",
      folder: "archive",
      subject: "Bienvenue dans l’équipe !",
      body: "Bienvenue Mel ! Ravie de t’avoir parmi nous.\n\nSarah",
      from: contacts.sarah,
      to: [me.gmail],
      date: at(40, 9, 0),
      isRead: true,
    }),
    mail({
      id: "o-6",
      accountId: "outlook",
      folder: "junk",
      subject: "Vous avez gagné un séjour de rêve !!!",
      body: "Cliquez vite pour réclamer votre cadeau, offre limitée.",
      from: contacts.promo,
      to: [me.outlook],
      date: at(2, 3, 12),
      isRead: false,
    }),
  ];
}

export const accountAddresses: Record<string, MailAddress> = me;
