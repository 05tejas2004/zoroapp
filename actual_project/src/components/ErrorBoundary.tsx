// ─────────────────────────────────────────────────────────────────────────────
// ErrorBoundary.tsx — Patch R62 (2026-05-27) — Round 36 M6 fix
//                   + Patch R63 (2026-05-27) — Round 37b F5.1/F5.2/F5.3/F5.4 fixes
//
// Class component that catches JS errors in its child tree and renders a
// friendly recovery UI instead of the white-screen-of-death.
//
// WHY: Three critical paths can throw and take down the entire React tree:
//   1. generateLocalDietPlan() — bad lab data, NaN macros, corrupted storage
//   2. LabReportIntake OCR — image processing / regex failures
//   3. BarcodeScanner — OpenFoodFacts network errors
//   4. ChipMealLogger — meal analysis throwing on edge-case input
//
// Without a boundary, ANY of these crash the whole app. Patient loses access
// to ALL data — including the Settings → Export → Erase flow that DPDPA
// requires to be reliably accessible.
//
// PRIVACY (R63 F5.1 fix):
//   • Error message + safe component stack saved to zoro:errorLog (capped at 20
//     entries and 10 KB total)
//   • componentStack: ONLY component names extracted (no file paths, no props)
//     — React 19 debug builds can embed prop values in stacks; we strip them
//   • NO PHI is captured (don't log userData)
//   • NO network transmission (Light v1 mandate)
//   • errorLog is auto-pruned and never auto-exported
//
// R63 F5.2: "react" added to tsconfig types → declare hacks no longer needed.
// R63 F5.4: Removed setState({hasError:false}) before reload() — useless (page
//            reloads immediately) and causes a spurious render flash.
// R63 F5.3: Added 10 KB byte cap on errorLog localStorage entry.
//
// ACCESSIBILITY:
//   • role="alert" on the recovery card
//   • Reload button is keyboard-focusable + has min-h-[44px]
//   • Emergency contact tel: link surfaces Dr. Srinivas's phone
// ─────────────────────────────────────────────────────────────────────────────

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCcw, Phone } from 'lucide-react';
import { CLINIC_CONFIG } from '../data/clinicConfig';

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Custom fallback UI. If omitted, default recovery card is used. */
  fallback?: ReactNode;
  /** Optional callback fired on error (e.g., for telemetry — none in Light v1) */
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  /** Optional label for the error context (e.g., "Diet plan") — shown in UI */
  contextLabel?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

const ERROR_LOG_KEY = 'zoro:errorLog';
const ERROR_LOG_MAX = 20;
const ERROR_LOG_MAX_BYTES = 10 * 1024; // 10 KB hard cap

/**
 * R63 F5.1: Extract only component names from React componentStack.
 * React 19 debug builds can include prop values and file paths — strip all of
 * that. Result is something like "SlipRecoveryModal > Dashboard > App".
 */
function sanitizeComponentStack(raw: string): string {
  return raw
    .split('\n')
    .slice(0, 8) // cap at 8 frames
    .map((line) => {
      // e.g. "    at ComponentName (http://localhost:5173/...)" → "ComponentName"
      const match = /at\s+([A-Za-z$.][A-Za-z0-9$.]*)/u.exec(line);
      return match ? match[1] : '';
    })
    .filter(Boolean)
    .join(' > ')
    .slice(0, 200);
}

function safeAppendErrorLog(error: Error, info: ErrorInfo, contextLabel?: string): void {
  try {
    const raw = localStorage.getItem(ERROR_LOG_KEY);
    const log: Array<{
      time: number;
      message: string;
      stack?: string;
      componentStack?: string;
      context?: string;
    }> = raw ? JSON.parse(raw) : [];

    log.push({
      time: Date.now(),
      message: String(error?.message ?? 'Unknown error').slice(0, 500),
      // Strip file:// / http:// paths from JS stack to reduce PHI surface area
      stack: String(error?.stack ?? '').replace(/(?:blob:)?https?:\/\/[^\s)]+/g, '[url]').slice(0, 1000),
      // R63 F5.1: sanitize — only component names, no props or file paths
      componentStack: info?.componentStack
        ? sanitizeComponentStack(String(info.componentStack))
        : undefined,
      context: contextLabel,
    });

    // Keep only most recent ERROR_LOG_MAX entries
    const trimmed = log.slice(-ERROR_LOG_MAX);
    const serialized = JSON.stringify(trimmed);

    // R63 F5.3: 10 KB hard cap — if still over after slice, drop oldest entries
    if (serialized.length > ERROR_LOG_MAX_BYTES) {
      const pruned = trimmed.slice(-5);
      localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(pruned));
    } else {
      localStorage.setItem(ERROR_LOG_KEY, serialized);
    }
  } catch {
    // Swallow — if localStorage is full or unavailable, skip telemetry
  }
}

