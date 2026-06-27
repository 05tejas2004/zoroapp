// Clinical Safety: One-time Informed Consent Screen
// Shown ONCE before the first diet plan is generated.
// Patient must check all 4 boxes before plan generation is allowed.
// Stored in localStorage: zoro:protocol_consent_v1 = 'true'
//
// Rule 5 — Patient Safety Is Sacred.
// Rule 12 — 4-language lockstep: en / hi / te / kn.

import React, { useState } from 'react';
import { Shield, Check, Phone, ArrowRight } from 'lucide-react';
import { CLINIC_CONFIG } from '../data/clinicConfig';

type Lang = 'en' | 'hi' | 'te' | 'kn';

export const CONSENT_KEY = 'zoro:protocol_consent_v1';

export function hasGivenConsent(): boolean {
  try { return localStorage.getItem(CONSENT_KEY) === 'true'; } catch { return false; }
}

export function recordConsent(): void {
  try { localStorage.setItem(CONSENT_KEY, 'true'); } catch { /* ignore */ }
}

interface ProtocolConsentScreenProps {
  language?: Lang;
  onConsent: () => void;
}

const COPY: Record<Lang, {
  badge: string;
  title: string;
  subtitle: string;
  disclaimerHeading: string;
  disclaimer: string;
  checks: [string, string, string, string];
  doctorLine: string;
  emergencyLine: string;
  button: string;
  buttonDisabled: string;
}> = {
  en: {
    badge: 'Before We Begin',
    title: 'Important Health Notice',
    subtitle: 'Please read and acknowledge the following before your personalised plan is generated.',
    disclaimerHeading: 'Educational Tool — Not Medical Treatment',
    disclaimer:
      'Zoro NutriDiet provides dietary guidance based on clinical nutrition principles. It does not replace your treating physician. Always inform your doctor before making significant dietary changes, especially if you have a chronic condition or are on medication.',
    checks: [
      'I understand this app provides educational dietary guidance — it does not replace my doctor\'s advice.',
      'I will inform my treating physician before starting this protocol, especially if I have diabetes, kidney disease, heart condition, or am pregnant.',
      'I know that in a medical emergency I should call 108 (ambulance) or go to the nearest emergency room — not rely on this app.',
      'I accept full responsibility for following this plan and will stop immediately and seek medical care if I feel unwell.',
    ],
    doctorLine: `Created by ${CLINIC_CONFIG.doctorName} · ${CLINIC_CONFIG.doctorCredentials} · ${CLINIC_CONFIG.clinicCity}`,
    emergencyLine: `Emergency: 108 | Clinic: ${CLINIC_CONFIG.phoneNumbers[0]}`,
    button: 'I agree — generate my plan',
    buttonDisabled: 'Check all boxes to continue',
  },
  hi: {
    badge: 'शुरू करने से पहले',
    title: 'महत्वपूर्ण स्वास्थ्य सूचना',
    subtitle: 'कृपया अपना personalised plan generate होने से पहले नीचे दी गई जानकारी पढ़ें और स्वीकार करें।',
    disclaimerHeading: 'शैक्षिक उपकरण — चिकित्सा उपचार नहीं',
    disclaimer:
      'Zoro NutriDiet clinical nutrition principles के आधार पर dietary guidance प्रदान करता है। यह आपके treating physician की जगह नहीं लेता। विशेष रूप से यदि आपको कोई chronic condition है या आप medication पर हैं, तो कोई भी महत्वपूर्ण dietary बदलाव करने से पहले अपने doctor को अवश्य बताएँ।',
    checks: [
      'मैं समझता/समझती हूँ कि यह app educational dietary guidance देता है — यह मेरे doctor की सलाह की जगह नहीं लेता।',
      'मैं यह protocol शुरू करने से पहले अपने treating physician को बताऊँगा/बताऊँगी, विशेष रूप से यदि मुझे diabetes, kidney disease, heart condition है या मैं गर्भवती हूँ।',
      'मैं जानता/जानती हूँ कि medical emergency में 108 (ambulance) call करना है या नजदीकी emergency room जाना है — इस app पर निर्भर नहीं रहना है।',
      'मैं इस plan का पालन करने की पूरी जिम्मेदारी लेता/लेती हूँ और अस्वस्थ महसूस होने पर तुरंत रुककर medical care लूँगा/लूँगी।',
    ],
    doctorLine: `${CLINIC_CONFIG.doctorName} द्वारा निर्मित · ${CLINIC_CONFIG.doctorCredentials} · ${CLINIC_CONFIG.clinicCity}`,
    emergencyLine: `आपातकाल: 108 | क्लीनिक: ${CLINIC_CONFIG.phoneNumbers[0]}`,
    button: 'मैं सहमत हूँ — मेरा plan generate करें',
    buttonDisabled: 'आगे बढ़ने के लिए सभी boxes check करें',
  },
  te: {
    badge: 'ప్రారంభించే ముందు',
    title: 'ముఖ్యమైన ఆరోగ్య సూచన',
    subtitle: 'మీ personalised plan రూపొందించే ముందు దయచేసి క్రింది విషయాలు చదివి అంగీకరించండి.',
    disclaimerHeading: 'విద్యా సాధనం — వైద్య చికిత్స కాదు',
    disclaimer:
      'Zoro NutriDiet clinical nutrition సూత్రాల ఆధారంగా dietary guidance అందిస్తుంది. ఇది మీ treating physician స్థానాన్ని భర్తీ చేయదు. ముఖ్యంగా మీకు ఏదైనా chronic condition ఉంటే లేదా మీరు మందులు వాడుతుంటే, ముఖ్యమైన dietary మార్పులు చేసే ముందు మీ doctor కి తప్పకుండా చెప్పండి.',
    checks: [
      'ఈ app educational dietary guidance అందిస్తుందని నాకు అర్థమైంది — ఇది నా doctor సలహాకు ప్రత్యామ్నాయం కాదు.',
      'ఈ protocol ప్రారంభించే ముందు నా treating physician కి చెప్తాను, ముఖ్యంగా నాకు diabetes, kidney disease, heart condition ఉంటే లేదా నేను గర్భవతి అయితే.',
      'వైద్య అత్యవసర పరిస్థితిలో 108 (ambulance) కి call చేయాలని లేదా దగ్గరలోని emergency room కి వెళ్ళాలని — ఈ app పై ఆధారపడకూడదని నాకు తెలుసు.',
      'ఈ plan అనుసరించే పూర్తి బాధ్యతను నేను తీసుకుంటాను మరియు అనారోగ్యంగా అనిపిస్తే వెంటనే ఆపి వైద్య సహాయం తీసుకుంటాను.',
    ],
    doctorLine: `${CLINIC_CONFIG.doctorName} రూపొందించారు · ${CLINIC_CONFIG.doctorCredentials} · ${CLINIC_CONFIG.clinicCity}`,
    emergencyLine: `అత్యవసరం: 108 | క్లినిక్: ${CLINIC_CONFIG.phoneNumbers[0]}`,
    button: 'నేను అంగీకరిస్తున్నాను — నా plan రూపొందించండి',
    buttonDisabled: 'కొనసాగించడానికి అన్ని boxes check చేయండి',
  },
  kn: {
    badge: 'ಪ್ರಾರಂಭಿಸುವ ಮೊದಲು',
    title: 'ಮುಖ್ಯ ಆರೋಗ್ಯ ಸೂಚನೆ',
    subtitle: 'ನಿಮ್ಮ personalised plan ರಚಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಕೆಳಗಿನದನ್ನು ಓದಿ ಒಪ್ಪಿಕೊಳ್ಳಿ.',
    disclaimerHeading: 'ಶೈಕ್ಷಣಿಕ ಸಾಧನ — ವೈದ್ಯಕೀಯ ಚಿಕಿತ್ಸೆ ಅಲ್ಲ',
    disclaimer:
      'Zoro NutriDiet clinical nutrition ತತ್ವಗಳ ಆಧಾರದಲ್ಲಿ dietary guidance ನೀಡುತ್ತದೆ. ಇದು ನಿಮ್ಮ treating physician ಸ್ಥಾನವನ್ನು ತೆಗೆದುಕೊಳ್ಳುವುದಿಲ್ಲ. ವಿಶೇಷವಾಗಿ ನಿಮಗೆ chronic condition ಇದ್ದರೆ ಅಥವಾ ಔಷಧ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದ್ದರೆ, ಯಾವುದೇ ಮುಖ್ಯ dietary ಬದಲಾವಣೆ ಮಾಡುವ ಮೊದಲು ನಿಮ್ಮ doctor ಗೆ ತಿಳಿಸಿ.',
    checks: [
      'ಈ app educational dietary guidance ನೀಡುತ್ತದೆ ಎಂದು ನನಗೆ ಅರ್ಥವಾಗಿದೆ — ಇದು ನನ್ನ doctor ಸಲಹೆಯ ಬದಲು ಅಲ್ಲ.',
      'ಈ protocol ಪ್ರಾರಂಭಿಸುವ ಮೊದಲು ನನ್ನ treating physician ಗೆ ತಿಳಿಸುತ್ತೇನೆ, ವಿಶೇಷವಾಗಿ diabetes, kidney disease, heart condition ಇದ್ದರೆ ಅಥವಾ ಗರ್ಭಿಣಿಯಾಗಿದ್ದರೆ.',
      'ವೈದ್ಯಕೀಯ ತುರ್ತು ಪರಿಸ್ಥಿತಿಯಲ್ಲಿ 108 (ambulance) ಕರೆ ಮಾಡಬೇಕು ಅಥವಾ ಹತ್ತಿರದ emergency room ಗೆ ಹೋಗಬೇಕು — ಈ app ಅನ್ನು ಅವಲಂಬಿಸಬಾರದು ಎಂದು ನನಗೆ ತಿಳಿದಿದೆ.',
      'ಈ plan ಅನುಸರಿಸುವ ಸಂಪೂರ್ಣ ಜವಾಬ್ದಾರಿ ನನ್ನದು ಮತ್ತು ಅನಾರೋಗ್ಯ ಅನಿಸಿದರೆ ತಕ್ಷಣ ನಿಲ್ಲಿಸಿ ವೈದ್ಯಕೀಯ ಆರೈಕೆ ಪಡೆಯುತ್ತೇನೆ.',
    ],
    doctorLine: `${CLINIC_CONFIG.doctorName} ರಚಿಸಿದ್ದಾರೆ · ${CLINIC_CONFIG.doctorCredentials} · ${CLINIC_CONFIG.clinicCity}`,
    emergencyLine: `ತುರ್ತು: 108 | ಕ್ಲಿನಿಕ್: ${CLINIC_CONFIG.phoneNumbers[0]}`,
    button: 'ನಾನು ಒಪ್ಪುತ್ತೇನೆ — ನನ್ನ plan ರಚಿಸಿ',
    buttonDisabled: 'ಮುಂದುವರಿಯಲು ಎಲ್ಲಾ boxes check ಮಾಡಿ',
  },
};

