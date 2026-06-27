// Patch R54 (2026-05-27) — Round 30 THE ONE THING + C1+C2+C3+C4 fix:
// GuardBlockOverlay — renders when evaluatePatientGuard returns canGenerate:false.
// This is the clinical-safety gate that prevents the engine from generating
// contraindicated plans for pregnancy+insulin, T1D, CKD 4-5, chemo, transplant,
// eating disorder, pediatric, etc.
//
// UX pattern: full-screen blocking modal with reasons, next steps, and
// (for warnings only) an optional override checkbox requiring explicit
// doctor-consent acknowledgement.
//
// Patch R62 (2026-05-27) — Round 36 M7: applied useFocusTrap so Tab cycles
// inside the overlay, Escape dismisses (for warnings only — critical blocks
// stay until Close is explicitly clicked, since accidentally Esc-ing past
// a contraindication block would be dangerous), and focus returns to the
// trigger element when overlay closes.

import React, { useState } from 'react';
import { AlertTriangle, Phone, ShieldOff, Heart, KeyRound } from 'lucide-react';
import type { GuardResult } from '../utils/patientGuard';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';
import { readPatientLanguage, SAFETY_PREFIX } from '../utils/multilingualSafety';
// R99-δ (2026-05-29): Caring Mode — clinician PIN clearance for the soft handoff.
import { verifyClinicianPin, setCaringModeCleared } from '../utils/caringMode';

interface GuardBlockOverlayProps {
  guard: GuardResult;
  /** Called when user clicks "I understand and want to override" (only if guard.overrideAvailable) */
  onOverride?: () => void;
  /** Called when user dismisses without overriding (goes back to dashboard / profile) */
  onClose: () => void;
  /**
   * R99-δ: called after a clinician enters the correct clearance PIN in the
   * Caring Mode (pregnancy/lactation) safe-handoff note. Parent should clear the
   * guard so the supervised program becomes available on this device.
   */
  onCaringModeCleared?: () => void;
}

