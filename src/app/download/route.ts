import { NextResponse, type NextRequest } from "next/server";
import { LINKS } from "@/content/site";

/**
 * One link for every ad and post: zunialab.com/download.
 * It reads the visitor's device and browser and sends them to the right store:
 *   iPhone / iPad            → App Store, Zunia Wallet
 *   Android                  → Google Play
 *   Firefox (desktop)        → Firefox Add-ons
 *   Safari on Mac            → Mac App Store (the Safari extension)
 *   Chrome, Edge, Brave, ... → Chrome Web Store
 *   anything else, and link-preview bots → the download section of the home page
 * In-app browsers (X, LinkedIn, Instagram) carry the phone's OS in their user agent,
 * so a tap inside the X app still lands in the right store.
 * utm_* parameters are kept for the stores that read them (Chrome Web Store, Google Play).
 */

const BOT = /bot|crawler|spider|facebookexternalhit|slackbot|discordbot|whatsapp|telegram|embedly|preview/i;

function target(ua: string): { url: string; utm: "query" | "play" | null } {
  if (BOT.test(ua)) return { url: "/#download", utm: null };
  if (/iphone|ipad|ipod/i.test(ua)) return { url: LINKS.appStore, utm: null };
  // iPadOS reports itself as a Mac; it has touch, which a request cannot see,
  // so it gets the Mac answer only through Safari's "Version/" token below.
  if (/android/i.test(ua)) return { url: LINKS.playStore, utm: "play" };
  if (/firefox|fxios/i.test(ua)) return { url: LINKS.firefoxAddons, utm: null };
  const mac = /macintosh|mac os x/i.test(ua);
  const chromium = /chrome|chromium|crios|edg\//i.test(ua);
  if (mac && !chromium && /safari/i.test(ua)) return { url: LINKS.macAppStore, utm: null };
  if (chromium) return { url: LINKS.chromeWebStore, utm: "query" };
  return { url: "/#download", utm: null };
}

export function GET(request: NextRequest) {
  const ua = request.headers.get("user-agent") ?? "";
  const { url, utm } = target(ua);
  const dest = new URL(url, request.nextUrl.origin);

  const params = [...request.nextUrl.searchParams].filter(([k]) => k.startsWith("utm_"));
  if (params.length && utm === "query") for (const [k, v] of params) dest.searchParams.set(k, v);
  if (params.length && utm === "play") dest.searchParams.set("referrer", new URLSearchParams(params).toString());

  const res = NextResponse.redirect(dest, 302);
  // The answer depends on the device: never cache it at Cloudflare or in a shared cache.
  res.headers.set("Cache-Control", "private, no-store");
  res.headers.set("Vary", "User-Agent");
  return res;
}
