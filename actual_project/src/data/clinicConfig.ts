// ─────────────────────────────────────────────────────────────────────────────
// clinicConfig.ts — Clinic contact & branding (security: NOT hardcoded in
// component source code per audit 2026-05-16).
//
// To customize for a different clinic instance:
//   1. Override these via environment variables (Vite VITE_CLINIC_*)
//   2. OR edit values here for a single-clinic deployment
//   3. OR (future) load from a user-editable Settings screen
//
// Sir's clinic (default):
// ─────────────────────────────────────────────────────────────────────────────

export interface ClinicConfig {
  doctorName: string;
  doctorCredentials: string;
  doctorTitle: string;
  clinicAddress: string;
  clinicCity: string;
  clinicState: string;
  clinicCountry: string;
  /** Phone numbers — array supports multiple. Empty = not displayed. */
  phoneNumbers: string[];
  /** Email — empty = not displayed. */
  email: string;
  /** Book / brand attribution shown on reports. */
  bookAttribution: string;
  /** Logo URL (optional). */
  logoUrl?: string;
  /**
   * R63b (2026-05-27) — Book download URL.
   * R63c (2026-05-27) — Sir's directive: NOT a sales page — FREE direct download
   * from app. Default points to a local PDF in /public/ which gets served at
   * the root path. Override via VITE_BOOK_URL if you want to host on a CDN.
   *
   * To deploy: drop the actual PDF file at
   *   public/heal-from-the-root.pdf
   * before running `npm run build`. The download anchor uses the HTML5
   * `download` attribute which forces a file-save dialog rather than opening
   * the PDF inline (better UX for the "give the patient the book" path).
   *
   * IMPORTANT FOR CDN HOSTING: If VITE_BOOK_URL points to an external URL
   * (S3, CloudFront, Firebase Storage, etc.), the server MUST return the header:
   *   Content-Disposition: attachment; filename="Heal-From-The-Root.pdf"
   * Without this header, Chrome and Safari will open the PDF inline (in browser)
   * instead of triggering the download dialog, even though the <a download>
   * attribute is present. Same-origin /public/ files are not affected.
   */
  bookUrl: string;
  /**
   * R63c — suggested filename when the user downloads (browser may override
   * for cross-origin URLs). For same-origin /public/ files this controls the
   * saved filename exactly.
   */
  bookFilename: string;
  /**
   * R99-δ (2026-05-29) — "Caring Mode" clinician clearance PIN.
   *
   * Pregnant / breastfeeding patients are detected by patientGuard and shown a
   * soft, warm safe-handoff note INSTEAD of an auto-generated diet (highest
   * medico-legal exposure + most vulnerable population). Srinivas unlocks the
   * supervised program on the patient's own device DURING an in-person consult by
   * entering this PIN. The patient can never self-clear by tapping around.
   *
   * ⚠️ SECURITY — HONEST LIMITATION (Operating Rule 10): this value ships INSIDE
   * the client JavaScript bundle and is therefore readable by anyone who inspects
   * the bundle. It is NOT a cryptographic secret and NOT protection against a
   * determined technical user. Its only job is to stop ACCIDENTAL or casual
   * self-clearance during normal patient use — which is exactly the clinical
   * safety goal. Do NOT reuse it as a password and do NOT put anything sensitive
   * behind it. Treat it as a physical "doctor turns the key" gesture.
   *
   * ⚠️ Sir MUST override this via the VITE_CLINIC_CLEARANCE_PIN env var before a
   * production build so it is not the well-known default below. The default is a
   * placeholder only and is intentionally NOT derived from the visible clinic
   * phone number (which a patient could read off the screen and guess).
   */
  clinicianClearancePin: string;
}

// Read from Vite env vars if set, else fallback to default values
const env = (import.meta as any).env || {};

// Default phone numbers for Sir's clinic (R62 H7 — Round 36):
// Previously these defaulted to empty so credentials banner never showed contact.
// Cialdini Authority principle (Influence, 1984) requires visible credentials
// + contact channel before patients trust counter-mainstream clinical advice.
const DEFAULT_PHONES = ['9993339383', '9642965723'];

export const CLINIC_CONFIG: ClinicConfig = {
  doctorName: env.VITE_CLINIC_DOCTOR_NAME || 'Srinivas Patel Punyala',
  doctorCredentials: env.VITE_CLINIC_DOCTOR_CREDS || 'Evidence-Based Nutrition Scientist · AROGYA RATNA · Author, "Heal From The Root" · Founder, Zoro NutriDiet',
  doctorTitle: env.VITE_CLINIC_DOCTOR_TITLE || 'AROGYA RATNA · Heal From The Root Author',
  clinicAddress: env.VITE_CLINIC_ADDRESS || '',
  clinicCity: env.VITE_CLINIC_CITY || 'Davanagere',
  clinicState: env.VITE_CLINIC_STATE || 'Karnataka',
  clinicCountry: env.VITE_CLINIC_COUNTRY || 'India',
  phoneNumbers: (env.VITE_CLINIC_PHONES
    ? env.VITE_CLINIC_PHONES.split(',').filter(Boolean)
    : DEFAULT_PHONES),
  email: env.VITE_CLINIC_EMAIL || '',
  bookAttribution: env.VITE_CLINIC_BOOK || 'Heal From The Root protocol',
  // R63c — FREE direct download. Drop the actual PDF at public/heal-from-the-root.pdf
  // before deploy. To host externally (CDN/bucket), set VITE_BOOK_URL='https://...'.
  bookUrl: env.VITE_BOOK_URL || '/heal-from-the-root.pdf',
  // R63c — saved filename when the user downloads
  bookFilename: env.VITE_BOOK_FILENAME || 'Heal-From-The-Root.pdf',
  // R99-δ — Caring Mode clinician clearance PIN (pregnancy/lactation safe handoff).
  // ⚠️ PLACEHOLDER DEFAULT — Sir must override via VITE_CLINIC_CLEARANCE_PIN before
  // production. Ships in the bundle (readable); only blocks ACCIDENTAL self-clear.
  // See ClinicConfig.clinicianClearancePin docs above for the honest limitation.
  clinicianClearancePin: env.VITE_CLINIC_CLEARANCE_PIN || '2470',
};

/**
 * Formatted location string for display (e.g., "Davanagere, Karnataka").
 */
export function getLocationString(): string {
  const parts = [CLINIC_CONFIG.clinicCity, CLINIC_CONFIG.clinicState].filter(Boolean);
  return parts.join(', ');
}

/**
 * Formatted contact line for display (e.g., "9642965723 · 9993339383").
 * Empty if no phones configured.
 */
export function getPhonesDisplayString(): string {
  return CLINIC_CONFIG.phoneNumbers.join(' · ');
}
