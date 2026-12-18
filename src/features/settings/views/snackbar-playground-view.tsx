import { snackbar } from "@/shared/utils/snackbar";

import {
  SettingsGroup,
  SettingsRow,
  SettingsScreen,
} from "../components/settings-parts";
import { sectionMeta } from "../helpers/sections";

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

type Demo = {
  key: string;
  title: string;
  subtitle: string;
  run: () => void;
};

const states: Demo[] = [
  {
    key: "success",
    title: "Succès",
    subtitle: "Vert · haptique Success",
    run: () =>
      snackbar.success({
        title: "Événement enregistré",
        description: "Ajouté à ton agenda de jeudi.",
      }),
  },
  {
    key: "info",
    title: "Info",
    subtitle: "Bleu · haptique Light",
    run: () => snackbar.info({ title: "Synchronisation en cours" }),
  },
  {
    key: "warning",
    title: "Avertissement",
    subtitle: "Ambre · haptique Warning",
    run: () =>
      snackbar.warning({
        title: "Connexion instable",
        description: "Tes changements seront envoyés plus tard.",
      }),
  },
  {
    key: "error",
    title: "Erreur",
    subtitle: "Rouge · haptique Error",
    run: () => snackbar.error({ title: "Impossible d’envoyer le message" }),
  },
];

const neutral: Demo[] = [
  {
    key: "action",
    title: "Action",
    subtitle: "Avec bouton Annuler · haptique Light",
    run: () =>
      snackbar.action({
        title: "Message supprimé",
        icon: { ios: "trash.fill", android: "delete" },
        button: {
          title: "Annuler",
          icon: { ios: "arrow.uturn.backward", android: "undo" },
          onPress: () => snackbar.success({ title: "Message restauré" }),
        },
      }),
  },
  {
    key: "show",
    title: "Neutre",
    subtitle: "Icône libre · haptique Light",
    run: () =>
      snackbar.show({
        title: "Lien copié",
        icon: { ios: "link", android: "link" },
      }),
  },
  {
    key: "loading",
    title: "Chargement",
    subtitle: "Reste affiché jusqu’au résultat · sans haptique",
    run: () => {
      const id = snackbar.loading({ title: "Envoi en cours…" });
      setTimeout(() => snackbar.dismiss(id), 2500);
    },
  },
];

const flows: Demo[] = [
  {
    key: "stack",
    title: "Plusieurs notifications",
    subtitle: "Elles s’empilent, touche la pile pour la déplier",
    run: () => {
      snackbar.success({ title: "Événement enregistré" });
      setTimeout(
        () =>
          snackbar.info({
            title: "Hugo a rejoint l’espace",
            description: "Studio Nova",
          }),
        450,
      );
      setTimeout(() => snackbar.warning({ title: "Connexion instable" }), 900);
      setTimeout(
        () =>
          snackbar.action({
            title: "Message supprimé",
            icon: { ios: "trash.fill", android: "delete" },
            button: {
              title: "Annuler",
              icon: { ios: "arrow.uturn.backward", android: "undo" },
              onPress: () => snackbar.success({ title: "Message restauré" }),
            },
          }),
        1350,
      );
    },
  },
  {
    key: "promise-success",
    title: "Promesse réussie",
    subtitle: "Chargement puis succès",
    run: () => {
      snackbar
        .promise(wait(1800), {
          loading: { title: "Import des événements…" },
          success: { title: "24 événements importés" },
          error: { title: "L’import a échoué" },
        })
        .catch(() => undefined);
    },
  },
  {
    key: "promise-error",
    title: "Promesse en échec",
    subtitle: "Chargement puis erreur",
    run: () => {
      snackbar
        .promise(
          wait(1800).then(() => {
            throw new Error("offline");
          }),
          {
            loading: { title: "Connexion à Outlook…" },
            success: { title: "Outlook connecté" },
            error: { title: "Outlook est injoignable" },
          },
        )
        .catch(() => undefined);
    },
  },
  {
    key: "long",
    title: "Texte long",
    subtitle: "Vérifie la troncature",
    run: () =>
      snackbar.info({
        title: "Ton invitation à l’espace Studio Nova a bien été envoyée",
        description:
          "Camille, Hugo et Sarah recevront un e-mail pour rejoindre l’équipe.",
      }),
  },
];

function DemoGroup({ label, demos }: { label: string; demos: Demo[] }) {
  return (
    <SettingsGroup label={label}>
      {demos.map((demo) => (
        <SettingsRow
          key={demo.key}
          title={demo.title}
          subtitle={demo.subtitle}
          chevron={false}
          onPress={demo.run}
        />
      ))}
    </SettingsGroup>
  );
}

export function SnackbarPlaygroundView() {
  const meta = sectionMeta.snackbar;

  return (
    <SettingsScreen title={meta.label} description={meta.description}>
      <DemoGroup label="Statuts" demos={states} />
      <DemoGroup label="Neutres" demos={neutral} />
      <DemoGroup label="Enchaînements" demos={flows} />
      <SettingsGroup footer="Les retours haptiques ne vibrent que sur un iPhone physique.">
        <SettingsRow
          title="Masquer la snackbar"
          chevron={false}
          onPress={() => snackbar.clear()}
        />
      </SettingsGroup>
    </SettingsScreen>
  );
}
