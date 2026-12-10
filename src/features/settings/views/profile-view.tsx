import { IdentityPicture } from "@/shared/components/molecules/identity-picture";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { useTheme } from "@/shared/hooks/use-theme";
import { InlineField } from "../components/inline-field";
import {
  SettingsGroup,
  SettingsRow,
  SettingsScreen,
} from "../components/settings-parts";
import { statusLabels } from "../helpers/format";
import { sectionMeta } from "../helpers/sections";
import { useSettings } from "../providers/settings-provider";
import type { UserStatus } from "../types";
import { initialsOf } from "./settings-view";

const statusColors = {
  available: "green",
  busy: "red",
  away: "orange",
} as const;

export function ProfileView() {
  const { colors } = useTheme();
  const { profile, updateProfile } = useSettings();
  const meta = sectionMeta.profile;

  return (
    <SettingsScreen title={meta.label} description={meta.description}>
      <IdentityPicture
        initials={initialsOf(profile.name)}
        color={colors.system.green}
        image={profile.image}
        shape="circle"
        actionLabel="Changer"
        caption="JPEG, PNG ou WebP, 5 Mo maximum."
        onChange={(image) => updateProfile({ image })}
      />
      <SettingsGroup
        label="Identité"
        footer="3 à 30 caractères : lettres, chiffres, points ou underscores."
      >
        <InlineField
          title="Nom complet"
          value={profile.name}
          onChange={(name) => updateProfile({ name })}
        />
        <InlineField
          title="Nom d’utilisateur"
          value={profile.username}
          placeholder="ex. lea.martin"
          keyboardType="email-address"
          onChange={(username) => updateProfile({ username })}
        />
        <InlineField
          title="Email"
          value={profile.email}
          subtitle="Utilisé pour la connexion, les invitations et les rappels."
          keyboardType="email-address"
          stacked
          onChange={(email) => updateProfile({ email })}
        />
      </SettingsGroup>
      <SettingsGroup label="Coordonnées">
        <InlineField
          title="Téléphone"
          value={profile.phone}
          placeholder="+33 6 12 34 56 78"
          keyboardType="phone-pad"
          onChange={(phone) => updateProfile({ phone })}
        />
        <InlineField
          title="Localisation"
          value={profile.location}
          placeholder="Paris, France"
          onChange={(location) => updateProfile({ location })}
        />
      </SettingsGroup>
      <SettingsGroup label="Disponibilité">
        <SettingsRow
          title="Statut"
          subtitle="Indique votre disponibilité à l’équipe."
        >
          <SelectMenu
            accessibilityLabel="Statut"
            value={profile.status}
            options={(Object.keys(statusLabels) as UserStatus[]).map(
              (status) => ({
                value: status,
                label: statusLabels[status],
                icon: { ios: "circle.fill", android: "circle" },
                iconSize: 8,
                color: colors.system[statusColors[status]],
              }),
            )}
            onChange={(status) => updateProfile({ status })}
          />
        </SettingsRow>
      </SettingsGroup>
    </SettingsScreen>
  );
}
