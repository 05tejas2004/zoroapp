import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import type { Reminder } from '../types';
import { useAppContext } from './AppContext';

const TEMPLATES_COLLAPSED_KEY = 'zoro:reminders:templatesCollapsed';

// Patch R16 (2026-05-25): Sir's directive — display times in 12-hour AM/PM
// format instead of 24-hour. Storage stays 24h (HTML <input type="time">
// standard), but DISPLAY converts. "17:30" → "5:30 PM", "06:00" → "6:00 AM".
function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hh, mm] = time24.split(':');
  const hour = parseInt(hh, 10);
  if (isNaN(hour)) return time24;
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${hour12}:${mm} ${period}`;
}

interface RemindersProps {
}

type ReminderType = 'water' | 'supplement' | 'medicine' | 'custom';

const commonSupplements = ["Vitamin D", "Iron", "Vitamin B12", "Magnesium", "Probiotic", "Other"];
const commonMedicines = ["Metformin", "Lisinopril", "Atorvastatin", "Levothyroxine", "Other"];

const CategoryButton: React.FC<{
  type: ReminderType,
  currentType: ReminderType,
  onClick: (type: ReminderType) => void,
  children: React.ReactNode,
  icon: React.ReactNode,
}> = ({ type, currentType, onClick, children, icon }) => {
  const isActive = type === currentType;
  return (
    <button
      type="button"
      onClick={() => onClick(type)}
      className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#2D5A3D] focus:ring-offset-2 ${
        isActive
          ? 'bg-[#2D5A3D] text-white shadow-sm'
          : 'bg-[#F7F3EC] text-[#2D5A3D] hover:bg-[#EDE7D9] border border-[#D5CCB8]'
      }`}
    >
      {icon}
      {children}
    </button>
  );
};

