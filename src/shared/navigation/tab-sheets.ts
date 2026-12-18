export const tabSheets = {
  home: ["create", "category", "workspaces", "new-workspace", "achievements"],
  calendar: ["[id]", "new", "task/[id]", "task/edit"],
  tasks: ["[id]", "new", "new-board"],
  messages: ["new", "edit/[id]", "add/[id]", "mail/compose", "mail/attachment"],
  settings: ["mail-account"],
} satisfies Record<string, string[]>;

export type TabName = keyof typeof tabSheets;

export function tabRoute(segments: string[]) {
  const index = segments.findIndex((segment) => segment in tabSheets);
  if (index === -1) return null;
  const tab = segments[index] as TabName;
  const route = segments.slice(index + 1).join("/");
  return {
    tab,
    route,
    sheet: (tabSheets[tab] as string[]).includes(route),
  };
}
