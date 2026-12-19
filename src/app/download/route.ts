import { NextResponse, type NextRequest } from "next/server";
import { LINKS, SITE } from "@/content/site";
import { macOrIpadPage, pick } from "@/lib/download";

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

// The answer depends on the device: never keep it in Cloudflare or a shared cache.
const NO_STORE = { "Cache-Control": "private, no-store", Vary: "User-Agent" };

export function GET(request: NextRequest) {
  const decision = pick(request.headers.get("user-agent") ?? "", STORES, request.nextUrl.searchParams);
  if (decision.kind === "mac-or-ipad") {
    return new Response(macOrIpadPage(decision.mac, decision.ipad), {
      headers: { "Content-Type": "text/html; charset=utf-8", ...NO_STORE },
    });
  }
  const response = NextResponse.redirect(decision.url, 302);
  for (const [key, value] of Object.entries(NO_STORE)) response.headers.set(key, value);
  return response;
}

// Link checkers (X's ad review among them) often send HEAD.
export const HEAD = GET;
