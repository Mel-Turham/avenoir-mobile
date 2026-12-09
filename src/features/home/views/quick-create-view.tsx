import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { NewEventView } from "@/features/calendar";
import { NewTaskView } from "@/features/tasks";
import { SegmentedControl } from "@/shared/components/molecules/segmented-control";

type CreateKind = "event" | "task";

export function QuickCreateView() {
  const params = useLocalSearchParams<{ kind?: CreateKind }>();
  const [kind, setKind] = useState<CreateKind>(params.kind ?? "event");
  const switcher = (
    <SegmentedControl
      value={kind}
      onChange={setKind}
      options={[
        { value: "event", label: "Événement" },
        { value: "task", label: "Tâche" },
      ]}
    />
  );

  return kind === "event" ? (
    <NewEventView switcher={switcher} />
  ) : (
    <NewTaskView switcher={switcher} />
  );
}
