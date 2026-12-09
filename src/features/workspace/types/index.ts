import type { SystemColor } from "@/shared/theme";

export type WorkspaceKind = "personal" | "team";

export type Workspace = {
  id: string;
  name: string;
  kind: WorkspaceKind;
  initials: string;
  color: SystemColor;
  members?: number;
  image?: string;
};
