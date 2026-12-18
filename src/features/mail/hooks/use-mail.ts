import { useSettings } from "@/features/settings";

import { useMails } from "../store/mail-store";

export function useMail() {
  const { settings, mailAccounts } = useSettings();
  const mails = useMails();
  const connected = new Set(mailAccounts.map((account) => account.id));

  return {
    accounts: mailAccounts,
    mails: mails.filter((mail) => connected.has(mail.accountId)),
    timeFormat: settings.timeFormat,
  };
}

export function useInboxUnread() {
  const { mails } = useMail();
  return mails.filter((mail) => mail.folder === "inbox" && !mail.isRead).length;
}
