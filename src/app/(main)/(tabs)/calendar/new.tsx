import { useLocalSearchParams } from "expo-router";

import { NewEventView } from "@/features/calendar";

export default function NewEventScreen() {
  const { id, start } = useLocalSearchParams<{ id?: string; start?: string }>();
  return (
    <NewEventView
      eventId={id}
      initialStart={start ? new Date(start) : undefined}
    />
  );
}
