import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { macOrIpadPage, pick, type StoreLinks } from "./download.ts";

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

  it("sends link-preview bots and unknown agents to the home page", () => {
    assert.equal(url(UA.twitterbot), LINKS.home);
    assert.equal(url(UA.facebook), LINKS.home);
    assert.equal(url(UA.whatsapp), LINKS.home);
    assert.equal(url(""), LINKS.home);
  });

  it("passes campaign tags to the stores that count them, and nothing else", () => {
    const q = new URLSearchParams("utm_source=x&utm_campaign=download&fbclid=abc");
    assert.equal(url(UA.macChrome, q), `${LINKS.chromeWebStore}?utm_source=x&utm_campaign=download`);
    assert.equal(url(UA.winFirefox, q), `${LINKS.firefoxAddons}?utm_source=x&utm_campaign=download`);
    assert.equal(url(UA.android, q), `${LINKS.playStore}&referrer=utm_source%3Dx%26utm_campaign%3Ddownload`);
    assert.equal(url(UA.iphoneX, q), LINKS.appStore);
    assert.equal(url(UA.twitterbot, q), LINKS.home);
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
