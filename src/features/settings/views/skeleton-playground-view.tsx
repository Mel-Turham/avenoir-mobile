import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { Avatar } from "@/shared/components/atoms/avatar";
import {
  Skeleton,
  SkeletonCircle,
  SkeletonText,
} from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, type SystemColor, spacing } from "@/shared/theme";

import {
  SettingsGroup,
  SettingsRow,
  SettingsScreen,
  SettingsSwitch,
} from "../components/settings-parts";
import { sectionMeta } from "../helpers/sections";

const people: {
  key: string;
  name: string;
  meta: string;
  color: SystemColor;
}[] = [
  {
    key: "sara",
    name: "Sara Kathryn",
    meta: "Direction · Disponible",
    color: "purple",
  },
  {
    key: "uriel",
    name: "Uriel Melvine",
    meta: "Ventes · En réunion",
    color: "teal",
  },
  {
    key: "talia",
    name: "Talia",
    meta: "Développement · Disponible",
    color: "orange",
  },
];

const stats = [
  { key: "done", value: "25", label: "Tâches" },
  { key: "events", value: "12", label: "Événements" },
  { key: "focus", value: "8 h", label: "Focus" },
];

function listRows(loaded: boolean) {
  return people.map((person) => (
    <View key={person.key} style={styles.row}>
      {loaded ? (
        <Avatar
          initials={person.name.charAt(0)}
          color={person.color}
          size={40}
        />
      ) : (
        <SkeletonCircle size={40} />
      )}
      <View style={styles.rowText}>
        {loaded ? (
          <>
            <ThemedText variant="body">{person.name}</ThemedText>
            <ThemedText variant="footnote" tone="muted">
              {person.meta}
            </ThemedText>
          </>
        ) : (
          <>
            <Skeleton width="55%" height={14} />
            <Skeleton width="80%" height={11} />
          </>
        )}
      </View>
    </View>
  ));
}

function CardDemo({ loaded }: { loaded: boolean }) {
  const { colors } = useTheme();

  return (
    <View style={styles.card}>
      {loaded ? (
        <View style={[styles.media, { backgroundColor: colors.muted }]} />
      ) : (
        <Skeleton height={140} radius={radius.lg} />
      )}
      {loaded ? (
        <View style={styles.cardText}>
          <ThemedText variant="headline">Lancement de la version 2</ThemedText>
          <ThemedText variant="subheadline" tone="muted">
            Revue des maquettes, plan de communication et répartition des tâches
            de la semaine.
          </ThemedText>
        </View>
      ) : (
        <View style={styles.cardText}>
          <Skeleton width="70%" height={16} />
          <SkeletonText lines={2} />
        </View>
      )}
    </View>
  );
}

function StatsDemo({ loaded }: { loaded: boolean }) {
  return (
    <View style={styles.stats}>
      {stats.map((stat) => (
        <View key={stat.key} style={styles.stat}>
          {loaded ? (
            <>
              <ThemedText variant="title2" style={styles.statValue}>
                {stat.value}
              </ThemedText>
              <ThemedText variant="caption1" tone="muted">
                {stat.label}
              </ThemedText>
            </>
          ) : (
            <>
              <Skeleton width={44} height={24} />
              <Skeleton width={60} height={10} />
            </>
          )}
        </View>
      ))}
    </View>
  );
}

function ProfileDemo({ loaded }: { loaded: boolean }) {
  return (
    <View style={styles.profile}>
      {loaded ? (
        <Avatar initials="S" color="purple" size={72} />
      ) : (
        <SkeletonCircle size={72} />
      )}
      {loaded ? (
        <View style={styles.profileText}>
          <ThemedText variant="title3">Sara Kathryn</ThemedText>
          <ThemedText variant="subheadline" tone="muted">
            sara.kathryn@avenoir.app
          </ThemedText>
        </View>
      ) : (
        <View style={styles.profileText}>
          <Skeleton width={150} height={18} />
          <Skeleton width={190} height={12} />
        </View>
      )}
    </View>
  );
}

export function SkeletonPlaygroundView() {
  const meta = sectionMeta.skeleton;
  const [loaded, setLoaded] = useState(false);
  const [auto, setAuto] = useState(false);

  useEffect(() => {
    if (!auto) return;
    setLoaded(false);
    const timer = setTimeout(() => setLoaded(true), 2000);
    return () => clearTimeout(timer);
  }, [auto]);

  return (
    <SettingsScreen title={meta.label}>
      <SettingsGroup footer="Active « Simuler un chargement » pour voir la transition après 2 secondes.">
        <SettingsRow title="Contenu chargé">
          <SettingsSwitch
            value={loaded}
            onChange={(value) => {
              setAuto(false);
              setLoaded(value);
            }}
          />
        </SettingsRow>
        <SettingsRow title="Simuler un chargement">
          <SettingsSwitch value={auto} onChange={setAuto} />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup label="Liste">{listRows(loaded)}</SettingsGroup>
      <SettingsGroup label="Carte">
        <CardDemo loaded={loaded} />
      </SettingsGroup>
      <SettingsGroup label="Statistiques">
        <StatsDemo loaded={loaded} />
      </SettingsGroup>
      <SettingsGroup label="Profil">
        <ProfileDemo loaded={loaded} />
      </SettingsGroup>
      <SettingsGroup label="Paragraphe">
        <View style={styles.paragraph}>
          {loaded ? (
            <ThemedText variant="subheadline">
              Avenoir rassemble ton agenda, tes tâches, tes e-mails et les
              échanges de ton équipe au même endroit, pour que plus rien ne
              t’échappe.
            </ThemedText>
          ) : (
            <SkeletonText lines={4} />
          )}
        </View>
      </SettingsGroup>
    </SettingsScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    minHeight: 60,
  },
  rowText: {
    flex: 1,
    gap: spacing[1.5],
  },
  card: {
    gap: spacing[3],
    padding: spacing[3],
  },
  media: {
    height: 140,
    borderRadius: radius.lg,
    borderCurve: "continuous",
  },
  cardText: {
    gap: spacing[2],
  },
  stats: {
    flexDirection: "row",
    padding: spacing[4],
  },
  stat: {
    flex: 1,
    alignItems: "center",
    gap: spacing[1.5],
  },
  statValue: {
    fontVariant: ["tabular-nums"],
  },
  profile: {
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[5],
  },
  profileText: {
    alignItems: "center",
    gap: spacing[2],
  },
  paragraph: {
    padding: spacing[3],
  },
});
