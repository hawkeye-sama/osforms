'use client';

import { useSyncExternalStore } from 'react';

import { Button } from '@/components/ui/button';
import { ANALYTICS_ENABLED } from '@/lib/analytics';
import {
  inConsentRegion,
  readConsent,
  setConsent,
  subscribeConsent,
} from '@/lib/analytics-consent';

const noSubscribe = () => () => {};

/** Privacy-page control to turn osforms.com's analytics on or off. */
export function AnalyticsChoice() {
  const consent = useSyncExternalStore(
    subscribeConsent,
    readConsent,
    () => null
  );
  const askFirst = useSyncExternalStore(
    noSubscribe,
    inConsentRegion,
    () => null
  );

  if (!ANALYTICS_ENABLED || consent === null || askFirst === null) {
    return null;
  }

  const on = consent === 'granted' || (consent === 'unset' && !askFirst);

  return (
    <div className="not-prose bg-background/50 border-border-strong my-6 flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-muted-foreground m-0 text-sm">
        Analytics on this browser:{' '}
        <span className="text-foreground font-medium">{on ? 'on' : 'off'}</span>
      </p>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setConsent(on ? 'denied' : 'granted')}
      >
        {on ? 'Turn off' : 'Turn on'}
      </Button>
    </div>
  );
}
