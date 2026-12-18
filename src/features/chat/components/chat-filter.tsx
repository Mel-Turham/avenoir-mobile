import { FilterChips } from "@/shared/components/molecules/filter-chips";

import type { ChatFilter } from "../types";

const labels: Record<ChatFilter, string> = {
  all: "Toutes",
  direct: "Directs",
  group: "Groupes",
};

export function ChatFilterChips({
  value,
  onChange,
}: {
  value: ChatFilter;
  onChange: (value: ChatFilter) => void;
}) {
  return (
    <FilterChips
      value={value}
      onChange={onChange}
      options={(Object.keys(labels) as ChatFilter[]).map((key) => ({
        value: key,
        label: labels[key],
      }))}
    />
  );
}
