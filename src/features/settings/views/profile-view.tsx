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
    <SettingsScreen title={meta.label}>
      <IdentityPicture
        initials={initialsOf(profile.name)}
        color={colors.system.green}
        image={profile.image}
        shape="circle"
        actionLabel="Changer"
        onChange={(image) => updateProfile({ image })}
      />
      <SettingsGroup
        label="Identité"
        footer="Nom d’utilisateur : 3 à 30 caractères, lettres, chiffres, points ou underscores."
      >
        <InlineField
          title="Nom complet"
          value={profile.name}
          onChange={(name) => updateProfile({ name })}
        />
        <InlineField
          title="Nom d’utilisateur"
          value={profile.username}
          placeholder="Choisir un identifiant"
          keyboardType="email-address"
          onChange={(username) => updateProfile({ username })}
        />
      </SettingsGroup>
      <SettingsGroup
        label="Coordonnées"
        footer="L’e-mail sert à la connexion, aux invitations et aux rappels."
      >
        <InlineField
          title="E-mail"
          value={profile.email}
          keyboardType="email-address"
          onChange={(email) => updateProfile({ email })}
        />
        <InlineField
          title="Téléphone"
          value={profile.phone}
          placeholder="Ajouter un numéro"
          keyboardType="phone-pad"
          onChange={(phone) => updateProfile({ phone })}
        />
        <InlineField
          title="Localisation"
          value={profile.location}
          placeholder="Ajouter une ville"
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
