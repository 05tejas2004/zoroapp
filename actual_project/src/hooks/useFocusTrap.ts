// ─────────────────────────────────────────────────────────────────────────────
// useFocusTrap.ts — Patch R62 (2026-05-27) — Round 36 M7 fix
//                 + Patch R63 (2026-05-27) — Round 37b F6.1/F6.2/F6.4 fixes
//
// Implements WCAG 2.1 SC 2.1.2 (No Keyboard Trap) AND SC 2.4.3 (Focus Order)
// for modal overlays. Three behaviors:
//
//   1. On open: focus first focusable element inside the modal
//   2. While open: Tab cycles forward, Shift+Tab cycles backward
//   3. On close: focus returns to the element that opened the modal
//   4. Escape closes if isDismissible (HyperkalemiaERAlert may NOT be
//      dismissible for clinical-safety reasons)
//
// USAGE:
//   const containerRef = useFocusTrap({ active: isOpen, dismissible: true, onClose });
//   return <div ref={containerRef} role="dialog" aria-modal="true">...</div>
//
// SAFETY:
//   • Saves previous focus on activation; restores on deactivation
//   • Idempotent — calling with active=false is no-op
//   • Cleans up event listeners on unmount
//   • No-op in non-browser environments (SSR safe)
//
// R63 F6.1: Added document.body.contains(restoreTarget) guard before refocus —
//   prevents "Failed to execute 'focus'" if the opener element was removed from
//   the DOM while the modal was open (e.g., overlay triggered by background
//   HyperkalemiaAlert unmounting the trigger).
//
// R63 F6.2: Replaced 50ms setTimeout for initial focus with requestAnimationFrame
//   + retry loop (up to 3 frames). rAF ensures we wait until the browser has
//   painted the modal. 50ms was arbitrary; rAF is semantically "after next paint".
//   A second attempt via a 50ms setTimeout handles React batch-flushed portals
//   that resolve focusable elements slightly after first paint.
//
// R63 F6.4: restoreTarget fallback → document.body when neither restoreFocusTo
//   nor previousFocusRef.current is available (e.g. auto-triggered overlays like
//   HyperkalemiaERAlert that fire without a user gesture).
//
// APPLIED TO (R62 wiring):
//   • components/GuardBlockOverlay.tsx (dismissible if severity === 'warning' || 'info')
//   • components/HyperkalemiaERAlert.tsx (NOT dismissible — ER scenario)
//   • components/SlipRecoveryModal.tsx (dismissible)
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useRef, type RefObject } from 'react';

