'use client';

import Script from 'next/script';
import { useSyncExternalStore } from 'react';

import { ConsentBanner } from '@/components/analytics/consent-banner';
import { CtaClickTracker } from '@/components/analytics/cta-click-tracker';
import {
  CONSENT_REGIONS,
  inConsentRegion,
  readConsent,
  subscribeConsent,
} from '@/lib/analytics-consent';

const noSubscribe = () => () => {};

/**
 * Decides on the client whether GA may load. Renders nothing on the server
 * and during hydration, so no tag can fire before the stored choice and the
 * visitor's region are known.
 */
export function AnalyticsLoader({ measurementId }: { measurementId: string }) {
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

  if (consent === null || askFirst === null) {
    return null;
  }

  const load = consent === 'granted' || (consent === 'unset' && !askFirst);

  return (
    <>
      {load && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', region: ${JSON.stringify(CONSENT_REGIONS)}});
gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
${consent === 'granted' ? "gtag('consent', 'update', {analytics_storage: 'granted'});\n" : ''}gtag('js', new Date());
gtag('config', '${measurementId}');`}
          </Script>
          <CtaClickTracker />
        </>
      )}
      {askFirst && consent === 'unset' && <ConsentBanner />}
    </>
  );
}