function readLang(): Lang {
  try {
    const s = localStorage.getItem('zoro_language');
    if (s === 'hi') return 'hi';
    if (s === 'te') return 'te';
    if (s === 'kn') return 'kn';
  } catch { /* ignore */ }
  return 'en';
}

const ProtocolConsentScreen: React.FC<ProtocolConsentScreenProps> = ({ language, onConsent }) => {
  const lang = language ?? readLang();
  const t = COPY[lang] ?? COPY.en;
  const [checked, setChecked] = useState([false, false, false, false]);

  const allChecked = checked.every(Boolean);

  const toggle = (i: number) =>
    setChecked(prev => prev.map((v, idx) => (idx === i ? !v : v)));

  const handleConsent = () => {
    if (!allChecked) return;
    recordConsent();
    onConsent();
  };

  return (
    <div className="fixed inset-0 z-[9990] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="consent-dialog-title"
        className="bg-[#F7F3EC] w-full max-w-lg rounded-[20px] shadow-2xl border border-[#EDE7D9] overflow-hidden my-4"
      >
        {/* Header */}
        <div className="bg-[#2D5A3D] text-white p-5 flex items-center gap-3">
          <Shield className="h-10 w-10 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#C8E0CE]">{t.badge}</p>
            <h2 id="consent-dialog-title" className="text-xl font-extrabold">{t.title}</h2>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-[#2D5A3D]">{t.subtitle}</p>

          {/* Disclaimer box */}
          <div className="bg-amber-50 border border-amber-300 rounded-[20px] p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-800 mb-1">
              {t.disclaimerHeading}
            </p>
            <p className="text-sm text-amber-900 leading-relaxed">{t.disclaimer}</p>
          </div>

          {/* Consent checkboxes */}
          <div className="space-y-3">
            {t.checks.map((text, i) => (
              <button
                key={i}
                type="button"
                onClick={() => toggle(i)}
                className={`w-full flex items-start gap-3 p-3 rounded-[20px] border text-left transition-colors ${
                  checked[i]
                    ? 'bg-[#E8F2EB] border-[#2D5A3D]'
                    : 'bg-[#F7F3EC] border-[#EDE7D9] hover:border-[#3D7A52]'
                }`}
                aria-pressed={checked[i]}
              >
                <span
                  className={`mt-0.5 h-5 w-5 rounded border-2 flex items-center justify-center shrink-0 ${
                    checked[i] ? 'bg-[#2D5A3D] border-[#2D5A3D]' : 'border-[#EDE7D9] bg-[#F7F3EC]'
                  }`}
                  aria-hidden="true"
                >
                  {checked[i] && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                </span>
                <span className="text-sm text-[#1A3D28] leading-relaxed">{text}</span>
              </button>
            ))}
          </div>

          {/* Doctor credentials */}
          <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-3 space-y-1">
            <p className="text-xs text-[#2D5A3D]">{t.doctorLine}</p>
            <div className="flex items-center gap-2 text-xs text-[#7A9A82]">
              <Phone className="h-3 w-3" aria-hidden="true" />
              <span>{t.emergencyLine}</span>
            </div>
          </div>

          {/* CTA */}
          <button
            type="button"
            onClick={handleConsent}
            disabled={!allChecked}
            className={`w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-[20px] font-bold text-base transition-all ${
              allChecked
                ? 'bg-[#2D5A3D] hover:bg-[#1A3D28] text-white shadow-md'
                : 'bg-[#EDE7D9] text-[#7A9A82] cursor-not-allowed'
            }`}
          >
            {allChecked ? (
              <>
                {t.button}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            ) : (
              t.buttonDisabled
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProtocolConsentScreen;
