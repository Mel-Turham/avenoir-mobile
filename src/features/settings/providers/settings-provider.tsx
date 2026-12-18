import { createContext, type ReactNode, use, useState } from "react";

import { setAppearance } from "@/shared/theme";

import {
  defaultSettings,
  initialMailAccounts,
  initialProfile,
  initialProviders,
  initialSessions,
  maxMailAccounts,
} from "../helpers/mock-data";
import type {
  CalendarProvider,
  MailAccount,
  MailAccountInput,
  Profile,
  Session,
  UserSettings,
} from "../types";

type SettingsContextValue = {
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  profile: Profile;
  updateProfile: (patch: Partial<Profile>) => void;
  sessions: Session[];
  revokeSession: (id: string) => void;
  revokeOtherSessions: () => void;
  providers: CalendarProvider[];
  toggleCalendar: (providerId: string, calendarId: string) => void;
  connectProvider: (providerId: string) => void;
  mailAccounts: MailAccount[];
  addMailAccount: (input: MailAccountInput) => void;
  updateMailAccount: (id: string, patch: Partial<MailAccountInput>) => void;
  removeMailAccount: (id: string) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [profile, setProfile] = useState(initialProfile);
  const [sessions, setSessions] = useState(initialSessions);
  const [providers, setProviders] = useState(initialProviders);
  const [mailAccounts, setMailAccounts] = useState(initialMailAccounts);

  return (
    <SettingsContext
      value={{
        settings,
        updateSettings: (patch) => {
          if (patch.accentColor) {
            setAppearance({ accentColor: patch.accentColor });
          }
          setSettings((current) => ({ ...current, ...patch }));
        },
        profile,
        updateProfile: (patch) =>
          setProfile((current) => ({ ...current, ...patch })),
        sessions,
        revokeSession: (id) =>
          setSessions((current) => current.filter((item) => item.id !== id)),
        revokeOtherSessions: () =>
          setSessions((current) => current.filter((item) => item.current)),
        providers,
        toggleCalendar: (providerId, calendarId) =>
          setProviders((current) =>
            current.map((provider) =>
              provider.id === providerId
                ? {
                    ...provider,
                    calendars: provider.calendars.map((calendar) =>
                      calendar.id === calendarId
                        ? { ...calendar, enabled: !calendar.enabled }
                        : calendar,
                    ),
                  }
                : provider,
            ),
          ),
        connectProvider: (providerId) =>
          setProviders((current) =>
            current.map((provider) =>
              provider.id === providerId
                ? {
                    ...provider,
                    connected: true,
                    description: "Synchronisé à l’instant",
                  }
                : provider,
            ),
          ),
        mailAccounts,
        addMailAccount: (input) =>
          setMailAccounts((current) =>
            current.length >= maxMailAccounts
              ? current
              : [
                  ...current,
                  {
                    ...input,
                    id: `${input.brand}-${Date.now()}`,
                    realtime: input.brand === "other" ? "polling" : "push",
                  },
                ],
          ),
        updateMailAccount: (id, patch) =>
          setMailAccounts((current) =>
            current.map((account) =>
              account.id === id ? { ...account, ...patch } : account,
            ),
          ),
        removeMailAccount: (id) =>
          setMailAccounts((current) =>
            current.filter((account) => account.id !== id),
          ),
      }}
    >
      {children}
    </SettingsContext>
  );
}

export function useSettings() {
  const value = use(SettingsContext);
  if (!value) {
    throw new Error("useSettings doit être utilisé dans SettingsProvider.");
  }
  return value;
}
