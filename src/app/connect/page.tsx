import type { Metadata } from "next";
import { AppLinkLanding } from "@/components/site/AppLinkLanding";

export const metadata: Metadata = {
  title: "Open in Zunia",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

/** The Zunia SDK's pairing link: https://zunialab.com/connect */
export default function ConnectLinkPage() {
  return <AppLinkLanding walletConnect={false} />;
}
