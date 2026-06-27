import React from 'react';
import { Search } from 'lucide-react';

interface ChatFabProps {
  onOpen: () => void;
  hidden?: boolean;
}

// Floating bottom-right "Ask Anything" button with subtle pulse animation.
// Sir's directive (2026-05-21 Cat B): Re-targeted from deleted Chatbot →
// LocalFAQSearch (the new local search over 50 research lessons, no AI).
// Icon updated from MessageCircle → Search to reflect new purpose.
// Patch R35 (2026-05-25) — Lifted FAB above bottom tab bar (80→92px) so
// it does NOT visually overlap with the center +Add button when on
// narrow screens. Also pushed pulse animation hue slightly cooler so
// it doesn't compete with the primary blue +Add FAB.
const ChatFab: React.FC<ChatFabProps> = ({ onOpen, hidden }) => {
  if (hidden) return null;
  return (
    <button
      onClick={onOpen}
      className="fixed right-4 z-40 w-[52px] h-[52px] rounded-full bg-[#2D5A3D] text-white grid place-items-center shadow-lg active:scale-95 transition"
      style={{ bottom: 92 }}
      aria-label="Ask anything — search 50 research lessons"
    >
      <span
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{ animation: 'fab-pulse 2.4s ease-out infinite' }}
      />
      <Search className="h-[22px] w-[22px] relative" strokeWidth={2.2} />
      <style>{`
        @keyframes fab-pulse {
          0%   { box-shadow: 0 0 0 0 rgba(124, 58, 237, 0.35); }
          70%  { box-shadow: 0 0 0 14px rgba(124, 58, 237, 0); }
          100% { box-shadow: 0 0 0 0 rgba(124, 58, 237, 0); }
        }
      `}</style>
    </button>
  );
};

export default ChatFab;
