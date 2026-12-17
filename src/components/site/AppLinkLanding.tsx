import { Button } from "@zunialab/ui";
import { IconAppStore, IconPlayStore } from "@/components/site/Icons";
import { OpenWalletConnectLink } from "@/components/site/OpenWalletConnectLink";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { LINKS } from "@/content/site";

/**
 * What `/wc` and `/connect` show when the Zunia app did not take the link:
 * the app is not installed, the link was opened on a computer, or the phone
 * has not verified the app link yet. Apple and Android read the claim in
 * `/.well-known`; with the app installed, these pages never render.
 */
export function AppLinkLanding({ walletConnect }: { walletConnect: boolean }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-20">
        <p className="m-0 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-fg-dim">
          Zunia app
        </p>
        <h1 className="m-0 mt-4 text-[32px] font-medium tracking-[-0.04em] text-fg">
          This link opens the Zunia app.
        </h1>
        <p className="m-0 mt-3 max-w-md text-[15px] leading-relaxed text-fg-muted">
          {walletConnect
            ? "A site asked to connect to Zunia over WalletConnect."
            : "A site asked to connect to Zunia."}{" "}
          The app did not open on this device, so this page is showing instead.
        </p>
        {walletConnect ? <OpenWalletConnectLink /> : null}
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild size="lg" variant="secondary">
            <a href={LINKS.appStore} rel="noreferrer">
              <IconAppStore size={18} />
              App Store
            </a>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <a href={LINKS.playStore} rel="noreferrer">
              <IconPlayStore size={18} />
              Google Play
            </a>
          </Button>
        </div>
        <p className="m-0 mt-7 max-w-md text-[13.5px] leading-relaxed text-fg-dim">
          On a computer, scan the QR code the site shows with the Zunia app instead.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