function safeTelHref(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `tel:+91${digits}`;
  return `tel:${digits}`;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  // Explicit field declarations — required under this project's tsconfig.
  // React 19 bundles its own types but @types/react is NOT installed; the
  // tsconfig `types: ["node"]` excludes auto-loading React class instance
  // shapes. `declare` tells TS the field is provided by the parent Component
  // at runtime without emitting a synthesized field.
  //
  // R63 F5.2 note: tsconfig types:["react"] would require @types/react package
  // which is NOT installed in this React 19 project. The declare approach is the
  // correct workaround for React 19 + types:["node"] + class component pattern.
  declare readonly props: Readonly<ErrorBoundaryProps>;
  state: ErrorBoundaryState = { hasError: false, error: null };
  declare setState: <K extends keyof ErrorBoundaryState>(
    state:
      | Pick<ErrorBoundaryState, K>
      | ErrorBoundaryState
      | ((prev: Readonly<ErrorBoundaryState>) => Pick<ErrorBoundaryState, K> | ErrorBoundaryState | null),
    callback?: () => void,
  ) => void;

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('[ErrorBoundary]', this.props.contextLabel ?? '(unlabeled)', error, errorInfo);
    }
    safeAppendErrorLog(error, errorInfo, this.props.contextLabel);
    try {
      this.props.onError?.(error, errorInfo);
    } catch {
      // Don't let onError throw cascade
    }
  }

  handleReload = (): void => {
    // R63 F5.4: removed setState before reload() — the page is about to reload
    // immediately so resetting state first just causes a spurious render flash
    // where the broken child briefly re-mounts. Reload alone is sufficient.
    try {
      window.location.reload();
    } catch {
      // ignore
    }
  };

  handleDismiss = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;

    if (this.props.fallback) return this.props.fallback;

    const phone = CLINIC_CONFIG.phoneNumbers[0];
    const ctx = this.props.contextLabel ?? 'app';

    return (
      <div
        role="alert"
        aria-live="assertive"
        className="m-4 p-5 rounded-[20px] border-2 border-red-300 bg-red-50 max-w-md mx-auto"
      >
        <div className="flex items-start gap-3">
          <div
            className="w-11 h-11 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-red-900 text-[15px] leading-tight">
              Something went wrong in {ctx}
            </h2>
            <p className="text-[12.5px] text-red-800 mt-1">
              Your data is safe — it is stored on this device and is not lost.
              Try reloading the app. If the problem continues, call the clinic
              for support.
            </p>
            {/* R63b: removed doctor personal-name from copy — clinic phone below
                covers the functional contact need. */}
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={this.handleReload}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-red-600 text-white text-[13px] font-semibold hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 min-h-[44px]"
          >
            <RefreshCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reload app</span>
          </button>
          {phone && (
            <a
              href={safeTelHref(phone)}
              // R63b: aria-label uses generic "Clinic" instead of doctor personal-name
              aria-label={`Call clinic at ${phone}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#F7F3EC] border border-red-300 text-red-800 text-[13px] font-semibold hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 min-h-[44px]"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>{phone}</span>
            </a>
          )}
        </div>

        {import.meta.env.DEV && this.state.error && (
          <details className="mt-3 text-[11px] text-red-700">
            <summary className="cursor-pointer font-mono">Dev: error details</summary>
            <pre className="mt-1 whitespace-pre-wrap break-words">
              {this.state.error.message}
            </pre>
          </details>
        )}
      </div>
    );
  }
}

export default ErrorBoundary;
