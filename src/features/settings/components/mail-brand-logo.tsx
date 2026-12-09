import { SymbolView } from "expo-symbols";

import { GmailLogo, OutlookLogo } from "@/shared/components/atoms/brand-logos";
import { useTheme } from "@/shared/hooks/use-theme";

import type { MailBrand } from "../types";

export function MailBrandLogo({
  brand,
  size = 20,
}: {
  brand: MailBrand;
  size?: number;
}) {
  const { colors } = useTheme();
  if (brand === "gmail") return <GmailLogo size={size} />;
  if (brand === "outlook") return <OutlookLogo size={size} />;
  return (
    <SymbolView
      name={{ ios: "envelope.fill", android: "mail" }}
      size={size}
      tintColor={colors.mutedForeground}
    />
  );
}
