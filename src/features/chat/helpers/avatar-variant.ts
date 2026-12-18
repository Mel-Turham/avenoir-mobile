import { createContext, use } from "react";

export const GroupChatContext = createContext(false);

export function usePersonAvatarVariant() {
  return use(GroupChatContext) ? "initials" : "symbol";
}
