import { createContext, type ReactNode, use, useState } from "react";

import { workspaces as initialWorkspaces } from "../helpers/workspaces";
import type { Workspace } from "../types";

type WorkspaceContextValue = {
  workspace: Workspace;
  workspaces: Workspace[];
  selectWorkspace: (id: string) => void;
  updateWorkspace: (id: string, patch: Partial<Workspace>) => void;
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