const GuardBlockOverlay: React.FC<GuardBlockOverlayProps> = ({
  guard,
  onOverride,
  onClose,
  onCaringModeCleared,
}) => {
  const [doctorConsentChecked, setDoctorConsentChecked] = useState(false);
  const [iAcknowledgeChecked, setIAcknowledgeChecked] = useState(false);
  // R99-δ: Caring Mode clinician-clearance PIN panel state.
  const [pinPanelOpen, setPinPanelOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const accentColor = guard.severity === 'critical' ? 'red' : guard.severity === 'warning' ? 'amber' : 'sky';
  const Icon = guard.severity === 'critical' ? ShieldOff : AlertTriangle;

  // R62 M7: critical blocks are NOT Escape-dismissible (would let a pregnant
  // T1D patient escape past the contraindication block accidentally). Warning
  // and info tier overlays ARE Escape-dismissible via onClose.
  //
  // R63 F6.3: Use allowlist (=== 'warning' || === 'info') instead of negation
  // (!== 'critical'). If a new severity tier is ever added, negation would make
  // it dismissible by default — potentially dangerous for an unknown tier.
  // Allowlist requires explicit opt-in: only 'warning' and 'info' can Escape.
  const isDismissible = guard.severity === 'warning' || guard.severity === 'info';
  const containerRef = useFocusTrap<HTMLDivElement>({
    active: true,
    dismissible: isDismissible,
    onClose,
  });

  // ─── R99-δ: CARING MODE — warm safe-handoff note (pregnancy / lactation) ──
  // Rendered as a DEDICATED branch with fully-LITERAL Tailwind classes (NOT the
  // template-literal `bg-${accentColor}` path below). Reason (Operating Rules 1+3):
  // the 'info' → 'sky' template classes have never been emitted by a blocking guard
  // before, and Tailwind's scanner cannot see runtime-assembled class names — so
  // relying on them risks an UNSTYLED overlay (an R69-class invisible failure).
  // Literal class strings are always compiled. This branch is also intentionally
  // WARM (rose, Heart icon, no Ambulance/108) per Sir's "soft manner" directive —
  // it must read as a note of care, never as an alarm.
  // R99-ε (2026-05-30): SUPERVISED_HOLD (advanced liver/kidney/heart, active cancer,
  // transplant, severe insulin resistance) shares this warm, PIN-clearable branch with
  // CARING_MODE — same soft rose styling, Heart icon, no Ambulance/108, clinician-PIN
  // unlock. The guard's title/body/reasons/nextSteps are already localised upstream
  // (patientGuard.ts); only this component's chrome labels remain English (tracked for
  // a follow-up parity pass, same as CARING_MODE).
  if (guard.ruleId === 'CARING_MODE' || guard.ruleId === 'SUPERVISED_HOLD') {
    const submitPin = () => {
      if (verifyClinicianPin(pinInput)) {
        setCaringModeCleared();
        setPinError(false);
        setPinInput('');
        onCaringModeCleared?.();
      } else {
        setPinError(true);
      }
    };
    return (
      <div
        ref={containerRef}
        className="fixed inset-0 z-[9998] bg-red-950/80 backdrop-blur-sm overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="guard-title"
        aria-describedby="guard-body"
      >
        {/* R99-δ fix: centering lives on this inner wrapper, NOT the scroll
            container. `min-h-full` centers short notes but lets a tall note
            (long Telugu/Hindi/Kannada copy on a small phone) grow so its TOP —
            the Heart header + "A note of care" — stays reachable. Putting
            items-center on the overflow-y-auto element itself clips the top
            (verified: card 1099px > 812px viewport → header unreachable). */}
        <div className="flex min-h-full items-center justify-center p-4">
        <div className="bg-[#F7F3EC] max-w-xl w-full rounded-[20px] shadow-2xl border-2 border-red-200 overflow-hidden my-8 animate-fade-in">
          {/* Warm header — care, not alarm */}
          <div className="bg-red-500 text-white p-5 flex items-center gap-3">
            <Heart className="h-9 w-9 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs uppercase tracking-wide opacity-90">A note of care</p>
              <h2 id="guard-title" className="text-xl font-extrabold mt-0.5">
                {guard.title}
              </h2>
            </div>
          </div>

          <div id="guard-body" className="p-5 space-y-4 text-[#1A3D28]">
            <p className="text-sm leading-relaxed">{guard.body}</p>

            {guard.reasons.length > 0 && (
              <ul className="space-y-1.5 text-sm text-[#2D5A3D] list-disc pl-5">
                {guard.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            )}

            {guard.nextSteps.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-xs font-bold uppercase tracking-wide text-red-800 mb-2">
                  What you can do now
                </p>
                <ul className="space-y-1.5 text-sm text-red-900 list-decimal pl-5">
                  {guard.nextSteps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Clinic contact — warm; NO Ambulance/108 (this is not an emergency) */}
            <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-lg p-3">
              <p className="text-xs font-bold uppercase tracking-wide text-[#2D5A3D] mb-1.5">
                Talk to the clinic
              </p>
              <a
                href={`tel:+91${CLINIC_CONFIG.phoneNumbers[0]}`}
                className="flex items-center gap-2 font-semibold text-[#1A3D28] hover:underline text-sm"
              >
                <Phone className="h-4 w-4" /> Clinic: {CLINIC_CONFIG.phoneNumbers[0]}
              </a>
            </div>

            {/* Dismiss — keeps education / lessons read-only and open */}
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-lg font-bold text-base bg-red-600 hover:bg-red-700 text-white"
            >
              Continue reading &amp; learning
            </button>

            {/* Discreet clinician unlock — patients cannot self-clear by accident */}
            <div className="border-t border-[#EDE7D9] pt-3">
              {!pinPanelOpen ? (
                <button
                  type="button"
                  onClick={() => setPinPanelOpen(true)}
                  className="text-xs text-[#7A9A82] hover:text-[#2D5A3D] underline"
                >
                  For Dr. Srinivas — unlock this device
                </button>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#2D5A3D]">
                    Clinician clearance
                  </p>
                  <p className="text-xs text-[#7A9A82]">
                    Enter the clearance PIN to unlock the supervised program on this device.
                  </p>
                  <div className="flex gap-2">
                    <input
                      id="clinician-pin-input"
                      name="clinicianPin"
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      value={pinInput}
                      onChange={(e) => { setPinInput(e.target.value); setPinError(false); }}
                      onKeyDown={(e) => { if (e.key === 'Enter') submitPin(); }}
                      placeholder="PIN"
                      aria-label="Clinician clearance PIN"
                      className="ui-input flex-1 text-sm"
                    />
                    <button
                      type="button"
                      onClick={submitPin}
                      className="px-4 py-2 rounded-lg font-bold text-sm bg-[#2D5A3D] hover:bg-[#1A3D28] text-white inline-flex items-center gap-1.5 shrink-0"
                    >
                      <KeyRound className="h-4 w-4" /> Unlock
                    </button>
                  </div>
                  {pinError && (
                    <p className="text-xs font-semibold text-red-700" role="alert">
                      That PIN didn’t match. Please try again.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 z-[9998] bg-${accentColor}-950/95 backdrop-blur-sm overflow-y-auto`}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="guard-title"
      aria-describedby="guard-body"
    >
      {/* R99-δ fix: see caring-mode branch above — centering on an inner
          min-h-full wrapper keeps a tall overlay's top reachable instead of
          clipping it (the overflow-y-auto + items-center trap). */}
      <div className="flex min-h-full items-center justify-center p-4">
      <div className={`bg-[#F7F3EC] max-w-xl w-full rounded-[20px] shadow-2xl border-4 border-${accentColor}-600 overflow-hidden my-8 animate-fade-in`}>
        {/* Header */}
        <div className={`bg-${accentColor}-600 text-white p-5 flex items-center gap-3`}>
          <Icon className="h-10 w-10 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-xs uppercase tracking-wide opacity-90">
              {guard.severity === 'critical' ? 'Plan blocked for safety' : 'Care advisory'}
            </p>
            <h2 id="guard-title" className="text-xl font-extrabold mt-0.5">
              {guard.title}
            </h2>
          </div>
        </div>

        {/* Body — R97-F: multilingual safety prefix from centralized utils/multilingualSafety */}
        <div id="guard-body" className="p-5 space-y-4 text-[#1A3D28]">
          {guard.severity === 'critical' && SAFETY_PREFIX[readPatientLanguage()] && (
            <p
              className="text-sm leading-relaxed font-bold text-red-700 bg-red-50 border-2 border-red-300 rounded-lg p-3 whitespace-pre-line"
              lang={readPatientLanguage()}
              role="alert"
            >
              {SAFETY_PREFIX[readPatientLanguage()].trim()}
            </p>
          )}
          <p className="text-sm leading-relaxed">
            {guard.body}
          </p>

          {/* Reasons */}
          {guard.reasons.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#2D5A3D] mb-2">
                Why this matters
              </p>
              <ul className="space-y-1.5 text-sm text-[#2D5A3D] list-disc pl-5">
                {guard.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Next steps */}
          {guard.nextSteps.length > 0 && (
            <div className={`bg-${accentColor}-50 border border-${accentColor}-200 rounded-lg p-3`}>
              <p className={`text-xs font-bold uppercase tracking-wide text-${accentColor}-800 mb-2`}>
                Recommended next steps
              </p>
              <ul className={`space-y-1.5 text-sm text-${accentColor}-900 list-decimal pl-5`}>
                {guard.nextSteps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Emergency contacts */}
          <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-lg p-3 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wide text-[#2D5A3D]">
              Need help now?
            </p>
            <div className="flex flex-col gap-1 text-sm">
              <a
                href="tel:108"
                className="flex items-center gap-2 font-bold text-[#1A3D28] hover:underline"
              >
                <Phone className="h-4 w-4" /> Ambulance (India): 108
              </a>
              {/* R63b: removed doctor personal-name. Phone tel: retained — safety-critical. */}
              <a
                href={`tel:+91${CLINIC_CONFIG.phoneNumbers[0]}`}
                className="flex items-center gap-2 font-semibold text-[#2D5A3D] hover:underline"
              >
                <Phone className="h-4 w-4" /> Clinic: {CLINIC_CONFIG.phoneNumbers[0]}
              </a>
            </div>
          </div>

          {/* Override (only when available) */}
          {guard.overrideAvailable && onOverride && (
            <div className="border-t border-[#EDE7D9] pt-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wide text-[#2D5A3D]">
                Override (only with physician approval)
              </p>
              <label htmlFor="guard-doctor-consent" className="flex items-start gap-2 cursor-pointer">
                <input
                  id="guard-doctor-consent"
                  name="doctorConsent"
                  type="checkbox"
                  checked={doctorConsentChecked}
                  onChange={e => setDoctorConsentChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 cursor-pointer accent-[#C9963A]"
                />
                <span className="text-xs text-[#2D5A3D] leading-snug">
                  My physician has reviewed my situation and explicitly approved
                  me to follow this protocol with their supervision.
                </span>
              </label>
              <label htmlFor="guard-acknowledge-risk" className="flex items-start gap-2 cursor-pointer">
                <input
                  id="guard-acknowledge-risk"
                  name="acknowledgeRisk"
                  type="checkbox"
                  checked={iAcknowledgeChecked}
                  onChange={e => setIAcknowledgeChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 cursor-pointer accent-[#C9963A]"
                />
                <span className="text-xs text-[#2D5A3D] leading-snug">
                  I understand the clinical risks listed above and accept
                  responsibility for proceeding.
                </span>
              </label>
              <button
                type="button"
                disabled={!doctorConsentChecked || !iAcknowledgeChecked}
                onClick={onOverride}
                className={`w-full py-2.5 rounded-lg font-bold text-sm transition-colors ${
                  doctorConsentChecked && iAcknowledgeChecked
                    ? 'bg-[#C9963A] hover:bg-[#A07830] text-white'
                    : 'bg-[#EDE7D9] text-[#8AA08F] cursor-not-allowed'
                }`}
              >
                Continue with physician oversight
              </button>
            </div>
          )}

          {/* Close */}
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-lg font-bold text-base bg-[#1A3D28] hover:bg-[#0F2A1C] text-white"
          >
            Go back
          </button>
        </div>
      </div>
      </div>
    </div>
  );
};

export default GuardBlockOverlay;

