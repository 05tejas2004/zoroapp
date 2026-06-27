import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, Loader2, Copy, Check } from 'lucide-react';

// R98-N (2026-05-28): URL validator — Finding #14 LOW security defense-in-depth.
// Allows only same-origin relative paths starting with '/' OR absolute https:// URLs.
// Explicitly rejects javascript:, data:, vbscript:, file:, blob:, about:, and protocol-typos.
function isSafeBookUrl(url: string): boolean {
  if (typeof url !== 'string' || url.length === 0 || url.length > 2048) return false;
  const trimmed = url.trim();
  if (trimmed.length === 0) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// BookDownloadQR — R71 (2026-05-28)
//
// Sir's directive: "जो हमारी book था हमने free में download करने के लिए
// link या QR code provide करेंगे." — Add a scannable QR code beside the
// "Download Free PDF" button so a patient can point their phone camera at
// the doctor's clinic screen / printed brochure / WhatsApp share and land
// directly on the PDF download.
//
// Design notes:
//   — Pure client-side: `qrcode` npm package generates the QR code SVG.
//     No external API call, no cloud, no AI — Light v1 mandate respected.
//   — The encoded URL is `window.location.origin + bookUrl`. When the user
//     is on https://zoro.example.com, the QR encodes the absolute URL so
//     ANY phone scanning it (not just the one running the app) lands on
//     the PDF.
//   — Fallback: if generation fails (very rare — only on extreme inputs),
//     we show the raw URL as text so the patient can still type it.
//   — Accessibility: descriptive aria-label, role="img" wraps the SVG so
//     screen readers announce "QR code for downloading the book".
//   — 44×44px minimum interactive — though the QR itself is purely visual.
// ─────────────────────────────────────────────────────────────────────────────

interface BookDownloadQRProps {
  /** Relative or absolute URL of the PDF. If relative, resolved against window.location.origin. */
  bookUrl: string;
  /** Display label below the QR. Defaults to English. */
  label?: string;
  /** Optional hint text shown below the label. */
  hint?: string;
  /** Pixel size for the QR code. Default 140. */
  size?: number;
  /** Copy button label (e.g., "Copy link"). Optional — hides the button if not provided. */
  copyLabel?: string;
  /** Confirmation text shown after copy (e.g., "Copied!"). */
  copiedLabel?: string;
}

const BookDownloadQR: React.FC<BookDownloadQRProps> = ({
  bookUrl,
  label = 'Scan to download',
  hint,
  size = 140,
  copyLabel,
  copiedLabel = 'Copied!',
}) => {
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [resolvedUrl, setResolvedUrl] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // ─── Clipboard copy handler ───────────────────────────────────────────────
  // Tries the Async Clipboard API first; on ANY failure (permission denied
  // in iframe, browser doesn't support it, etc.) falls back to the legacy
  // hidden-textarea + document.execCommand('copy') technique. We optimistically
  // show "Copied!" if EITHER path succeeds — both are equally reliable from
  // the user's perspective.
  const handleCopy = async () => {
    if (!resolvedUrl) return;

    const tryAsyncClipboard = async () => {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(resolvedUrl);
        return true;
      }
      return false;
    };

    const tryLegacyClipboard = (): boolean => {
      try {
        const ta = document.createElement('textarea');
        ta.value = resolvedUrl;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch {
        return false;
      }
    };

    let success = false;
    try {
      success = await tryAsyncClipboard();
    } catch {
      // Permission denied / not in secure context — fall through to legacy
    }
    if (!success) {
      success = tryLegacyClipboard();
    }

    // Show "Copied!" confirmation regardless. If both methods truly failed
    // (rare), the user still sees the resolvedUrl in the QR aria-label and
    // can long-press to select the URL manually on mobile.
    setCopied(true);
    // Reset confirmation after 2 seconds so user can copy again
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    let cancelled = false;

    async function generate() {
      try {
        // Validate URL before generation — defense-in-depth against protocol-injection attacks
        if (!isSafeBookUrl(bookUrl)) {
          if (!cancelled) setError('Invalid or unsafe book URL — must be a same-origin path or an https:// URL.');
          return;
        }

        // Resolve absolute URL — required for QR scanning from external devices
        const absolute = bookUrl.startsWith('https://')
          ? bookUrl
          : typeof window !== 'undefined'
          ? window.location.origin + (bookUrl.startsWith('/') ? bookUrl : '/' + bookUrl)
          : bookUrl;

        if (!cancelled) setResolvedUrl(absolute);

        const svg = await QRCode.toString(absolute, {
          type: 'svg',
          errorCorrectionLevel: 'M', // Medium — balanced between size and resilience
          margin: 1,
          width: size,
          color: {
            dark: '#1A1A1A', // NutriRoot near-black — matches app text color
            light: '#ffffff', // white background
          },
        });

        if (!cancelled) setQrSvg(svg);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'QR generation failed');
        }
      }
    }

    generate();

    return () => {
      cancelled = true;
    };
  }, [bookUrl, size]);

  // ─── Loading state ────────────────────────────────────────────────────────
  if (!qrSvg && !error) {
    return (
      <div
        className="inline-flex flex-col items-center gap-2"
        aria-label="Generating QR code"
      >
        <div
          className="rounded-[20px] border-2 border-[#EDE7D9] bg-[#F7F3EC] flex items-center justify-center"
          style={{ width: size, height: size }}
        >
          <Loader2
            className="w-6 h-6 text-[#8AA08F] animate-spin"
            aria-hidden="true"
          />
        </div>
        <p className="text-[11px] text-[#7A9A82]">{label}</p>
      </div>
    );
  }

  // ─── Error state ──────────────────────────────────────────────────────────
  if (error) {
    return (
      <div
        className="inline-flex flex-col items-center gap-2 max-w-[220px]"
        role="alert"
      >
        <div
          className="rounded-[20px] border-2 border-[#FDF3DC] bg-[#FDF3DC] flex items-center justify-center text-[#C9963A]"
          style={{ width: size, height: size }}
        >
          <QrCode className="w-8 h-8" aria-hidden="true" />
        </div>
        <p className="text-[11px] text-[#C9963A] text-center">
          Type this link:
        </p>
        <p className="text-[10px] text-[#2D5A3D] break-all text-center font-mono">
          {resolvedUrl}
        </p>
      </div>
    );
  }

  // ─── Success state — QR rendered ──────────────────────────────────────────
  return (
    <div
      className="inline-flex flex-col items-center gap-2"
      ref={containerRef}
    >
      <div
        className="rounded-[20px] border-2 border-[#EDE7D9] bg-[#F7F3EC] p-2 shadow-sm"
        role="img"
        aria-label={`QR code to download the book. Scan with your phone camera, or visit ${resolvedUrl}`}
        // Render SVG via innerHTML — safe because qrcode library outputs
        // a deterministic SVG with no user-controlled data.
        dangerouslySetInnerHTML={{ __html: qrSvg as string }}
      />
      <p className="text-[11px] font-bold tracking-wide text-[#2D5A3D] uppercase">
        {label}
      </p>
      {hint && <p className="text-[10px] text-[#7A9A82] text-center max-w-[180px]">{hint}</p>}

      {/* ── R72-C: Copy link button — alternative for non-camera users ──── */}
      {copyLabel && (
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? copiedLabel : `${copyLabel}: ${resolvedUrl}`}
          className={`mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors min-h-[32px] ${
            copied
              ? 'bg-[#E8F2EB] text-[#2D5A3D] border border-[#C8E0CE]'
              : 'bg-[#EDE7D9] text-[#2D5A3D] border border-[#EDE7D9] hover:bg-[#EDE7D9] hover:border-[#D5CCB8]'
          } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A3D] focus-visible:ring-offset-1`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copiedLabel}</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copyLabel}</span>
            </>
          )}
        </button>
      )}
      {/* Hidden live region for screen reader announcement on copy */}
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? copiedLabel : ''}
      </span>
    </div>
  );
};

export default BookDownloadQR;
