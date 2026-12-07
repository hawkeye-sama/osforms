import { AnalyticsLoader } from '@/components/analytics/analytics-loader';
import { ANALYTICS_ENABLED, GA_MEASUREMENT_ID } from '@/lib/analytics';

/**
 * Page views and engagement time (GA4 enhanced measurement), plus three
 * events from lib/analytics.ts: cta_click, sign_up, email_verified. Visitors
 * in Europe are asked first (lib/analytics-consent.ts).
 */
export function GoogleAnalytics() {
  if (!ANALYTICS_ENABLED) {
    return null;
  }
  return <AnalyticsLoader measurementId={GA_MEASUREMENT_ID} />;
}
