import type { Person } from "../types";

export type AccountTarget = "profile" | "categories" | "team" | "settings";

export type AccountMenuProps = {
  person: Person;
  email: string;
  onNavigate: (target: AccountTarget) => void;
  onSignOut: () => void;
};
