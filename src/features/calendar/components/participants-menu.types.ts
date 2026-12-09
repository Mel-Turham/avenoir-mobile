import type { Member } from "../types";

export type ParticipantsMenuProps = {
  members: Member[];
  value: string[];
  onChange: (ids: string[]) => void;
};

export function toggleId(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}
