/*
 * Where zunialab.com/download sends a visitor, decided from the User-Agent.
 * Kept free of "@/..." imports so `node --test` can load it directly.
 *
 *   iPhone, iPad (and Chrome, Firefox, Edge on iOS) → App Store, Zunia Wallet
 *   Android                                         → Google Play
 *   Firefox on a computer                           → Firefox Add-ons
 *   Chrome, Edge, Brave, Opera on a computer        → Chrome Web Store
 *   Safari on a Mac                                 → Mac App Store (Safari extension)
 *   link-preview bots and anything else             → the home page's download section
 *
 * iPadOS browsers ask for the desktop site and send a Mac user agent, so a request
 * cannot tell an iPad from a Mac. That one case gets a tiny page that checks for a
 * touch screen in the browser: iPad → App Store, Mac → Mac App Store.
 *
 * In-app browsers (X, LinkedIn, Telegram) keep the phone's OS in their user agent,
 * which is why the phone checks come before the bot check.
 */

export type StoreLinks = {
  appStore: string;
  playStore: string;
  chromeWebStore: string;
  firefoxAddons: string;
  macAppStore: string;
  /** Absolute URL of the fallback, e.g. https://zunialab.com/#download */
  home: string;
};

export type Decision = { kind: "redirect"; url: string } | { kind: "mac-or-ipad"; mac: string; ipad: string };

const IOS = /iphone|ipad|ipod|crios|fxios|edgios/i;
const ANDROID = /android/i;
const BOT = /bot|crawler|spider|facebookexternalhit|whatsapp|embedly|preview/i;
const FIREFOX = /firefox/i;
const CHROMIUM = /chrome|chromium|edg\//i;
const MAC = /macintosh|mac os x/i;

/** Campaign tags passed on to the stores that count them. */
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

function tags(query: URLSearchParams): [string, string][] {
  return UTM.flatMap((k): [string, string][] => {
    const v = query.get(k);
    return v ? [[k, v.slice(0, 100)]] : [];
  });
}

function withQuery(url: string, params: [string, string][]): string {
  if (params.length === 0) return url;
  const u = new URL(url);
  for (const [k, v] of params) u.searchParams.set(k, v);
  return u.toString();
}

const go = (url: string): Decision => ({ kind: "redirect", url });

export function pick(userAgent: string, links: StoreLinks, query: URLSearchParams): Decision {
  const utm = tags(query);
  if (IOS.test(userAgent)) return go(links.appStore);
  // Google Play reads campaign tags from one `referrer` parameter.
  if (ANDROID.test(userAgent))
    return go(utm.length ? withQuery(links.playStore, [["referrer", new URLSearchParams(utm).toString()]]) : links.playStore);
  if (BOT.test(userAgent)) return go(links.home);
  if (FIREFOX.test(userAgent)) return go(withQuery(links.firefoxAddons, utm));
  if (CHROMIUM.test(userAgent)) return go(withQuery(links.chromeWebStore, utm));
  if (MAC.test(userAgent)) return { kind: "mac-or-ipad", mac: links.macAppStore, ipad: links.appStore };
  return go(links.home);
}

const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const js = (s: string) => JSON.stringify(s).replace(/</g, "\\u003c");

/** The page for a Mac user agent: a touch screen means an iPad. Links stay visible if the script cannot run. */
export function macOrIpadPage(mac: string, ipad: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Download Zunia</title>
<script>location.replace(navigator.maxTouchPoints > 1 ? ${js(ipad)} : ${js(mac)});</script>
<noscript><meta http-equiv="refresh" content="0; url=${attr(mac)}"></noscript>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0B0A09;color:#F1F0EE;font:17px/1.8 system-ui,sans-serif;text-align:center}a{color:#FF8A17}</style>
</head>
<body>
<p><a href="${attr(mac)}">Zunia for Safari on Mac</a><br><a href="${attr(ipad)}">Zunia Wallet for iPad</a></p>
</body>
</html>
`;
}
