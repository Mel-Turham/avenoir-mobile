import type { SystemColor } from "@/shared/theme";

import type {
  Department,
  Invitation,
  MemberStatus,
  Membership,
  TeamMember,
  WorkspaceRole,
} from "../types";

export const CURRENT_MEMBER_ID = "m-1";

export const INVITATION_TTL_DAYS = 7;

export const teamMembers: TeamMember[] = [
  {
    id: "m-1",
    name: "Mel Turham",
    email: "mel@avenoir.app",
    phone: "+33 6 12 34 56 78",
    role: "Product Owner",
    department: "product",
    location: "Paris",
    initials: "MT",
    color: "purple",
    status: "available",
    workHours: [9, 18],
  },
  {
    id: "m-2",
    name: "Sarah Benali",
    email: "sarah@avenoir.app",
    phone: "+33 6 98 76 54 32",
    role: "Designer UI/UX",
    department: "design",
    location: "Lyon",
    initials: "SB",
    color: "pink",
    status: "busy",
    workHours: [9, 17],
  },
  {
    id: "m-3",
    name: "Lucas Martin",
    email: "lucas@avenoir.app",
    phone: "+33 7 45 12 89 63",
    role: "Développeur front-end",
    department: "engineering",
    location: "Bordeaux",
    initials: "LM",
    color: "blue",
    status: "away",
    workHours: [10, 19],
  },
  {
    id: "m-4",
    name: "Aïcha Diallo",
    email: "aicha@avenoir.app",
    phone: "+225 07 08 09 10 11",
    role: "Développeuse back-end",
    department: "engineering",
    location: "Abidjan",
    initials: "AD",
    color: "green",
    status: "available",
    workHours: [8, 17],
  },
  {
    id: "m-5",
    name: "Hugo Leroy",
    email: "hugo@avenoir.app",
    phone: "+33 6 22 33 44 55",
    role: "Responsable marketing",
    department: "marketing",
    location: "Paris",
    initials: "HL",
    color: "yellow",
    status: "busy",
    workHours: [9, 18],
  },
  {
    id: "m-6",
    name: "Inès Moreau",
    email: "ines@avenoir.app",
    phone: "+32 470 12 34 56",
    role: "Data analyst",
    department: "product",
    location: "Bruxelles",
    initials: "IM",
    color: "cyan",
    status: "available",
    workHours: [9, 17],
  },
  {
    id: "m-7",
    name: "Yanis Koné",
    email: "yanis@avenoir.app",
    phone: "+237 6 77 88 99 00",
    role: "Développeur mobile",
    department: "engineering",
    location: "Douala",
    initials: "YK",
    color: "orange",
    status: "busy",
    workHours: [8, 16],
  },
  {
    id: "m-8",
    name: "Clara Petit",
    email: "clara@avenoir.app",
    phone: "+1 514 555 0142",
    role: "Customer success",
    department: "support",
    location: "Montréal",
    initials: "CP",
    color: "gray",
    status: "away",
    workHours: [9, 17],
  },
];

export const departmentLabels: Record<Department, string> = {
  product: "Produit",
  design: "Design",
  engineering: "Tech",
  marketing: "Marketing",
  support: "Support",
};

export const statusLabels: Record<MemberStatus, string> = {
  available: "Disponible",
  busy: "Occupé·e",
  away: "Absent·e",
};

export const statusColors: Record<MemberStatus, SystemColor> = {
  available: "green",
  busy: "orange",
  away: "gray",
};

export const roleLabels: Record<WorkspaceRole, string> = {
  owner: "Propriétaire",
  admin: "Admin",
  member: "Membre",
};

export const roleDescriptions: Record<WorkspaceRole, string> = {
  owner: "Contrôle total de l’espace, y compris sa suppression.",
  admin: "Gère les membres, les invitations et les paramètres.",
  member: "Crée et modifie les tâches, événements et catégories.",
};

export const roleColors: Record<WorkspaceRole, SystemColor> = {
  owner: "purple",
  admin: "blue",
  member: "gray",
};

