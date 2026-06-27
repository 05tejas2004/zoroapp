import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// BottomSheet — iOS/Android-style modal sheet that slides up from bottom.
// Features: backdrop blur, drag handle, swipe-down dismiss, ESC, body scroll lock.
// ─────────────────────────────────────────────────────────────────────────────

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  /** Optional accent color for the title bar (hex) */
  accentColor?: string;
  children: React.ReactNode;
  /** Optional max width override (default max-w-2xl) */
  maxWidth?: string;
}

const BottomSheet: React.FC<BottomSheetProps> = ({
  open, onClose, title, subtitle, accentColor, children, maxWidth = 'max-w-2xl',
}) => {
  const sheetRef = useRef<HTMLDivElement>(null);
  const startYRef = useRef<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [isClosing, setIsClosing] = useState(false);

  // Body scroll lock + ESC handler
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') handleClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
      setDragOffset(0);
    }, 250);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    startYRef.current = e.touches[0].clientY;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (startYRef.current === null) return;
    const dy = e.touches[0].clientY - startYRef.current;
    if (dy > 0) setDragOffset(dy);
  };
  const onTouchEnd = () => {
    if (dragOffset > 100) {
      handleClose();
    } else {
      setDragOffset(0);
    }
    startYRef.current = null;
  };

  if (!open && !isClosing) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-200 ${
          isClosing ? 'opacity-0' : 'opacity-100'
        }`}
        style={{ animation: !isClosing ? 'sheet-fade-in 0.2s ease-out' : undefined }}
      />

      {/* Sheet */}
      <div
        ref={sheetRef}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className={`relative w-full ${maxWidth} bg-[#F7F3EC] rounded-t-[20px] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden`}
        style={{
          animation: isClosing ? 'sheet-slide-down 0.25s cubic-bezier(0.4, 0, 1, 1)' : 'sheet-slide-up 0.32s cubic-bezier(0.32, 0.72, 0, 1)',
          transform: `translateY(${dragOffset}px)`,
          transition: startYRef.current === null && dragOffset > 0 ? 'transform 0.2s ease-out' : undefined,
        }}
      >
        {/* Drag handle — premium tinted band that picks up accentColor */}
        <div
          className="pt-2 pb-1 flex justify-center shrink-0"
          style={accentColor ? { background: `linear-gradient(to bottom, ${accentColor}10, transparent)` } : { background: 'linear-gradient(to bottom, #F7F3EC, transparent)' }}
        >
          <button
            onClick={handleClose}
            aria-label="Close sheet"
            className="w-12 h-1.5 rounded-full hover:opacity-80 transition-opacity cursor-grab active:cursor-grabbing"
            style={{ background: accentColor || '#EDE7D9' }}
          />
        </div>

        {/* Header — Sir's UX (2026-05-22): premium gradient + accent-tinted icon chip */}
        {(title || subtitle) && (
          <div
            className="px-5 py-3.5 border-b flex items-center justify-between gap-3 shrink-0 relative overflow-hidden"
            style={{
              background: accentColor
                ? `linear-gradient(135deg, ${accentColor}18 0%, #ffffff 60%, ${accentColor}10 100%)`
                : 'linear-gradient(135deg, #F7F3EC 0%, #ffffff 60%, #F7F3EC 100%)',
              borderBottomColor: accentColor ? `${accentColor}30` : '#EDE7D9',
            }}
          >
            {/* Decorative blur */}
            {accentColor && (
              <div
                className="absolute -top-6 -right-4 w-28 h-28 rounded-full blur-2xl pointer-events-none"
                style={{ background: `radial-gradient(circle, ${accentColor}40 0%, transparent 70%)` }}
              />
            )}
            <div className="min-w-0 flex-1 relative">
              {title && (
                <h2 className="text-base font-bold tracking-tight truncate" style={{ color: accentColor || '#1A1A1A' }}>
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-xs text-[#7A7A7A] truncate">{subtitle}</p>
              )}
            </div>
            <button
              onClick={handleClose}
              aria-label="Close"
              className="h-9 w-9 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white border shadow-sm flex items-center justify-center transition-all hover:scale-105 shrink-0 relative"
              style={{ borderColor: accentColor ? `${accentColor}40` : '#EDE7D9' }}
            >
              <X className="h-4 w-4" style={{ color: accentColor || '#4A4A4A' }} />
            </button>
          </div>
        )}

        {/* Scrollable content — safe-area-aware bottom padding */}
        <div
          className="flex-1 overflow-y-auto overscroll-contain p-4"
          style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
        >
          {children}
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes sheet-slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes sheet-slide-down {
          from { transform: translateY(0); }
          to { transform: translateY(100%); }
        }
        @keyframes sheet-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default BottomSheet;
