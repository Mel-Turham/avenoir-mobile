import { FilterChips } from "@/shared/components/molecules/filter-chips";

export type StatusFilter = "all" | "available" | "busy" | "away";

const labels: Record<StatusFilter, string> = {
  all: "Tous",
  available: "Disponibles",
  busy: "Occupés",
  away: "Absents",
};

export function StatusChips({
  value,
  counts,
  onChange,
}: {
  value: StatusFilter;
  counts: Record<StatusFilter, number>;
  onChange: (value: StatusFilter) => void;
}) {
  return (
    <FilterChips
      scrollable
      solid
      value={value}
      onChange={onChange}
      options={(Object.keys(labels) as StatusFilter[]).map((key) => ({
        value: key,
        label: labels[key],
        count: counts[key],
      }))}
    />
  );
}
