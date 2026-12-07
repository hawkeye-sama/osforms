// Site analytics for the hosted osforms.com (GA account "OSForms" → property
// "osforms.com"), not a product feature. The ID is set only in osforms.com's
// Vercel Production env; unset everywhere else, which renders no tracking code
// at all. Inlined at build time, like the other NEXT_PUBLIC_* vars.
export const GA_MEASUREMENT_ID = (
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? ''
).trim();

// Production builds only, so local dev never reports even with the var set.
export const ANALYTICS_ENABLED =
  process.env.NODE_ENV === 'production' &&
  /^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID);

/**
 * Send a GA4 event. A no-op wherever the tag isn't loaded (local dev,
 * self-hosted instances, visitors who declined), so callers never need to
 * check.
 *
 * Events in use:
 * - `cta_click`      a click on any link to /signup (params: cta_location, link_text)
 * - `sign_up`        account created (GA4 recommended event; method: 'email')
 * - `email_verified` the 6-digit email code was accepted
 *
 * Never put names, email addresses, or form data in params.
 */
export function trackEvent(
  name: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }
  window.gtag('event', name, params ?? {});
}
