import React from 'react';
import { HealthTopic } from '../data/healthTopics';
import { X, BookOpen, ChevronRight } from 'lucide-react';

interface TopicModalProps {
  topic: HealthTopic;
  onClose: () => void;
}

// R104+ (2026-06-02) — Rule 12 retrofit: full 4-lang support.
// Replaces isHindiUser pattern with proper getCurrentLang() resolver.
type Lang = 'en' | 'hi' | 'te' | 'kn';
const getCurrentLang = (): Lang => {
  if (typeof window === 'undefined') return 'en';
  const stored = localStorage.getItem('zoro_language');
  return (stored === 'hi' || stored === 'te' || stored === 'kn') ? (stored as Lang) : 'en';
};

const UI_LABELS: Record<Lang, { healthTopic: string; gotIt: string }> = {
  en: { healthTopic: 'Health Topic', gotIt: 'Got it' },
  hi: { healthTopic: 'स्वास्थ्य विषय', gotIt: 'समझ गए' },
  te: { healthTopic: 'ఆరోగ్య అంశం', gotIt: 'అర్థమైంది' },
  kn: { healthTopic: 'ಆರೋಗ್ಯ ವಿಷಯ', gotIt: 'ಅರ್ಥವಾಯಿತು' },
};

const TopicModal: React.FC<TopicModalProps> = ({ topic, onClose }) => {
  const lang = getCurrentLang();
  const T = UI_LABELS[lang];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-[#F7F3EC] rounded-[20px] shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-6 pb-4 border-b border-[#EDE7D9] ${topic.tint} rounded-t-2xl relative`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#EDE7D9]/60 transition-colors"
          >
            <X className="h-5 w-5 text-[#2D5A3D]" />
          </button>
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#1A3D28]">
              {T.healthTopic}
            </p>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#1A3D28]">{topic.title[lang]}</h2>
          <p className="text-xs text-[#2D5A3D] italic mt-2">{topic.description[lang]}</p>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {topic.content.map((section, idx) => (
            <section key={idx} className="space-y-3">
              <h3 className="text-base font-bold text-[#1A3D28] flex items-center gap-2">
                <span className="w-1.5 h-5 bg-[#2D5A3D] rounded-full" />
                {section.subtitle[lang]}
              </h3>

              <div className="bg-[#F7F3EC] rounded-lg p-3 border border-[#EDE7D9]">
                <p className="text-sm text-[#2D5A3D] leading-relaxed">{section.text[lang]}</p>
              </div>

              <div className="space-y-2">
                {section.points.map((point, j) => (
                  <div
                    key={j}
                    className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-lg p-3 hover:border-[#C8E0CE] transition-colors"
                  >
                    <div className="flex items-start gap-2">
                      <ChevronRight className="h-4 w-4 text-[#2D5A3D] shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-bold text-[#1A3D28]">{point.label[lang]}</p>
                        <p className="text-sm text-[#2D5A3D] mt-1">{point.value[lang]}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#EDE7D9] bg-[#F7F3EC] rounded-b-2xl">
          <button onClick={onClose} className="ui-button-primary w-full">
            {T.gotIt}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TopicModal;
