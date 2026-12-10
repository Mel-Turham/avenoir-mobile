import type { SystemColor } from "@/shared/theme";

export type TaskPriority = "low" | "medium" | "high";

export type ActivityEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  status: string;
  color: SystemColor;
  categoryName: string;
  location?: string;
  description?: string;
  attendees: string[];
};

export type ActivityTask = {
  id: string;
  title: string;
  done: boolean;
  priority: TaskPriority;
  dueDate?: Date;
  color: SystemColor;
  categoryName: string;
  description?: string;
};

export type Achievement =
  | {
      kind: "event";
      key: string;
      id: string;
      title: string;
      date: Date;
      end: Date;
      allDay: boolean;
      minutes: number;
      color: SystemColor;
      categoryName: string;
      location?: string;
      description?: string;
      attendees: string[];
    }
  | {
      kind: "task";
      key: string;
      id: string;
      title: string;
      date?: Date;
      priority: TaskPriority;
      color: SystemColor;
      categoryName: string;
      description?: string;
    };

export type ActivityStats = {
  weekDays: Date[];
  dailyMinutes: number[];
  spentMinutes: number;
  heldEvents: number;
  doneTasks: number;
  totalTasks: number;
  completion: number;
  overdue: number;
  dueThisWeek: number;
  doneThisWeek: number;
  byPriority: { priority: TaskPriority; done: number; total: number }[];
  achievements: Achievement[];
};

export type MemberStatus = "available" | "busy" | "away";

export type Department =
  | "product"
  | "design"
  | "engineering"
  | "marketing"
  | "support";

export type WorkspaceRole = "owner" | "admin" | "member";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: Department | null;
  location: string;
  initials: string;
  color: SystemColor;
  status: MemberStatus;
  workHours: [number, number];
};

export type Membership = {
  memberId: string;
  role: WorkspaceRole;
};

export type InvitationStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "revoked"
  | "expired";

export type Invitation = {
  id: string;
  email: string;
  role: Exclude<WorkspaceRole, "owner">;
  message?: string;
  status: InvitationStatus;
  invitedAt: Date;
  expiresAt: Date;
  respondedAt: Date | null;
};

export type MemberEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  color: SystemColor;
};

export type MemberTask = {
  id: string;
  title: string;
  dueDate?: Date;
  color: SystemColor;
};

export type MemberStats = {
  activity: string;
  weekMinutes: number;
  load: number;
  weekEvents: number;
  openTasks: number;
  totalTasks: number;
  nextEvent: MemberEvent | null;
  upcoming: MemberEvent[];
  open: MemberTask[];
};

export type TeamEntry = {
  member: TeamMember;
  role: WorkspaceRole;
  stats: MemberStats;
};