export const Reminders: React.FC<RemindersProps> = () => {
  const { reminders, handleAddReminder, handleToggleReminder, handleDeleteReminder } = useAppContext();
  const _mainLang = typeof window !== 'undefined' ? (localStorage.getItem('zoro_language') as RemLang | null) : null;
  const mainLang: RemLang = (_mainLang === 'hi' || _mainLang === 'te' || _mainLang === 'kn') ? _mainLang : 'en';
  const T = REMINDERS_COPY[mainLang];
  const [reminderType, setReminderType] = useState<ReminderType>('water');
  const [text, setText] = useState('');
  const [time, setTime] = useState('09:00');
  const [timingSlot, setTimingSlot] = useState<'morning' | 'afternoon' | 'evening' | 'custom'>('morning');
  const [waterFrequency, setWaterFrequency] = useState<'30min' | '1hr' | '2hr'>('1hr');
  const [selectedItem, setSelectedItem] = useState('');

  useEffect(() => {
    // Reset state when changing reminder type for a cleaner user experience
    setText('');
    setTime('09:00');
    setTimingSlot('morning');
    setWaterFrequency('1hr');
    setSelectedItem(reminderType === 'supplement' ? commonSupplements[0] : commonMedicines[0]);
  }, [reminderType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let reminderText = text;
    if (reminderType === 'supplement' || reminderType === 'medicine') {
        reminderText = selectedItem === 'Other' ? text : selectedItem;
    }

    switch (reminderType) {
      case 'water': {
        const startHour = 8;
        const endHour = 22;
        if (waterFrequency === '1hr') {
          for (let h = startHour; h <= endHour; h++) {
            handleAddReminder('Drink a glass of water', `${h.toString().padStart(2, '0')}:00`);
          }
        } else if (waterFrequency === '2hr') {
          for (let h = startHour; h <= endHour; h += 2) {
            handleAddReminder('Drink a glass of water', `${h.toString().padStart(2, '0')}:00`);
          }
        } else if (waterFrequency === '30min') {
          for (let h = startHour; h < endHour; h++) { // Loop to 21:xx to avoid a 22:30 reminder
            handleAddReminder('Drink a glass of water', `${h.toString().padStart(2, '0')}:00`);
            handleAddReminder('Drink a glass of water', `${h.toString().padStart(2, '0')}:30`);
          }
           handleAddReminder('Drink a glass of water', '22:00'); // Add the final reminder for 22:00
        }
        break;
      }
      case 'supplement':
      case 'medicine': {
        if (!reminderText.trim()) return;
        const presetTimes = { morning: '08:00', afternoon: '13:00', evening: '20:00' };
        const reminderTime = timingSlot === 'custom' ? time : presetTimes[timingSlot];
        const prefix = reminderType === 'supplement' ? 'Take Supplement' : 'Take Medicine';
        handleAddReminder(`${prefix}: ${reminderText}`, reminderTime);
        setText('');
        setSelectedItem(reminderType === 'supplement' ? commonSupplements[0] : commonMedicines[0]);
        break;
      }
      case 'custom': {
        if (!text.trim()) return;
        handleAddReminder(text, time);
        setText('');
        break;
      }
    }
  };
  
  const renderFormContent = () => {
    switch(reminderType) {
      case 'water':
        return (
          <div>
            <label htmlFor="water-frequency" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300 mb-2">{T.waterFreqLabel}</label>
            <select
              id="water-frequency"
              value={waterFrequency}
              onChange={(e) => setWaterFrequency(e.target.value as '30min' | '1hr' | '2hr')}
              className="ui-input w-full"
            >
              <option value="30min">{T.every30}</option>
              <option value="1hr">{T.every1hr}</option>
              <option value="2hr">{T.every2hr}</option>
            </select>
            <p className="text-xs text-[#7A9A82] mt-2">{T.waterNote}</p>
          </div>
        );
      case 'supplement':
      case 'medicine':
        const items = reminderType === 'supplement' ? commonSupplements : commonMedicines;
        return (
          <div className="space-y-4">
             <div>
                <label htmlFor="reminder-select-item" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300 mb-2">{T.selectItem}</label>
                <select id="reminder-select-item" value={selectedItem} onChange={e => setSelectedItem(e.target.value)} className="ui-input w-full">
                    {items.map(item => <option key={item} value={item}>{item}</option>)}
                </select>
            </div>
            {selectedItem === 'Other' && (
                 <div>
                    <label htmlFor="reminder-specify-name" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300 mb-2">{T.specifyName}</label>
                    <input id="reminder-specify-name" type="text" value={text} onChange={e => setText(e.target.value)} className="ui-input w-full" placeholder="e.g., Multivitamin" required />
                </div>
            )}
            <div>
                <label htmlFor="reminder-timing" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300 mb-2">{T.timing}</label>
                <div className="flex gap-2">
                    <select id="reminder-timing" value={timingSlot} onChange={e => setTimingSlot(e.target.value as 'morning' | 'afternoon' | 'evening' | 'custom')} className="ui-input flex-grow">
                        <option value="morning">{T.morning}</option>
                        <option value="afternoon">{T.afternoon}</option>
                        <option value="evening">{T.evening}</option>
                        <option value="custom">{T.customTime}</option>
                    </select>
                    {timingSlot === 'custom' && <input id="reminder-custom-time" type="time" value={time} onChange={e => setTime(e.target.value)} className="ui-input" required />}
                </div>
            </div>
          </div>
        );
      case 'custom':
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="custom-text" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300 mb-2">{T.reminderText}</label>
              <input id="custom-text" type="text" value={text} onChange={e => setText(e.target.value)} className="ui-input w-full" placeholder="e.g., Go for a walk" required />
            </div>
            <div>
              <label htmlFor="custom-time" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300 mb-2">{T.timeLabel}</label>
              <input id="custom-time" type="time" value={time} onChange={e => setTime(e.target.value)} className="ui-input" required />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="tint-sky rounded-lg border p-6 md:p-8 space-y-6">
      <div className="text-center">
        <h2 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#2D5A3D] via-[#3D7A52] to-[#1A3D28] bg-clip-text text-transparent">
          {T.header}
        </h2>
        <p className="mt-2 text-muted-foreground italic">{T.subtitle}</p>
      </div>

      <BookProtocolTemplates onAdd={handleAddReminder} hasActiveReminders={reminders.length > 0} />

      <div className="p-6 bg-[#F7F3EC] dark:bg-slate-800/50 rounded-[20px] border border-[#EDE7D9] dark:border-slate-700">
        <h3 className="font-bold text-lg text-[#1A3D28] dark:text-slate-100 mb-4">{T.addNew}</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          <CategoryButton type="water" currentType={reminderType} onClick={setReminderType} icon="💧">{T.water}</CategoryButton>
          <CategoryButton type="supplement" currentType={reminderType} onClick={setReminderType} icon="💊">{T.supplements}</CategoryButton>
          <CategoryButton type="medicine" currentType={reminderType} onClick={setReminderType} icon="⚕️">{T.medicine}</CategoryButton>
          <CategoryButton type="custom" currentType={reminderType} onClick={setReminderType} icon="✨">{T.custom}</CategoryButton>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {renderFormContent()}
          <div className="pt-4 text-right">
            <button type="submit" className="ui-button-primary">
              {reminderType === 'water' ? T.setWater : T.addReminder}
            </button>
          </div>
        </form>
      </div>

      <div>
        <h3 className="font-bold text-lg text-[#1A3D28] dark:text-slate-100 mb-4">{T.yourReminders}</h3>
        <div className="space-y-3">
          {reminders.length > 0 ? reminders.map(r => (
            <div key={r.id} className={`flex items-center p-3 rounded-lg transition-colors ${r.completed ? 'bg-[#EDE7D9] dark:bg-slate-700/50 text-[#7A9A82] dark:text-slate-500' : 'bg-[#F7F3EC] dark:bg-slate-800'}`}>
              <button onClick={() => handleToggleReminder(r.id)} className="flex items-center flex-grow text-left">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 ${r.completed ? 'border-[#2D5A3D] bg-[#E8F2EB]' : 'border-[#8AA08F]'}`}>
                  {r.completed && <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                </div>
                <span className={`font-semibold text-[#2D5A3D] dark:text-emerald-400 ${r.completed ? 'line-through' : ''}`}>{formatTime12h(r.time)}</span>
                <p className={`ml-4 ${r.completed ? 'line-through' : 'text-[#2D5A3D] dark:text-slate-200'}`}>{r.text}</p>
              </button>
              <button onClick={() => handleDeleteReminder(r.id)} className="p-1 text-[#7A9A82] hover:text-red-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          )) : (
            <p className="text-center text-[#7A9A82] py-6">{T.noReminders}</p>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Book Protocol Reminder Templates (one-tap activate) ────────────────────

interface BookTemplate {
  id: string;
  emoji: string;
  text: { en: string; hi: string; te: string; kn: string };
  time: string; // "HH:mm"
  benefit: { en: string; hi: string; te: string; kn: string };
  tint: string;
}

// ─── Reminders UI translations (all 4 languages) ─────────────────────────────
type RemLang = 'en' | 'hi' | 'te' | 'kn';
const REMINDERS_COPY: Record<RemLang, {
  header: string; subtitle: string;
  addNew: string; yourReminders: string; noReminders: string;
  water: string; supplements: string; medicine: string; custom: string;
  waterFreqLabel: string; every30: string; every1hr: string; every2hr: string;
  waterNote: string; selectItem: string; specifyName: string;
  timing: string; morning: string; afternoon: string; evening: string; customTime: string;
  reminderText: string; timeLabel: string; setWater: string; addReminder: string;
  bookTemplates: string; expandDesc: string; collapsed11: string; addAll11: string;
}> = {
  en: {
    header: 'Gentle Reminders',
    subtitle: 'Timely nudges for hydration, medication, and meals — never noisy.',
    addNew: 'Add a New Reminder', yourReminders: 'Your Reminders', noReminders: 'No reminders set yet.',
    water: 'Water', supplements: 'Supplements', medicine: 'Medicine', custom: 'Custom',
    waterFreqLabel: 'Reminder Frequency', every30: 'Every 30 Minutes', every1hr: 'Every Hour', every2hr: 'Every 2 Hours',
    waterNote: 'This will add multiple reminders for you between 8:00 AM and 10:00 PM.',
    selectItem: 'Select Item', specifyName: 'Specify Name', timing: 'Timing',
    morning: 'Morning (8 AM)', afternoon: 'Afternoon (1 PM)', evening: 'Evening (8 PM)', customTime: 'Custom Time',
    reminderText: 'Reminder Text', timeLabel: 'Time', setWater: 'Set Water Reminders', addReminder: 'Add Reminder',
    bookTemplates: 'Book Reminder Templates',
    expandDesc: 'One tap to add. Customize time anytime afterward.',
    collapsed11: '11 one-tap templates · tap to expand', addAll11: 'Add all 11',
  },
  hi: {
    header: 'Gentle Reminders',
    subtitle: 'Hydration, दवा और भोजन के लिए समय पर nudges — बिना शोर के.',
    addNew: 'नया Reminder जोड़ें', yourReminders: 'आपके Reminders', noReminders: 'अभी कोई reminder नहीं.',
    water: 'पानी', supplements: 'Supplements', medicine: 'Medicine', custom: 'Custom',
    waterFreqLabel: 'Reminder Frequency', every30: 'हर 30 मिनट', every1hr: 'हर 1 घंटे', every2hr: 'हर 2 घंटे',
    waterNote: 'यह सुबह 8 बजे से रात 10 बजे के बीच कई reminders जोड़ेगा.',
    selectItem: 'Item चुनें', specifyName: 'नाम बताएँ', timing: 'समय',
    morning: 'सुबह (8 AM)', afternoon: 'दोपहर (1 PM)', evening: 'शाम (8 PM)', customTime: 'Custom समय',
    reminderText: 'Reminder Text', timeLabel: 'समय', setWater: 'पानी Reminders Set करें', addReminder: 'Reminder जोड़ें',
    bookTemplates: 'Book Reminder Templates',
    expandDesc: 'एक tap में जोड़ें. बाद में समय बदल सकते हैं.',
    collapsed11: '11 one-tap templates · expand करें', addAll11: 'सभी 11 जोड़ें',
  },
  te: {
    header: 'సున్నితమైన రిమైండర్లు',
    subtitle: 'నీళ్ళు, మందులు మరియు భోజనానికి సమయానుకూల nudges — అనవసర శబ్దం లేకుండా.',
    addNew: 'కొత్త రిమైండర్ జోడించండి', yourReminders: 'మీ రిమైండర్లు', noReminders: 'ఇంకా రిమైండర్లు సెట్ కాలేదు.',
    water: 'నీళ్ళు', supplements: 'Supplements', medicine: 'Medicine', custom: 'Custom',
    waterFreqLabel: 'రిమైండర్ Frequency', every30: 'ప్రతి 30 నిమిషాలకు', every1hr: 'ప్రతి గంటకు', every2hr: 'ప్రతి 2 గంటలకు',
    waterNote: 'ఉదయం 8:00 AM మరియు రాత్రి 10:00 PM మధ్య బహుళ రిమైండర్లు జోడించబడతాయి.',
    selectItem: 'అంశం ఎంచుకోండి', specifyName: 'పేరు నిర్దేశించండి', timing: 'సమయం',
    morning: 'ఉదయం (8 AM)', afternoon: 'మధ్యాహ్నం (1 PM)', evening: 'సాయంత్రం (8 PM)', customTime: 'Custom సమయం',
    reminderText: 'రిమైండర్ Text', timeLabel: 'సమయం', setWater: 'నీళ్ళ రిమైండర్లు Set చేయండి', addReminder: 'రిమైండర్ జోడించండి',
    bookTemplates: 'Book రిమైండర్ Templates',
    expandDesc: 'ఒక్క tap లో జోడించండి. తర్వాత ఎప్పుడైనా సమయం మార్చవచ్చు.',
    collapsed11: '11 one-tap templates · tap చేసి విస్తరించండి', addAll11: '11 అన్నీ జోడించు',
  },
  kn: {
    header: 'ಸೌಮ್ಯ ರಿಮೈಂಡರ್‌ಗಳು',
    subtitle: 'ನೀರು, ಔಷಧ ಮತ್ತು ಊಟಕ್ಕಾಗಿ ಸಕಾಲಿಕ nudges — ಅನಾವಶ್ಯಕ ಶಬ್ದ ಇಲ್ಲದೆ.',
    addNew: 'ಹೊಸ ರಿಮೈಂಡರ್ ಸೇರಿಸಿ', yourReminders: 'ನಿಮ್ಮ ರಿಮೈಂಡರ್‌ಗಳು', noReminders: 'ಇನ್ನೂ ರಿಮೈಂಡರ್‌ಗಳು ಹೊಂದಿಸಿಲ್ಲ.',
    water: 'ನೀರು', supplements: 'Supplements', medicine: 'Medicine', custom: 'Custom',
    waterFreqLabel: 'ರಿಮೈಂಡರ್ Frequency', every30: 'ಪ್ರತಿ 30 ನಿಮಿಷಕ್ಕೆ', every1hr: 'ಪ್ರತಿ ಗಂಟೆಗೆ', every2hr: 'ಪ್ರತಿ 2 ಗಂಟೆಗೆ',
    waterNote: 'ಬೆಳಗ್ಗೆ 8:00 AM ಮತ್ತು ರಾತ್ರಿ 10:00 PM ನಡುವೆ ಅನೇಕ ರಿಮೈಂಡರ್‌ಗಳು ಸೇರಿಸಲಾಗುತ್ತದೆ.',
    selectItem: 'ಅಂಶ ಆಯ್ಕೆ ಮಾಡಿ', specifyName: 'ಹೆಸರು ನಿರ್ದಿಷ್ಟಪಡಿಸಿ', timing: 'ಸಮಯ',
    morning: 'ಬೆಳಗ್ಗೆ (8 AM)', afternoon: 'ಮಧ್ಯಾಹ್ನ (1 PM)', evening: 'ಸಂಜೆ (8 PM)', customTime: 'Custom ಸಮಯ',
    reminderText: 'ರಿಮೈಂಡರ್ Text', timeLabel: 'ಸಮಯ', setWater: 'ನೀರಿನ ರಿಮೈಂಡರ್‌ಗಳನ್ನು Set ಮಾಡಿ', addReminder: 'ರಿಮೈಂಡರ್ ಸೇರಿಸಿ',
    bookTemplates: 'Book ರಿಮೈಂಡರ್ Templates',
    expandDesc: 'ಒಂದೇ tap ನಲ್ಲಿ ಸೇರಿಸಿ. ನಂತರ ಯಾವಾಗ ಬೇಕಾದರೂ ಸಮಯ ಬದಲಿಸಿ.',
    collapsed11: '11 one-tap templates · tap ಮಾಡಿ ತೆರೆಯಿರಿ', addAll11: '11 ಎಲ್ಲ ಸೇರಿಸಿ',
  },
};

const BOOK_TEMPLATES: BookTemplate[] = [
  {
    id: 'ash_gourd',
    emoji: '🌅',
    text: {
      en: 'Drink Ash Gourd juice (or RO + mineral drops)',
      hi: 'राख कद्दू का रस / RO + mineral drops पीना',
      te: 'బూడిద గుమ్మడి రసం (లేదా RO + mineral drops) తాగండి',
      kn: 'ಬೂದು ಕುಂಬಳಕಾಯಿ ರಸ (ಅಥವಾ RO + mineral drops) ಕುಡಿಯಿರಿ',
    },
    time: '06:00',
    benefit: {
      en: 'Alkaline, kidney flush, liver activation — book\'s first drink',
      hi: 'Alkaline, kidney flush, liver सक्रिय — book का पहला पेय',
      te: 'Alkaline, kidney flush, liver సక్రియం — book యొక్క మొదటి పానీయం',
      kn: 'Alkaline, kidney flush, liver ಸಕ್ರಿಯ — book ನ ಮೊದಲ ಪಾನೀಯ',
    },
    tint: 'bg-[#FDF3DC] border-[#FDF3DC]',
  },
  {
    id: 'morning_protein',
    emoji: '🥛',
    text: {
      en: 'Morning protein window (Probiotic Milk or Zero-Carb)',
      hi: 'सुबह का protein (Probiotic Milk या Zero-Carb)',
      te: 'ఉదయం protein window (Probiotic Milk లేదా Zero-Carb)',
      kn: 'ಬೆಳಗಿನ protein window (Probiotic Milk ಅಥವಾ Zero-Carb)',
    },
    time: '07:30',
    benefit: {
      en: 'Complete morning nutrition — restores gut, builds energy',
      hi: 'पूरा सुबह का पोषण — gut healing, ऊर्जा',
      te: 'పూర్తి ఉదయ పోషణ — gut healing, శక్తి నిర్మిస్తుంది',
      kn: 'ಪೂರ್ಣ ಬೆಳಗಿನ ಪೋಷಣ — gut healing, ಶಕ್ತಿ ನಿರ್ಮಿಸುತ್ತದೆ',
    },
    tint: 'bg-[#E8F2EB] border-[#E8F2EB]',
  },
  {
    id: 'sunlight',
    emoji: '☀️',
    text: {
      en: 'Sunlight 20–30 min (Vitamin D + cortisol reset)',
      hi: 'सूर्य रोशनी 20–30 मिनट (Vitamin D + cortisol)',
      te: 'సూర్యకాంతి 20–30 నిమి (Vitamin D + cortisol reset)',
      kn: 'ಬಿಸಿಲು 20–30 ನಿಮಿ (Vitamin D + cortisol reset)',
    },
    time: '08:00',
    benefit: {
      en: 'Vitamin D synthesis, circadian rhythm reset, serotonin',
      hi: 'Vitamin D बनना, circadian rhythm, serotonin',
      te: 'Vitamin D తయారీ, circadian rhythm reset, serotonin',
      kn: 'Vitamin D ಉತ್ಪಾದನೆ, circadian rhythm reset, serotonin',
    },
    tint: 'bg-[#FDF3DC] border-[#EDE7D9]',
  },
  {
    id: 'mineral_drops_am',
    emoji: '💧',
    text: {
      en: 'Mineral drops in water (every 2 hrs)',
      hi: 'पानी में mineral drops (हर 2 घंटे)',
      te: 'నీళ్ళలో mineral drops (ప్రతి 2 గంటలకు)',
      kn: 'ನೀರಿನಲ್ಲಿ mineral drops (ಪ್ರತಿ 2 ಗಂಟೆಗೆ)',
    },
    time: '10:00',
    benefit: {
      en: 'Restore trace minerals lost in RO water',
      hi: 'RO पानी से गए खनिज वापस',
      te: 'RO నీళ్ళలో తగ్గిన trace minerals పున:స్థాపన',
      kn: 'RO ನೀರಿನಲ್ಲಿ ಕಡಿಮೆಯಾದ trace minerals ಮರುಪಡೆಯಿರಿ',
    },
    tint: 'bg-[#FDF3DC] border-[#FDF3DC]',
  },
  {
    id: 'liquid_phase',
    emoji: '🍋',
    text: {
      en: 'Liquid phase — lemon water / buttermilk only',
      hi: 'Liquid phase — नींबू पानी / छाछ',
      te: 'Liquid phase — నిమ్మ నీళ్ళు / మజ్జిగ మాత్రమే',
      kn: 'Liquid phase — ನಿಂಬೆ ನೀರು / ಮಜ್ಜಿಗೆ ಮಾತ್ರ',
    },
    time: '10:30',
    benefit: {
      en: 'Gut healing window — no solid food 6 hrs post-breakfast',
      hi: 'आँत healing window — 6 घंटे ठोस भोजन नहीं',
      te: 'Gut healing window — అల్పాహారం తర్వాత 6 గంటలు ఘన ఆహారం లేదు',
      kn: 'Gut healing window — ಉಪಾಹಾರದ ನಂತರ 6 ಗಂಟೆ ಘನ ಆಹಾರ ಬೇಡ',
    },
    tint: 'bg-[#E8F2EB] border-[#C8E0CE]',
  },
  {
    id: 'lunch',
    emoji: '🥗',
    text: {
      en: 'Lunch — salad FIRST, then protein + 70% vegetables',
      hi: 'दोपहर — पहले salad, फिर protein + 70% सब्ज़ी',
      te: 'భోజనం — ముందు salad, తర్వాత protein + 70% కూరగాయలు',
      kn: 'ಊಟ — ಮೊದಲು salad, ನಂತರ protein + 70% ತರಕಾರಿ',
    },
    time: '12:30',
    benefit: {
      en: 'Salad first slows glucose; pitta time = peak digestion',
      hi: 'Salad पहले से glucose धीमा; पित्त काल = सबसे अच्छा पाचन',
      te: 'Salad ముందు glucose తగ్గిస్తుంది; పిత్త సమయం = ఉత్తమ జీర్ణం',
      kn: 'Salad ಮೊದಲು glucose ನಿಧಾನಿಸುತ್ತದೆ; pitta time = ಶ್ರೇಷ್ಠ ಜೀರ್ಣ',
    },
    tint: 'bg-[#E8F2EB] border-[#E8F2EB]',
  },
  {
    id: 'walk_post_lunch',
    emoji: '🚶',
    text: {
      en: '15-min walk after lunch',
      hi: 'दोपहर के बाद 15 मिनट चलना',
      te: 'భోజనం తర్వాత 15 నిమి నడక',
      kn: 'ಊಟದ ನಂತರ 15 ನಿಮಿ ನಡಿಗೆ',
    },
    time: '13:30',
    benefit: {
      en: 'Drops post-prandial glucose, aids digestion',
      hi: 'खाने के बाद glucose गिराता, पाचन में मदद',
      te: 'భోజనం తర్వాత glucose తగ్గిస్తుంది, జీర్ణంలో సహాయం',
      kn: 'ಊಟದ ನಂತರ glucose ಇಳಿಸುತ್ತದೆ, ಜೀರ್ಣಕ್ಕೆ ಸಹಾಯ',
    },
    tint: 'bg-[#E8F2EB] border-[#E8F2EB]',
  },
  {
    id: 'kashay',
    emoji: '🍵',
    text: {
      en: 'Green Kashay (tulsi + mint + curry leaves + spices)',
      hi: 'Green Kashay (तुलसी + पुदीना + करी पत्ता + मसाले)',
      te: 'Green Kashay (తులసి + పుదీనా + కరివేపాకు + మసాలా)',
      kn: 'Green Kashay (ತುಳಸಿ + ಪುದೀನ + ಕರಿಬೇವು + ಮಸಾಲೆ)',
    },
    time: '17:30',
    benefit: {
      en: 'Therapeutic phytonutrients food alone can\'t regularly deliver',
      hi: 'Therapeutic phytonutrients जो भोजन में नहीं मिलते',
      te: 'రోజువారీ భోజనం ఇవ్వలేని therapeutic phytonutrients',
      kn: 'ನಿತ್ಯ ಆಹಾರ ಕೊಡಲಾಗದ therapeutic phytonutrients',
    },
    tint: 'bg-[#E8F2EB] border-[#C8E0CE]',
  },
  {
    id: 'dinner',
    emoji: '🍽️',
    text: {
      en: 'Dinner before 8 PM — zero-carb (protein + steamed veg)',
      hi: 'रात्रि भोजन 8 बजे से पहले — zero-carb',
      te: 'రాత్రి భోజనం 8 PM కంటే ముందు — zero-carb (protein + వండిన కూర)',
      kn: 'ರಾತ್ರಿ ಊಟ 8 PM ಮೊದಲು — zero-carb (protein + ಬೇಯಿಸಿದ ತರಕಾರಿ)',
    },
    time: '19:30',
    benefit: {
      en: 'Liver repair starts at 10 PM — must be cleared before',
      hi: 'Liver की मरम्मत 10 बजे — खाना पच जाए पहले',
      te: 'Liver repair రాత్రి 10 PM కు మొదలు — అంతకు ముందే అయిపోవాలి',
      kn: 'Liver repair ರಾತ್ರಿ 10 PM ಕ್ಕೆ ಶುರು — ಅಷ್ಟರೊಳಗೆ ಮುಗಿಯಬೇಕು',
    },
    tint: 'bg-red-50 border-red-200',
  },
  {
    id: 'wind_down',
    emoji: '📵',
    text: {
      en: 'No screens 1 hour before bed',
      hi: 'सोने से 1 घंटा पहले screen नहीं',
      te: 'నిద్రకు 1 గంట ముందు screen లేదు',
      kn: 'ನಿದ್ರೆಗೆ 1 ಗಂಟೆ ಮೊದಲು screen ಬೇಡ',
    },
    time: '21:00',
    benefit: {
      en: 'Blue light disrupts melatonin — protect Golden Sleep window',
      hi: 'Blue light melatonin बिगाड़ता — Golden Sleep बचाएँ',
      te: 'Blue light melatonin దెబ్బ తీస్తుంది — Golden Sleep window రక్షించుకోండి',
      kn: 'Blue light melatonin ಕೆಡಿಸುತ್ತದೆ — Golden Sleep window ಕಾಪಾಡಿ',
    },
    tint: 'bg-[#FDF3DC] border-[#E8F2EB]',
  },
  {
    id: 'sleep_window',
    emoji: '🌙',
    text: {
      en: 'Sleep by 10 PM (Golden Sleep window 8:30–11:30 PM)',
      hi: '10 बजे तक सोना (Golden Sleep window 8:30–11:30 PM)',
      te: 'రాత్రి 10 PM కి నిద్ర (Golden Sleep window 8:30–11:30 PM)',
      kn: 'ರಾತ್ರಿ 10 PM ಕ್ಕೆ ನಿದ್ರೆ (Golden Sleep window 8:30–11:30 PM)',
    },
    time: '21:30',
    benefit: {
      en: 'Hormonal repair peaks before midnight — non-negotiable',
      hi: 'हार्मोनल मरम्मत आधी रात से पहले — non-negotiable',
      te: 'అర్ధరాత్రికి ముందు hormonal repair — non-negotiable',
      kn: 'ಮಧ್ಯರಾತ್ರಿ ಮೊದಲು hormonal repair — non-negotiable',
    },
    tint: 'bg-[#FDF3DC] border-[#E8F2EB]',
  },
];

const BookProtocolTemplates: React.FC<{
  onAdd: (text: string, time: string) => void;
  hasActiveReminders: boolean;
}> = ({ onAdd, hasActiveReminders }) => {
  const _remLang = typeof window !== 'undefined' ? (localStorage.getItem('zoro_language') as RemLang | null) : null;
  const remLang: RemLang = (_remLang === 'hi' || _remLang === 'te' || _remLang === 'kn') ? _remLang : 'en';
  const isHindiUser = remLang === 'hi';
  const isTeluguUser = remLang === 'te';
  const isKannadaUser = remLang === 'kn';
  const BT = REMINDERS_COPY[remLang];
  const [activated, setActivated] = useState<Set<string>>(new Set());

  // Smart default: collapsed if user has any reminders set up already (returning user),
  // expanded for first-time users. Persists explicit user preference once they tap.
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(TEMPLATES_COLLAPSED_KEY);
      if (stored === '1') return true;
      if (stored === '0') return false;
      return hasActiveReminders;
    } catch {
      return hasActiveReminders;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(TEMPLATES_COLLAPSED_KEY, collapsed ? '1' : '0');
    } catch {}
  }, [collapsed]);

  const activate = (template: BookTemplate) => {
    const txt = template.text[remLang] ?? template.text.en;
    onAdd(`${template.emoji} ${txt}`, template.time);
    setActivated((prev) => new Set(prev).add(template.id));
    // Reset chip after 2s so user can re-add if they want a variation
    setTimeout(() => {
      setActivated((prev) => {
        const next = new Set(prev);
        next.delete(template.id);
        return next;
      });
    }, 2000);
  };

  const activateAll = () => {
    BOOK_TEMPLATES.forEach((t) => {
      const txt = t.text[remLang] ?? t.text.en;
      onAdd(`${t.emoji} ${txt}`, t.time);
    });
    setActivated(new Set(BOOK_TEMPLATES.map((t) => t.id)));
    setTimeout(() => setActivated(new Set()), 2000);
  };

  return (
    <div className="p-5 bg-gradient-to-br from-[#E8F2EB] via-[#FDF3DC] to-[#FDF3DC] rounded-[20px] border border-[#EDE7D9] relative overflow-hidden">
      <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C9963A]/15 to-[#C8E0CE]/20 blur-3xl pointer-events-none" />
      <div className="relative">
        <div className="flex items-center justify-between gap-2 mb-3">
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            aria-controls="book-templates-grid"
            className="flex-1 text-left flex items-center gap-3 min-w-0 group rounded-md -mx-1 px-1 py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A3D]"
          >
            <div className="min-w-0">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28] flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> Heal From The Root Protocol
              </p>
              <h3 className="font-display text-lg font-bold text-[#1A3D28]">
                {BT.bookTemplates}
              </h3>
              <p className="text-xs text-[#2D5A3D] italic">
                {collapsed
                  ? BT.collapsed11
                  : BT.expandDesc}
              </p>
            </div>
            <span className="ml-auto shrink-0 h-7 w-7 rounded-full bg-white/80 border border-[#E8F2EB] flex items-center justify-center text-[#2D5A3D] group-hover:bg-[#F7F3EC] transition-colors">
              {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </span>
          </button>
          {!collapsed && (
            <button
              onClick={activateAll}
              className="text-xs font-bold px-3 py-1.5 rounded-full bg-[#2D5A3D] hover:bg-[#1A3D28] text-white shadow-sm whitespace-nowrap shrink-0"
            >
              {BT.addAll11}
            </button>
          )}
        </div>
        {!collapsed && (
        <div id="book-templates-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {BOOK_TEMPLATES.map((t) => {
            const isActive = activated.has(t.id);
            return (
              <button
                key={t.id}
                onClick={() => activate(t)}
                disabled={isActive}
                className={`text-left p-3 rounded-lg border-2 transition-all ${
                  isActive
                    ? 'bg-[#E8F2EB] border-[#3D7A52] scale-[0.98]'
                    : `${t.tint} hover:shadow-sm hover:scale-[1.01]`
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="text-xl shrink-0">{t.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-bold text-[#1A3D28] truncate${isTeluguUser ? ' font-telugu' : isKannadaUser ? ' font-kannada' : isHindiUser ? ' font-hindi' : ''}`}>
                      {t.text[remLang] ?? t.text.en}
                    </p>
                    {remLang !== 'en' && (
                      <p className="text-[11px] text-[#7A9A82] truncate">{t.text.en}</p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[12px] font-mono font-bold text-[#2D5A3D] bg-white/70 px-1.5 py-0.5 rounded">
                        {formatTime12h(t.time)}
                      </span>
                      {isActive && (
                        <span className="text-[12px] font-bold text-[#2D5A3D]">✓ Added</span>
                      )}
                    </div>
                    <p className={`text-[12px] text-[#7A9A82] mt-1 italic${isTeluguUser ? ' font-telugu' : isKannadaUser ? ' font-kannada' : isHindiUser ? ' font-hindi' : ''}`}>{t.benefit[remLang] ?? t.benefit.en}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        )}
      </div>
    </div>
  );
};

