import type { Workspace } from "../types";

export const workspaces: Workspace[] = [
  {
    id: "personal",
    name: "Personnel",
    kind: "personal",
    initials: "P",
    color: "purple",
  },
  {
    id: "avenoir",
    name: "Équipe Avenoir",
    kind: "team",
    initials: "A",
    color: "blue",
    members: 8,
  },
  {
    id: "studio-nova",
    name: "Studio Nova",
    kind: "team",
    initials: "S",
    color: "pink",
    members: 3,
  },
];
