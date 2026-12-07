// The email address waiting for its OTP, handed from signup/login to
// /verify-email through sessionStorage instead of the URL, so it never ends up
// in analytics page URLs, referrers, or request logs. /verify-email?email=...
// still works for links typed by hand (the self-hosting guide uses it).

const STORAGE_KEY = 'osf_pending_verification_email';

export function setPendingVerificationEmail(email: string): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, email);
  } catch {
    // Storage blocked: /verify-email falls back to its ?email= param.
  }
}

export function getPendingVerificationEmail(): string {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function clearPendingVerificationEmail(): void {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
}
