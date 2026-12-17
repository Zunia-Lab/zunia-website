"use client";

import { Button } from "@zunialab/ui";
import { useSyncExternalStore } from "react";

/**
 * A WalletConnect v2 pairing URI: `wc:<64 hex topic>@2?…symKey=…`. Anything
 * else gets no button, so the page never builds a link from arbitrary input.
 */
const WC_URI = /^wc:[0-9a-f]{64}@2\?\S*symKey=\S+$/i;

const noSubscription = () => () => {};

/**
 * Where App Links are not verified, a phone can still open the app through
 * its own scheme, `zunia://wc?uri=`, which is the link the app pairs from.
 * The query is read in the browser only: the server never sees the URI.
 */
export function OpenWalletConnectLink() {
  const search = useSyncExternalStore(
    noSubscription,
    () => window.location.search,
    () => "",
  );
  const uri = new URLSearchParams(search).get("uri");
  if (!uri || !WC_URI.test(uri)) return null;
  return (
    <div className="mt-7">
      <Button asChild size="lg">
        <a href={`zunia://wc?uri=${encodeURIComponent(uri)}`}>Open in Zunia</a>
      </Button>
    </div>
  );
}