export  interface UseFocusTrapOptions {
  /** Whether the trap is active. Set false to disable. */
  active: boolean;
  /** Whether Escape key should call onClose. Default true. */
  dismissible?: boolean;
  /** Called when Escape pressed (only if dismissible). */
  onClose?: () => void;
  /**
   * Optional: element to restore focus to on dismiss.
   * If not provided, focus restores to the previously focused element (auto-saved).
   * NOTE: Currently no consumer passes this prop. Reserved for future programmatic overlays
   * where the opener element may have unmounted by the time the overlay dismisses.
   */
  restoreFocusTo?: HTMLElement | null;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(', ');

export function useFocusTrap<T extends HTMLElement = HTMLDivElement>(
  options: UseFocusTrapOptions,
): RefObject<T> {
  const containerRef = useRef<T>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const { active, dismissible = true, onClose, restoreFocusTo } = options;

  useEffect(() => {
    if (!active) return;
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    // Save current focus so we can restore on close
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    // R63 F6.2: Replace 50ms arbitrary timeout with requestAnimationFrame + retry.
    // rAF fires after the browser has painted the modal. A second attempt via a
    // 50ms setTimeout catches React portals whose focusable children resolve
    // slightly after the first paint (async Suspense boundaries, lazy imports).
    let rafId: number;
    let retryTimer: ReturnType<typeof setTimeout>;
    let focusAttempted = false;

    function attemptFocus(isFallback = false) {
      const container = containerRef.current;
      if (!container) return;

      // Visible + enabled focusables only
      const focusables: HTMLElement[] = [];
      container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR).forEach((el) => {
        if (!el.hasAttribute('disabled') && el.offsetParent !== null) {
          focusables.push(el);
        }
      });

      // R64 H1: Zero-focusable-children fallback — if no focusable children exist,
      // focus the container itself (which must have tabIndex={-1} to work programmatically).
      if (focusables.length === 0) {
        const el = container as HTMLElement;
        if (typeof el.focus === 'function') {
          try {
            container.setAttribute('tabindex', '-1');
            el.focus();
          } catch { /* ignore */ }
          focusAttempted = true;
        }
        return;
      }

      const first = focusables[0];
      if (first) {
        try { first.focus(); } catch { /* ignore */ }
        focusAttempted = true;
      } else if (isFallback && !focusAttempted) {
        // No focusable element found after two attempts — focus the container
        // itself so Tab at least works from a known location.
        try {
          container.setAttribute('tabindex', '-1');
          container.focus();
        } catch { /* ignore */ }
      }
    }

    // First attempt: after next browser paint
    rafId = requestAnimationFrame(() => {
      if (!containerRef.current) return;
      attemptFocus(false);
      if (!focusAttempted) {
        // Second attempt: 50ms later for portal/Suspense-resolved children
        retryTimer = setTimeout(() => {
          if (!containerRef.current) return;
          attemptFocus(true);
        }, 50);
      }
    });

    function handleKeyDown(e: KeyboardEvent) {
      const container = containerRef.current;
      if (!container) return;

      if (e.key === 'Escape' && dismissible && onClose) {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key !== 'Tab') return;

      // Imperative iteration — NodeList -> filtered HTMLElement[]. Direct
      // Array.from + .filter() chain occasionally widens to unknown[] under
      // the project's restrictive tsconfig "types: [node]" setup.
      const focusables: HTMLElement[] = [];
      container
        .querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        .forEach((el) => {
          if (!el.hasAttribute('disabled') && el.offsetParent !== null) {
            focusables.push(el);
          }
        });

      if (focusables.length === 0) {
        // No focusables — prevent escaping the modal via Tab
        e.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const currentActive = document.activeElement as HTMLElement | null;

      if (e.shiftKey && currentActive === first) {
        e.preventDefault();
        try { last.focus(); } catch { /* ignore */ }
      } else if (!e.shiftKey && currentActive === last) {
        e.preventDefault();
        try { first.focus(); } catch { /* ignore */ }
      } else if (currentActive && !container.contains(currentActive)) {
        // Focus escaped the container (e.g., external Tab) — bring back
        e.preventDefault();
        try { first.focus(); } catch { /* ignore */ }
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(retryTimer);
      document.removeEventListener('keydown', handleKeyDown);

      // Restore focus to whatever was focused before open (or explicit override).
      // R63 F6.1: document.body.contains() guard — the opener element may have
      //   been removed from the DOM while the modal was open (e.g., a list item
      //   that got filtered out, or an auto-triggered overlay whose trigger was
      //   unmounted). Calling .focus() on a detached element throws in some
      //   browsers; document.body.contains() safely tests for attachment.
      // R63 F6.4: fallback → document.body when no restore target is available
      //   (auto-triggered overlays like HyperkalemiaERAlert that fire without a
      //   user gesture have no meaningful "opener" to return focus to).
      const candidate = restoreFocusTo ?? previousFocusRef.current;
      const restoreTarget =
        candidate && document.body.contains(candidate)
          ? candidate
          : (document.body as HTMLElement);

      if (typeof restoreTarget.focus === 'function') {
        // Small delay so React unmount finishes before refocus
        setTimeout(() => {
          try { restoreTarget.focus(); } catch { /* ignore — element may be gone */ }
        }, 10);
      }
    };
  }, [active, dismissible, onClose, restoreFocusTo]);

  return containerRef;
}

export default useFocusTrap;
