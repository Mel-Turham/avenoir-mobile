import type {
  CalendarProvider,
  MailAccount,
  Profile,
  Session,
  UserSettings,
} from "../types";

export const defaultSettings: UserSettings = {
  accentColor: "blue",
  weekStartsOn: 1,
  weekendDays: [0, 6],
  defaultView: "week",
  dayStartHour: 7,
  defaultEventMinutes: 60,
  timeFormat: "24h",
  showWeekends: true,
  notifyEmail: true,
  notifyPush: false,
  reminderMinutes: 10,
};

export const initialProfile: Profile = {
  name: "Mel Turham",
  username: "mel.turham",
  email: "mel.turham@exemple.com",
  phone: "+33 6 12 34 56 78",
  location: "Paris, France",
  status: "available",
  googleLinked: true,
  hasPassword: true,
};

export const initialSessions: Session[] = [
  {
    id: "avenoir-ios",
    device: "Avenoir (iOS 19)",
    kind: "phone",
    location: "Paris, France",
    lastActive: "Actif maintenant",
    signedIn: "connecté le 3 déc.",
    current: true,
  },
  {
    id: "chrome-macos",
    device: "Chrome (macOS)",
    kind: "laptop",
    location: "Paris, France",
    lastActive: "Actif le 3 déc., 09:12",
    signedIn: "connecté le 2 déc.",
  },
  {
    id: "safari-ipados",
    device: "Safari (iPadOS)",
    kind: "tablet",
    location: "Lyon, France",
    lastActive: "Actif le 1 déc., 21:05",
    signedIn: "connecté le 28 nov.",
  },
];

export const initialProviders: CalendarProvider[] = [
  {
    id: "google",
    name: "Google Agenda",
    description: "Synchronisé il y a 5 min",
    connected: true,
    calendars: [
      {
        id: "primary",
        name: "mel.turham@exemple.com",
        color: "#0A84FF",
        enabled: true,
      },
      {
        id: "birthdays",
        name: "Anniversaires",
        color: "#30D158",
        enabled: false,
      },
      {
        id: "holidays",
        name: "Jours fériés en France",
        color: "#FF453A",
        enabled: true,
      },
    ],
  },
  {
    id: "outlook",
    name: "Outlook Agenda",
    description: "Agendas Microsoft 365 et Outlook.com.",
    connected: false,
    calendars: [],
  },
];

export const initialMailAccounts: MailAccount[] = [
  {
    id: "gmail",
    email: "mel.turham@gmail.com",
    label: "Gmail",
    brand: "gmail",
    realtime: "push",
  },
  {
    id: "outlook",
    email: "mel.turham@outlook.fr",
    label: "Outlook",
    brand: "outlook",
    realtime: "push",
  },
];

export const maxMailAccounts = 3;
