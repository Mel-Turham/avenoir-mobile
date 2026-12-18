import { useLocalSearchParams } from "expo-router";

import { MailAttachmentView } from "@/features/mail";

export default function MailAttachmentScreen() {
  const { mail, attachment } = useLocalSearchParams<{
    mail: string;
    attachment: string;
  }>();
  return <MailAttachmentView mailId={mail} attachmentId={attachment} />;
}
