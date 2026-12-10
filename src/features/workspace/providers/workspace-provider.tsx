import { createContext, type ReactNode, use, useState } from "react";

import { workspaces as initialWorkspaces } from "../helpers/workspaces";
import type { Workspace } from "../types";

type WorkspaceContextValue = {
  workspace: Workspace;
  workspaces: Workspace[];
  selectWorkspace: (id: string) => void;
  updateWorkspace: (id: string, patch: Partial<Workspace>) => void;
  createWorkspace: (
    input: Pick<Workspace, "name" | "color" | "image">,
  ) => Workspace;
  isNameTaken: (name: string, exceptId?: string) => boolean;
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [workspaces, setWorkspaces] = useState(initialWorkspaces);
  const [activeId, setActiveId] = useState(initialWorkspaces[0].id);
  const workspace =
    workspaces.find((item) => item.id === activeId) ?? workspaces[0];

  return (
    <WorkspaceContext
      value={{
        workspace,
        workspaces,
        selectWorkspace: setActiveId,
        createWorkspace: (input) => {
          const created: Workspace = {
            id: `ws-${Date.now().toString(36)}`,
            kind: "team",
            members: 1,
            initials: input.name.charAt(0).toUpperCase(),
            ...input,
          };
          setWorkspaces((current) => [...current, created]);
          setActiveId(created.id);
          return created;
        },
        isNameTaken: (name, exceptId) =>
          workspaces.some(
            (item) =>
              item.id !== exceptId &&
              item.name.toLowerCase() === name.trim().toLowerCase(),
          ),
        updateWorkspace: (id, patch) =>
          setWorkspaces((current) =>
            current.map((item) =>
              item.id === id ? { ...item, ...patch } : item,
            ),
          ),
      }}
    >
      {children}
    </WorkspaceContext>
  );
}

export function useWorkspace() {
  const value = use(WorkspaceContext);
  if (!value) {
    throw new Error("useWorkspace doit être utilisé dans WorkspaceProvider.");
  }
  return value;
}
