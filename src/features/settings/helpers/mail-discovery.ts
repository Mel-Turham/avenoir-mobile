import type { MailBrand, MailSecurity, MailServer } from "../types";

export type OAuthDiscovery = {
  method: "oauth";
  brand: Exclude<MailBrand, "other">;
  providerName: string;
};

export type PasswordDiscovery = {
  method: "password";
  providerName: string | null;
  verified: boolean;
  appPasswordUrl: string | null;
  username: string;
  imap: MailServer;
  smtp: MailServer;
};

export type MailDiscovery = OAuthDiscovery | PasswordDiscovery;

export type PortOption = { port: number; security: MailSecurity };

export const imapPorts: Record<string, PortOption> = {
  "993": { port: 993, security: "tls" },
  "143": { port: 143, security: "starttls" },
};

export const smtpPorts: Record<string, PortOption> = {
  "465": { port: 465, security: "tls" },
  "587": { port: 587, security: "starttls" },
};

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function portLabel({ port, security }: PortOption) {
  return `${port} · ${security === "tls" ? "SSL/TLS" : "STARTTLS"}`;
}

export function emptyServer(port: number, security: MailSecurity): MailServer {
  return { host: "", port, security };
}

const known: {
  domains: RegExp;
  discovery: (email: string) => MailDiscovery;
}[] = [
  {
    domains: /^(gmail|googlemail)\.com$/,
    discovery: () => ({
      method: "oauth",
      brand: "gmail",
      providerName: "Google",
    }),
  },
  {
    domains: /^(outlook|hotmail|live|msn)\.[a-z.]+$/,
    discovery: () => ({
      method: "oauth",
      brand: "outlook",
      providerName: "Microsoft",
    }),
  },
  {
    domains: /^(icloud|me|mac)\.com$/,
    discovery: (email) => ({
      method: "password",
      providerName: "iCloud Mail",
      verified: true,
      appPasswordUrl: "https://account.apple.com",
      username: email,
      imap: { host: "imap.mail.me.com", port: 993, security: "tls" },
      smtp: { host: "smtp.mail.me.com", port: 587, security: "starttls" },
    }),
  },
  {
    domains: /^(yahoo|ymail)\.[a-z.]+$/,
    discovery: (email) => ({
      method: "password",
      providerName: "Yahoo Mail",
      verified: true,
      appPasswordUrl: "https://login.yahoo.com/account/security",
      username: email,
      imap: { host: "imap.mail.yahoo.com", port: 993, security: "tls" },
      smtp: { host: "smtp.mail.yahoo.com", port: 465, security: "tls" },
    }),
  },
];

export function discoverMail(email: string): Promise<MailDiscovery> {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  const match = known.find((entry) => entry.domains.test(domain));
  const result: MailDiscovery = match
    ? match.discovery(email)
    : {
        method: "password",
        providerName: null,
        verified: false,
        appPasswordUrl: null,
        username: email,
        imap: { host: `imap.${domain}`, port: 993, security: "tls" },
        smtp: { host: `smtp.${domain}`, port: 465, security: "tls" },
      };
  return new Promise((resolve) => setTimeout(() => resolve(result), 700));
}
