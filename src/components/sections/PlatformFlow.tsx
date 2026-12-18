"use client";

import { useEffect, useState } from "react";
import { cn } from "@zunialab/ui";
import { Eyebrow, Lede } from "@/components/site/Layout";
import { usePrefersReducedMotion } from "@/components/mocks/MockQr";

const STEPS = [
  {
    verb: "Sign",
    surface: "Extension",
    title: "The browser asks",
    body: "A dApp requests a signature. The popup decodes every message first: chain, fee, and destination, in plain language. The extension signs it there.",
    exchange: "osmosis-1 · 2 messages · fee shown before you sign",
  },
  {
    verb: "Connect",
    surface: "Phone",
    title: "The phone answers sites",
    body: "A site shows a code. Scan it with Zunia Mobile, or open its link on the same phone. Each request opens on the phone, to be approved there. The key never leaves it.",
    exchange: "QR code or same-phone link · nothing exported",
  },
  {
    verb: "Track",
    surface: "Web",
    title: "The web never signs",
    body: "Balances, staking and activity update in the dashboard. When you swap, stake or vote there, the request opens in the extension or on the phone, and is signed there.",
    exchange: "app.zunialab.com · nothing signed in the browser",
  },
] as const;

/**
 * How the three clients relate. The extension and the phone each sign their own
 * requests, with the same phrase if it is restored on both, and nothing syncs
 * between them. The web dashboard never signs: it asks one of the other two.
 */
export function PlatformFlow() {
  const reduced = usePrefersReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setStep((current) => (current + 1) % STEPS.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [reduced]);

  return (
    <div className="mt-20 border-t border-[var(--z-line)] pt-20">
      <div className="max-w-[640px]">
        <Eyebrow>Across devices</Eyebrow>
        <h3 className="zw-block-title m-0 mt-6 font-medium text-fg">
          One key.
          <br />
          <span className="text-fg-dim">Three different jobs.</span>
        </h3>
        <Lede className="mt-6">
          Restore the same recovery phrase on the extension and the phone to see the same
          accounts on both. Nothing syncs between them: each one signs its own requests, and
          the web dashboard can only ask one of them to sign.
        </Lede>
      </div>

      <div className="relative mt-12">
        <div
          aria-hidden
          className="pointer-events-none absolute top-7 right-[12%] left-[12%] hidden lg:block"
        >
          <div className="h-px bg-[var(--z-line-strong)]" />
          <span
            className="absolute top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-accent transition-[left] duration-700 ease-[var(--z-ease)]"
            style={{ left: `${step * 50}%` }}
          />
        </div>

        <ol className="relative grid list-none gap-4 p-0 lg:grid-cols-3">
          {STEPS.map((item, index) => {
            const active = index === step;
            return (
              <li key={item.surface}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStep(index)}
                  className={cn(
                    "flex h-full w-full flex-col rounded-[28px] border bg-[var(--z-surface)] p-7 text-left sm:p-8",
                    "transition-[border-color,background-color,transform] duration-500 ease-[var(--z-ease)]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--z-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--z-bg)]",
                    active
                      ? "border-[color-mix(in_srgb,var(--z-accent)_50%,transparent)] bg-[var(--z-surface-raised)]"
                      : "border-[var(--z-line)] hover:border-[var(--z-line-strong)]",
                  )}
                >
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-[12px] tabular-nums text-fg-dim">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em]",
                        "transition-colors duration-500",
                        active ? "bg-accent text-accent-fg" : "bg-[var(--z-glass-2)] text-fg-muted",
                      )}
                    >
                      {item.verb}
                    </span>
                  </span>

                  <span className="mt-10 block font-mono text-[11px] uppercase tracking-[0.16em] text-fg-dim">
                    {item.surface}
                  </span>
                  <span className="mt-2 block text-[26px] font-medium leading-tight tracking-[-0.03em] text-fg">
                    {item.title}
                  </span>
                  <span className="mt-3 block text-[14.5px] leading-[1.6] text-fg-muted">
                    {item.body}
                  </span>
                  <span className="mt-8 block border-t border-[var(--z-line)] pt-4 font-mono text-[11px] leading-relaxed text-fg-dim">
                    {item.exchange}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
