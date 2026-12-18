import { FilterChips } from "@/shared/components/molecules/filter-chips";

import { invitationStatusLabels } from "../helpers/members";
import type { InvitationStatus } from "../types";

export type InvitationFilter = InvitationStatus | "all";

const order: InvitationFilter[] = [
  "pending",
  "expired",
  "accepted",
  "declined",
  "revoked",
  "all",
];

const labels: Record<InvitationFilter, string> = {
  ...invitationStatusLabels,
  all: "Toutes",
};

export function InvitationFilterChips({
  value,
  counts,
  onChange,
}: {
  value: InvitationFilter;
  counts: Record<InvitationFilter, number>;
  onChange: (value: InvitationFilter) => void;
}) {
  return (
    <FilterChips
      scrollable
      solid
      value={value}
      onChange={onChange}
      options={order.map((key) => ({
        value: key,
        label: labels[key],
        count: counts[key],
      }))}
    />
  );
}
