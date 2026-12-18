import type { Member } from "../types";

export const currentMemberId = "m-1";

export const members: Member[] = [
  {
    id: "m-1",
    name: "Mel Turham",
    role: "Product Owner",
    initials: "MT",
    color: "green",
  },
  {
    id: "m-2",
    name: "Aïcha Diallo",
    role: "Responsable sécurité",
    initials: "AD",
    color: "orange",
  },
  {
    id: "m-3",
    name: "Yanis Koné",
    role: "Développeur back-end",
    initials: "YK",
    color: "indigo",
  },
  {
    id: "m-4",
    name: "Inès Moreau",
    role: "Designer UI/UX",
    initials: "IM",
    color: "red",
  },
  {
    id: "m-5",
    name: "Hugo Leroy",
    role: "Développeur front-end",
    initials: "HL",
    color: "purple",
  },
  {
    id: "m-6",
    name: "Sarah Amrani",
    role: "Account manager",
    initials: "SA",
    color: "pink",
  },
];

export function memberOf(id: string) {
  return members.find((member) => member.id === id);
}
