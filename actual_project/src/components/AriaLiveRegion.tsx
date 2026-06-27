// ─────────────────────────────────────────────────────────────────────────────
// AriaLiveRegion.tsx — Patch R61 (2026-05-27) — Round 36 H6 fix
//
// Reusable screen-reader announcement region. Renders an off-screen container
// (visually hidden via .sr-only) with aria-live + aria-atomic so assistive
// tech announces the latest message whenever it changes.
//
// Usage:
//   const [msg, setMsg] = useState<string>('');
//   useEffect(() => {
//     if (planReady) setMsg('Your personalized diet plan is ready.');
//     const t = setTimeout(() => setMsg(''), 5000);
//     return () => clearTimeout(t);
//   }, [planReady]);
//   <AriaLiveRegion politeness="assertive" message={msg} />
//
// Politeness:
//   - "polite"    — announce when SR is idle (default; meal log success, OCR progress)
//   - "assertive" — interrupt current SR speech (plan ready, error, emergency)
//
// WCAG: SC 4.1.3 Status Messages. Without this, dynamic content updates are
// silent for screen-reader users — they don't know the plan generated, the
// meal was logged, the fasting stage changed, or the streak milestone fired.
// ─────────────────────────────────────────────────────────────────────────────

import React from 'react';

interface AriaLiveRegionProps {
  /** The text to announce. Set to empty string to clear. */
  message: string;
  /** "polite" (queue) or "assertive" (interrupt). Default "polite". */
  politeness?: 'polite' | 'assertive';
  /** Extra ARIA hint that the whole region's content should be read. Default true. */
  atomic?: boolean;
}

const AriaLiveRegion: React.FC<AriaLiveRegionProps> = ({
  message,
  politeness = 'polite',
  atomic = true,
}) => {
  return (
    <div
      aria-live={politeness}
      aria-atomic={atomic}
      className="sr-only"
      // role="status" or "alert" depending on politeness — SR-compatible mapping
      role={politeness === 'assertive' ? 'alert' : 'status'}
    >
      {message}
    </div>
  );
};

export default AriaLiveRegion;
