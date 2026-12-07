'use client';

import { useEffect } from 'react';

import { trackEvent } from '@/lib/analytics';

// Matches relative `/signup` links and absolute ones like
// https://osforms.com/signup in blog posts. `link.href` is already resolved.
function isSignupLink(link: HTMLAnchorElement): boolean {
  try {
    const url = new URL(link.href);
    const ownSite =
      url.host === window.location.host ||
      url.hostname === 'osforms.com' ||
      url.hostname === 'www.osforms.com';
    return ownSite && url.pathname.replace(/\/$/, '') === '/signup';
  } catch {
    return false;
  }
}

/**
 * Sends `cta_click` for every click on a link to /signup, site-wide, without
 * wiring each button. Put `data-cta="<where>"` on a link (or an ancestor) to
 * label it, e.g. data-cta="navbar" or data-cta="post_end".
 */
export function CtaClickTracker() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const link = target.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement) || !isSignupLink(link)) {
        return;
      }
      const labelled = link.closest<HTMLElement>('[data-cta]');
      trackEvent('cta_click', {
        cta_location: labelled?.dataset.cta ?? 'unlabelled',
        link_text: (link.textContent ?? '').trim().slice(0, 60),
      });
    }

    document.addEventListener('click', onClick, { capture: true });
    return () =>
      document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
