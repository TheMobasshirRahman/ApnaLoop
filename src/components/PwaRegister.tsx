'use client';

import { useEffect } from 'react';

/** Registers the hand-written service worker (public/sw.js) in production
 *  only — skipped in dev so it doesn't fight Next's own HMR/dev server. */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Non-fatal — the app works fully online without the offline shell.
      });
    }
  }, []);

  return null;
}
