import { Share } from "react-native";

import { snackbar } from "@/shared/utils/snackbar";

import type { MailAttachment } from "../types";

export function isImage(attachment: MailAttachment) {
  return attachment.contentType.startsWith("image/") && !!attachment.uri;
}

export function downloadAttachment(attachment: MailAttachment) {
  if (!attachment.uri) {
    snackbar.info({
      title: "Fichier indisponible hors ligne",
      description: attachment.name,
    });
    return;
  }
  Share.share({ url: attachment.uri, title: attachment.name });
}
