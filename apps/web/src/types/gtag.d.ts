// Globals used by the GA4 gtag.js snippet (only on the hosted osforms.com
// production build; see components/analytics/).
interface Window {
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
  // GA's opt-out flag: when true, the tag for that ID sends nothing.
  [key: `ga-disable-${string}`]: boolean | undefined;
}
