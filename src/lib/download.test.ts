import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { macOrIpadPage, pick, previewPage, sharedUrl, type StoreLinks } from "./download.ts";

const LINKS: StoreLinks = {
  appStore: "https://apps.apple.com/app/zunia-wallet/id6824444063",
  playStore: "https://play.google.com/store/apps/details?id=com.zunialab.wallet",
  chromeWebStore: "https://chromewebstore.google.com/detail/zunia/ngokakoekdogobjmokipglbcclelgajk",
  firefoxAddons: "https://addons.mozilla.org/firefox/addon/zunia-wallet/",
  macAppStore: "https://apps.apple.com/app/zunia/id6816604128?mt=12",
  home: "https://zunialab.com/#download",
};

const UA = {
  iphoneX: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Twitter for iPhone/10.70",
  iphoneSafari: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  iphoneChrome: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1",
  ipadDesktopChrome: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
  androidWebView: "Mozilla/5.0 (Linux; Android 14; SM-S918B; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 TwitterAndroid",
  macSafari: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
  macWebView: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko)",
  macChrome: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  macFirefox: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:133.0) Gecko/20100101 Firefox/133.0",
  winEdge: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0",
  winFirefox: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0",
  linuxChrome: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  twitterbot: "Twitterbot/1.0",
  facebook: "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  whatsapp: "WhatsApp/2.23.20.0 A",
  linkedin: "LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)",
  telegram: "TelegramBot (like TwitterBot)",
  slack: "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
  discord: "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)",
  imessage:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_11_1) AppleWebKit/601.2.4 (KHTML, like Gecko) Version/9.0.1 Safari/601.2.4 facebookexternalhit/1.1 Facebot Twitterbot/1.0",
};

const none = new URLSearchParams();
const url = (ua: string, q = none) => {
  const d = pick(ua, LINKS, q);
  assert.equal(d.kind, "redirect");
  return d.kind === "redirect" ? d.url : "";
};

describe("pick", () => {
  it("sends iPhones to the App Store, in any browser or in-app browser", () => {
    assert.equal(url(UA.iphoneX), LINKS.appStore);
    assert.equal(url(UA.iphoneSafari), LINKS.appStore);
    assert.equal(url(UA.iphoneChrome), LINKS.appStore);
    assert.equal(url(UA.ipadDesktopChrome), LINKS.appStore);
  });

  it("sends Android to Google Play, in-app browsers included", () => {
    assert.equal(url(UA.android), LINKS.playStore);
    assert.equal(url(UA.androidWebView), LINKS.playStore);
  });

  it("sends computers to their browser's store", () => {
    assert.equal(url(UA.macChrome), LINKS.chromeWebStore);
    assert.equal(url(UA.winEdge), LINKS.chromeWebStore);
    assert.equal(url(UA.linuxChrome), LINKS.chromeWebStore);
    assert.equal(url(UA.macFirefox), LINKS.firefoxAddons);
    assert.equal(url(UA.winFirefox), LINKS.firefoxAddons);
  });

  it("leaves a Mac user agent to the page, which can tell an iPad from a Mac", () => {
    for (const ua of [UA.macSafari, UA.macWebView]) {
      assert.deepEqual(pick(ua, LINKS, none), { kind: "mac-or-ipad", mac: LINKS.macAppStore, ipad: LINKS.appStore });
    }
  });

  it("gives link-preview bots the preview page, and sends unknown agents to the home page", () => {
    for (const ua of [UA.twitterbot, UA.facebook, UA.whatsapp, UA.linkedin, UA.telegram, UA.slack, UA.discord, UA.imessage]) {
      assert.deepEqual(pick(ua, LINKS, none), { kind: "preview" }, ua);
    }
    assert.equal(url(""), LINKS.home);
  });

  it("passes campaign tags to the stores that count them, and nothing else", () => {
    const q = new URLSearchParams("utm_source=x&utm_campaign=download&fbclid=abc");
    assert.equal(url(UA.macChrome, q), `${LINKS.chromeWebStore}?utm_source=x&utm_campaign=download`);
    assert.equal(url(UA.winFirefox, q), `${LINKS.firefoxAddons}?utm_source=x&utm_campaign=download`);
    assert.equal(url(UA.android, q), `${LINKS.playStore}&referrer=utm_source%3Dx%26utm_campaign%3Ddownload`);
    assert.equal(url(UA.iphoneX, q), LINKS.appStore);
  });

  it("caps a tag's length", () => {
    const q = new URLSearchParams({ utm_source: "x".repeat(500) });
    assert.equal(new URL(url(UA.macChrome, q)).searchParams.get("utm_source")?.length, 100);
  });
});

describe("macOrIpadPage", () => {
  it("checks for touch, falls back to the Mac link, and escapes both links", () => {
    const html = macOrIpadPage("https://a.example/?x=1&y=2", "https://b.example/</script>");
    assert.match(html, /navigator\.maxTouchPoints > 1 \? "https:\/\/b\.example\/\\u003c\/script>" : "https:\/\/a\.example\/\?x=1&y=2"/);
    assert.match(html, /<meta http-equiv="refresh" content="0; url=https:\/\/a\.example\/\?x=1&amp;y=2">/);
    assert.ok(!html.includes("b.example/</script>"));
  });
});

describe("sharedUrl", () => {
  it("keeps only the campaign tags, in a fixed order", () => {
    const q = new URLSearchParams("utm_campaign=download&fbclid=abc&utm_source=x");
    assert.equal(sharedUrl("https://zunialab.com/download", q), "https://zunialab.com/download?utm_source=x&utm_campaign=download");
    assert.equal(sharedUrl("https://zunialab.com/download", none), "https://zunialab.com/download");
  });
});

describe("previewPage", () => {
  const page = previewPage({
    url: "https://zunialab.com/download?utm_source=x&utm_campaign=download",
    title: 'Download "Zunia" <now>',
    description: "Free.",
    image: { url: "https://zunialab.com/og/download.jpg", type: "image/jpeg", width: 1600, height: 900, alt: "The ad" },
    siteName: "Zunia",
    xHandle: "@ZuniaLab",
    home: "https://zunialab.com/#download",
  });

  it("carries X's large card and the Open Graph image", () => {
    assert.match(page, /<meta name="twitter:card" content="summary_large_image">/);
    assert.match(page, /<meta name="twitter:image" content="https:\/\/zunialab\.com\/og\/download\.jpg">/);
    assert.match(page, /<meta property="og:image" content="https:\/\/zunialab\.com\/og\/download\.jpg">/);
    assert.match(page, /<meta property="og:image:width" content="1600">/);
    assert.match(page, /<meta name="twitter:site" content="@ZuniaLab">/);
    assert.match(page, /<meta property="og:url" content="https:\/\/zunialab\.com\/download\?utm_source=x&amp;utm_campaign=download">/);
  });

  it("escapes its text and never sends the bot elsewhere", () => {
    assert.match(page, /<title>Download &quot;Zunia&quot; &lt;now><\/title>/);
    assert.ok(!page.includes("<now>"));
    assert.ok(!/http-equiv|<script/i.test(page));
  });
});
