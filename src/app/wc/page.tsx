import type { Metadata } from "next";
import { AppLinkLanding } from "@/components/site/AppLinkLanding";

export const metadata: Metadata = {
  title: "Open in Zunia",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

/** WalletConnect's universal link for Zunia: https://zunialab.com/wc?uri=wc:… */
export default function WalletConnectLinkPage() {
  return <AppLinkLanding walletConnect />;
}
