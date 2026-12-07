'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { setConsent } from '@/lib/analytics-consent';

/** Opt-in prompt for visitors in Europe. Both choices get equal weight. */
export function ConsentBanner() {
  return (
    <div
      role="region"
      aria-label="Analytics cookies"
      className="dark bg-card border-border text-foreground fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-2xl flex-col gap-3 rounded-lg border p-4 shadow-lg sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-muted-foreground text-sm">
        osforms.com uses Google Analytics cookies to see which pages help.{' '}
        <Link
          href="/privacy#analytics"
          className="text-foreground underline underline-offset-4"
        >
          Privacy policy
        </Link>
      </p>
      <div className="flex shrink-0 gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setConsent('denied')}
        >
          Decline
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setConsent('granted')}
        >
          Accept
        </Button>
      </div>
    </div>
  );
}
