import { useEffect, useState, useCallback } from 'react';

/**
 * DPDPA 2023 Granular Consent System
 * ───────────────────────────────────
 * As required by India's Digital Personal Data Protection Act,
 * every distinct purpose needs its own granular consent.
 * Each consent is independently revocable and audit-logged.
 */

export type ConsentId =
  | 'health_data'      // Process health data (mandatory for app to function)
  | 'reminders'        // Send push/email reminders
  | 'communications'   // Account/security/transactional emails
  | 'research'         // Use anonymised data for research
  | 'marketing'        // Marketing campaigns + product updates
  | 'cookies';         // Analytics cookies & trackers
// R102+ (2026-06-02) — Light v1 cleanup: 'ai_analysis' consent REMOVED.
// Reason: Sir's Light v1 has ZERO AI services. Asking patients to consent for
// "AI data sharing" when the app doesn't actually send any data to AI was
// misleading (Rule 5 patient safety + DPDPA truthfulness). Pro v2 may
// reintroduce this consent IF AI features are added — at that point it must
// be opt-in (defaultGranted: false) per DPDPA explicit-consent rule.

export interface ConsentDefinition {
  id: ConsentId;
  label: string;
  description: string;
  required: boolean;
  defaultGranted: boolean;
}

export interface ConsentRecord {
  granted: boolean;
  /** ISO timestamp of last grant/revoke */
  changedAt: string;
}

export type ConsentMap = Record<ConsentId, ConsentRecord>;

export interface ConsentAuditEvent {
  consentId: ConsentId;
  granted: boolean;
  at: string;
}

const STORAGE_CONSENTS = 'zoro:dpdpa:consents';
const STORAGE_AUDIT = 'zoro:dpdpa:audit';

export const CONSENT_DEFINITIONS: ConsentDefinition[] = [
  {
    id: 'health_data',
    label: 'Health Data Processing',
    description:
      'Allow Zoro to process your health information (weight, blood sugar, meals, lab reports) to provide personalised guidance. Required for the app to function.',
    required: true,
    defaultGranted: true,
  },
  // R102+ (2026-06-02) — 'ai_analysis' consent definition REMOVED from list.
  // Light v1 has zero AI services. See ConsentId type comment above for reasoning.
  {
    id: 'reminders',
    label: 'Reminders & Notifications',
    description:
      'Send you push or email reminders for medications, meals, water, and lessons. You can change frequency anytime.',
    required: false,
    defaultGranted: true,
  },
  {
    id: 'communications',
    label: 'Account Communications',
    description:
      'Receive transactional emails about your account, security alerts, and subscription. We do not share these with anyone.',
    required: false,
    defaultGranted: true,
  },
  {
    id: 'research',
    label: 'Anonymous Research Contribution',
    description:
      'Allow your anonymised, aggregated data to help improve clinical research on chronic disease reversal. Your identity is never shared.',
    required: false,
    defaultGranted: false,
  },
  {
    id: 'marketing',
    label: 'Marketing & Product Updates',
    description:
      'Receive emails about new features, content from Dr. Srinivas, and clinical case studies. Easy to unsubscribe.',
    required: false,
    defaultGranted: false,
  },
  {
    id: 'cookies',
    label: 'Analytics Cookies',
    description:
      'Allow analytics cookies to understand how the app is used so we can improve it. We never sell this data.',
    required: false,
    defaultGranted: false,
  },
];

const buildDefaults = (): ConsentMap => {
  const now = new Date().toISOString();
  return CONSENT_DEFINITIONS.reduce((acc, def) => {
    acc[def.id] = { granted: def.defaultGranted, changedAt: now };
    return acc;
  }, {} as ConsentMap);
};

/** Granular DPDPA consent hook with audit logging */
export function useConsents() {
  const [consents, setConsents] = useState<ConsentMap>(() => {
    if (typeof window === 'undefined') return buildDefaults();
    try {
      const raw = localStorage.getItem(STORAGE_CONSENTS);
      if (!raw) return buildDefaults();
      const parsed = JSON.parse(raw) as ConsentMap;
      // Backfill any new consent ids that may have been added since
      const defaults = buildDefaults();
      return { ...defaults, ...parsed };
    } catch {
      return buildDefaults();
    }
  });

  // Persist on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONSENTS, JSON.stringify(consents));
    } catch {
      // ignore
    }
  }, [consents]);

  const setConsent = useCallback((id: ConsentId, granted: boolean) => {
    const at = new Date().toISOString();
    setConsents(prev => ({ ...prev, [id]: { granted, changedAt: at } }));

    // Append to audit log
    try {
      const raw = localStorage.getItem(STORAGE_AUDIT);
      const log: ConsentAuditEvent[] = raw ? JSON.parse(raw) : [];
      log.push({ consentId: id, granted, at });
      // Keep last 200 events
      const trimmed = log.slice(-200);
      localStorage.setItem(STORAGE_AUDIT, JSON.stringify(trimmed));
    } catch {
      // ignore
    }
  }, []);

  const isGranted = useCallback(
    (id: ConsentId) => consents[id]?.granted ?? false,
    [consents]
  );

  const auditLog: ConsentAuditEvent[] = (() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_AUDIT);
      return raw ? (JSON.parse(raw) as ConsentAuditEvent[]) : [];
    } catch {
      return [];
    }
  })();

  return { consents, setConsent, isGranted, auditLog };
}
