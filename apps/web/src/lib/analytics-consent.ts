// Analytics consent for osforms.com's own site analytics (see
// components/analytics/). Visitors in Europe must opt in before Google
// Analytics loads; everyone else gets it by default and can turn it off on
// the privacy page. The choice lives in localStorage, per browser.

import { GA_MEASUREMENT_ID } from '@/lib/analytics';

export type AnalyticsConsent = 'granted' | 'denied' | 'unset';

const STORAGE_KEY = 'osf_analytics_consent';
const CHANGE_EVENT = 'osf-analytics-consent';

// EEA + UK + Switzerland, for gtag's region-scoped consent default. This is a
// backstop: Google resolves the region from the IP, so a European visitor
// whose time zone we didn't recognise still gets no GA cookies.
export const CONSENT_REGIONS = (
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK ' +
  'SI ES SE IS LI NO GB CH'
).split(' ');

// Time zones that put a visitor in (or near) the EEA, UK or Switzerland.
// Europe/* also covers non-EU countries, which only means they see the banner.
const CONSENT_TIME_ZONE =
  /^(Europe\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta|Arctic\/Longyearbyen|Indian\/(Reunion|Mayotte)|America\/(Guadeloupe|Martinique|Cayenne|St_Barthelemy|Marigot))/;

export function readConsent(): AnalyticsConsent {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'granted' || value === 'denied' ? value : 'unset';
  } catch {
    return 'unset';
  }
}

export function inConsentRegion(): boolean {
  try {
    return CONSENT_TIME_ZONE.test(
      Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''
    );
  } catch {
    // Can't tell where the visitor is: ask rather than assume.
    return true;
  }
}

export function subscribeConsent(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function setConsent(value: 'granted' | 'denied'): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Storage blocked: the choice holds for this page view only.
  }
  // Already loaded on this page (non-European visitor turning it off, or a
  // change of mind on the privacy page): apply it without a reload. The
  // ga-disable flag is GA's own kill switch, so nothing more is sent at all.
  window.gtag?.('consent', 'update', { analytics_storage: value });
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = value === 'denied';
  if (value === 'denied') {
    clearAnalyticsCookies();
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Delete the _ga / _ga_<id> cookies GA set before consent was withdrawn. */
function clearAnalyticsCookies(): void {
  const host = window.location.hostname;
  const domains = ['', host, `.${host.replace(/^www\./, '')}`];
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim();
    if (name !== '_ga' && !name.startsWith('_ga_')) {
      continue;
    }
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`;
    }
  }
}
