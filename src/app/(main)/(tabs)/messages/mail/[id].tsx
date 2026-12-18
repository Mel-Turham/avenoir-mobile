import { useLocalSearchParams } from "expo-router";

import { MailReaderView } from "@/features/mail";

export default function MailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <MailReaderView id={id} />;
}