export const seedMemberships: Record<string, Membership[]> = {
  personal: [{ memberId: CURRENT_MEMBER_ID, role: "owner" }],
  avenoir: teamMembers.map((member, index) => ({
    memberId: member.id,
    role:
      member.id === CURRENT_MEMBER_ID
        ? "owner"
        : index <= 2
          ? "admin"
          : "member",
  })),
  "studio-nova": [
    { memberId: "m-2", role: "owner" },
    { memberId: CURRENT_MEMBER_ID, role: "admin" },
    { memberId: "m-5", role: "member" },
  ],
};

const dayMs = 86_400_000;

function invitation(
  email: string,
  role: Invitation["role"],
  sentDaysAgo: number,
  status: Invitation["status"] = "pending",
  respondedDaysAgo?: number,
): Invitation {
  const invitedAt = new Date(Date.now() - sentDaysAgo * dayMs);
  return {
    id: `inv-${email}`,
    email,
    role,
    status,
    invitedAt,
    expiresAt: new Date(invitedAt.getTime() + INVITATION_TTL_DAYS * dayMs),
    respondedAt:
      respondedDaysAgo === undefined
        ? null
        : new Date(Date.now() - respondedDaysAgo * dayMs),
  };
}

export function invitationStatus(
  invitation: Pick<Invitation, "status" | "expiresAt">,
  now: Date,
): Invitation["status"] {
  return invitation.status === "pending" &&
    invitation.expiresAt.getTime() <= now.getTime()
    ? "expired"
    : invitation.status;
}

export function isOpenInvitation(invitation: Invitation, now: Date) {
  const status = invitationStatus(invitation, now);
  return status === "pending" || status === "expired";
}

export const invitationStatusLabels: Record<Invitation["status"], string> = {
  pending: "En attente",
  expired: "Expirées",
  accepted: "Acceptées",
  declined: "Refusées",
  revoked: "Annulées",
};

export const seedInvitations: Record<string, Invitation[]> = {
  avenoir: [
    invitation("nora.k@avenoir.app", "member", 1),
    invitation("theo.dupont@gmail.com", "admin", 3),
    invitation("julie@studio-nova.fr", "member", 9),
    invitation("camille.roux@avenoir.app", "member", 0),
    invitation("antoine.blanc@gmail.com", "member", 0),
    invitation("sofia.mendes@avenoir.app", "admin", 1),
    invitation("karim.belaid@outlook.fr", "member", 1),
    invitation("emma.girard@avenoir.app", "member", 2),
    invitation("lucie.fontaine@agence-lumen.fr", "member", 2),
    invitation("bastien.morel@gmail.com", "member", 2),
    invitation("chloe.lambert@avenoir.app", "admin", 3),
    invitation("mathis.perrin@avenoir.app", "member", 4),
    invitation("ines.chevalier@gmail.com", "member", 4),
    invitation("adrien.faure@studio-nova.fr", "member", 5),
    invitation("manon.robin@avenoir.app", "member", 5),
    invitation("yasmine.haddad@outlook.fr", "member", 6),
    invitation("paul.garnier@avenoir.app", "admin", 6),
    invitation("oceane.marchand@gmail.com", "member", 8),
    invitation("victor.dumas@avenoir.app", "member", 10),
    invitation("lea.brunet@agence-lumen.fr", "member", 12),
    invitation("romain.gauthier@avenoir.app", "member", 6, "accepted", 5),
    invitation("alice.mercier@gmail.com", "admin", 9, "accepted", 8),
    invitation("hugo.renard@outlook.fr", "member", 4, "declined", 3),
    invitation("nina.lefevre@avenoir.app", "member", 11, "revoked", 10),
    invitation("samuel.colin@gmail.com", "member", 20, "expired", 13),
  ],
  "studio-nova": [
    invitation("maxime@studio-nova.fr", "member", 2),
    invitation("elsa@studio-nova.fr", "member", 5, "accepted", 4),
  ],
};

export const taskAssignees: Record<string, string> = {
  LM: CURRENT_MEMBER_ID,
  SA: "m-2",
  TK: "m-3",
  HP: "m-5",
  IB: "m-6",
};
