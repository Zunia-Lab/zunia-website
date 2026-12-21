import { NextResponse, type NextRequest } from "next/server";
import { LINKS, SITE } from "@/content/site";
import { macOrIpadPage, pick, previewPage, sharedUrl } from "@/lib/download";

/*
 * zunialab.com/download: one link for every ad and post. It sends each device
 * to its own store; the rules and their reasons are in src/lib/download.ts.
 * Campaign tags ride along, e.g. /download?utm_source=x&utm_campaign=download.
 */

const STORES = {
  appStore: LINKS.appStore,
  playStore: LINKS.playStore,
  chromeWebStore: LINKS.chromeWebStore,
  firefoxAddons: LINKS.firefoxAddons,
  macAppStore: LINKS.macAppStore,
  // Absolute: behind the proxy, the request's own origin is the local server.
  home: `${SITE.url}/#download`,
};

/*
 * The card a shared /download link gets on X, LinkedIn, Telegram and the rest:
 * the X download ad, 16:9 (zunia/social/zunia-download-x-16x9.png, made by
 * zunia-motion src/social/download-ad.tsx), at 1600x900 so it loads fast.
 */
const PREVIEW = {
  title: "Download Zunia: every Cosmos chain, one wallet",
  description:
    "Free self-custody wallet for the Cosmos ecosystem. Get it on iPhone, Android, Chrome, Firefox and Safari on Mac.",
  image: {
    url: `${SITE.url}/og/download.jpg`,
    type: "image/jpeg",
    width: 1600,
    height: 900,
    alt: "“Every Cosmos chain. One wallet.” beside a phone showing the Zunia wallet, with a Download Zunia button and the platforms iPhone, Android, Chrome, Firefox and Safari on Mac.",
  },
  siteName: SITE.name,
  xHandle: `@${LINKS.x.split("/").pop()}`,
  home: STORES.home,
};

// The answer depends on the device: never keep it in Cloudflare or a shared cache.
const NO_STORE = { "Cache-Control": "private, no-store", Vary: "User-Agent" };
const HTML = { "Content-Type": "text/html; charset=utf-8", ...NO_STORE };

export function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const decision = pick(request.headers.get("user-agent") ?? "", STORES, query);
  if (decision.kind === "preview") {
    const url = sharedUrl(`${SITE.url}/download`, query);
    return new Response(previewPage({ ...PREVIEW, url }), { headers: HTML });
  }
  if (decision.kind === "mac-or-ipad") {
    return new Response(macOrIpadPage(decision.mac, decision.ipad), { headers: HTML });
  }
  const response = NextResponse.redirect(decision.url, 302);
  for (const [key, value] of Object.entries(NO_STORE)) response.headers.set(key, value);
  return response;
}

// Link checkers (X's ad review among them) often send HEAD.
export const HEAD = GET;
