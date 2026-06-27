import React, { useState, useRef, useEffect } from 'react';
import type { JournalEntries, JournalEntry, Mood, SpeechRecognition } from '../types';
import { useAppContext } from './AppContext';
import LoadingSpinner from './LoadingSpinner';

type UnitSystem = 'metric' | 'imperial';

interface JournalProps {
}

const today = new Date().toISOString().split('T')[0];

const MoodButton: React.FC<{
  mood: Mood;
  currentMood?: Mood;
  onClick: (mood: Mood) => void;
  children: React.ReactNode;
}> = ({ mood, currentMood, onClick, children }) => {
  const isActive = mood === currentMood;
  const colors = {
    happy: 'bg-[#E8F2EB] text-[#1A3D28] border-[#C8E0CE]',
    neutral: 'bg-[#F7F3EC] text-[#1A3D28] border-[#D5CCB8]',
    energetic: 'bg-[#FDF3DC] text-[#A07830] border-[#D4B88A]',
    tired: 'bg-[#E8F2EB] text-[#1A3D28] border-[#C8E0CE]',
  };
  const activeColors = {
    happy: 'bg-[#E8F2EB] text-[#1A3D28] border-[#8AA08F]',
    neutral: 'bg-[#EDE7D9] text-[#1A3D28] border-[#8AA08F]',
    energetic: 'bg-[#FDF3DC] text-[#A07830] border-[#C9963A]',
    tired: 'bg-[#E8F2EB] text-[#1A3D28] border-[#C8E0CE]',
  };
  return (
    <button
      type="button"
      onClick={() => onClick(mood)}
      className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all duration-200 transform hover:scale-105 ${
        isActive ? activeColors[mood] : colors[mood]
      }`}
    >
      {children}
    </button>
  );
};

const Journal: React.FC<JournalProps> = () => {
  const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
  const _jLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
  const isTeluguUser = _jLang === 'te';
  const isKannadaUser = _jLang === 'kn';
  const { journalEntries, handleJournalSave, unitSystem, userData } = useAppContext();
  const [selectedDate, setSelectedDate] = useState(today);
  const [currentEntry, setCurrentEntry] = useState<JournalEntry>({});
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isSpeechRecognitionSupported = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  useEffect(() => {
    const entry = journalEntries[selectedDate] || {};
    setCurrentEntry(entry);
    setPhotoPreview(entry.photo || null);
  }, [selectedDate, journalEntries]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setCurrentEntry(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleMoodChange = (mood: Mood) => {
    setCurrentEntry(prev => ({ ...prev, mood }));
  };
  
  const handleWaterChange = (amount: number) => {
    setCurrentEntry(prev => ({ ...prev, waterIntake: Math.max(0, (prev.waterIntake || 0) + amount) }));
  };

  const handleSave = () => {
    handleJournalSave(selectedDate, currentEntry);
    alert('Journal entry saved!');
  };
  
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setPhotoPreview(dataUrl);
        setCurrentEntry(prev => ({ ...prev, photo: dataUrl }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    let finalTranscript = currentEntry.notes ? currentEntry.notes.trim() + ' ' : '';
    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => { setIsRecording(false); recognitionRef.current = null; };
    recognition.onerror = (event) => { console.error('Speech recognition error:', event.error); setIsRecording(false); };
    recognition.onresult = (event) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript.trim() + '. ';
        else interimTranscript += event.results[i][0].transcript;
      }
      setCurrentEntry(prev => ({ ...prev, notes: finalTranscript + interimTranscript }));
    };
    recognition.start();
  };
  
  const handleSleepDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = parseFloat(e.target.value);
      setCurrentEntry(prev => ({ ...prev, sleepDuration: isNaN(val) ? undefined : val }));
  };

  const handleSleepQualityChange = (quality: 'poor' | 'fair' | 'good' | 'excellent') => {
      setCurrentEntry(prev => ({ ...prev, sleepQuality: quality }));
  };

  useEffect(() => { return () => { if (recognitionRef.current) { recognitionRef.current.stop(); } }; }, []);

  return (
    <div className="tint-lavender rounded-lg border p-6 md:p-8 space-y-6">
      <div className="text-center flex flex-col items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-[#2D5A3D] mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
        <h2 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#2D5A3D] to-[#C9963A] bg-clip-text text-transparent">
          Your Daily Journal
        </h2>
        <p className="mt-2 text-muted-foreground italic max-w-xl">Reflect in text — your mood, sleep, weight, and thoughts.</p>
        <p className="mt-1 text-[12px] text-muted-foreground italic max-w-xl">
          For daily 1-5 symptom tracking, use the <strong>Symptoms</strong> tab{isHindiUser ? ' · रोज़ की 1-5 rating Symptoms में' : isTeluguUser ? ' · రోజువారీ 1-5 rating Symptoms లో' : isKannadaUser ? ' · ದಿನದ 1-5 rating Symptoms ನಲ್ಲಿ' : ''}
        </p>
      </div>
      
      <div className="flex flex-col items-center gap-1">
        <label htmlFor="journal-date" className="text-sm font-semibold text-[#2D5A3D]">Select date</label>
        <input
          id="journal-date"
          name="selectedDate"
          type="date"
          value={selectedDate}
          max={today}
          onChange={handleDateChange}
          className="ui-input"
        />
      </div>

      {/* Day-aware reflection prompt (Day 1 / 30 / 90 milestones) */}
      {(() => {
        if (!userData.startDate) return null;
        const start = new Date(userData.startDate);
        if (isNaN(start.getTime())) return null;
        const dayNum = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000) + 1);
        let prompt: { en: string; hi: string; te: string; kn: string } | null = null;
        if (dayNum === 1)       prompt = { en: '✨ Day 1 — Why are you starting? Write a sentence to read back later.', hi: 'दिन 1 — क्यों शुरू कर रहे हैं? एक वाक्य लिखें.', te: '✨ రోజు 1 — ఎందుకు మొదలుపెడుతున్నారు? ఒక వాక్యం రాయండి.', kn: '✨ ದಿನ 1 — ಏಕೆ ಪ್ರಾರಂಭಿಸುತ್ತಿದ್ದೀರಿ? ಒಂದು ವಾಕ್ಯ ಬರೆಯಿರಿ.' };
        else if (dayNum === 7)  prompt = { en: '🌱 Day 7 — One week in. What\'s the smallest change you\'ve noticed?', hi: 'दिन 7 — पहला हफ़्ता. कौन सा बदलाव दिखा?', te: '🌱 రోజు 7 — ఒక వారం. మీరు గమనించిన చిన్న మార్పు ఏమిటి?', kn: '🌱 ದಿನ 7 — ಒಂದು ವಾರ. ನೀವು ಗಮನಿಸಿದ ಚಿಕ್ಕ ಬದಲಾವಣೆ ಏನು?' };
        else if (dayNum === 30) prompt = { en: '🌿 Day 30 — Phase 1 Clean complete. How does your body feel different?', hi: 'दिन 30 — चरण 1 पूरा. शरीर में क्या बदला?', te: '🌿 రోజు 30 — Phase 1 Clean పూర్తయింది. శరీరం ఎలా తేడాగా అనిపిస్తోంది?', kn: '🌿 ದಿನ 30 — Phase 1 Clean ಪೂರ್ಣ. ದೇಹ ಹೇಗೆ ಭಿನ್ನವಾಗಿ ಅನಿಸುತ್ತಿದೆ?' };
        else if (dayNum === 60) prompt = { en: '💪 Day 60 — Deep in Heal. What\'s working that surprised you?', hi: 'दिन 60 — Healing के बीच. क्या काम कर रहा है?', te: '💪 రోజు 60 — Healing లో లోతుగా. మీకు ఆశ్చర్యకరంగా పనిచేస్తున్నది ఏమిటి?', kn: '💪 ದಿನ 60 — Healing ಮಧ್ಯೆ. ನಿಮ್ಮನ್ನು ಆಶ್ಚರ್ಯಗೊಳಿಸಿದ್ದು ಏನು?' };
        else if (dayNum === 90) prompt = { en: '🏆 Day 90 — Cycle complete. What will you commit to for the next 90 days?', hi: 'दिन 90 — Cycle पूरा. अगले 90 दिन क्या करेंगे?', te: '🏆 రోజు 90 — Cycle పూర్తి. తదుపరి 90 రోజులకు మీరు ఏమి నిర్ణయిస్తారు?', kn: '🏆 ದಿನ 90 — Cycle ಪೂರ್ಣ. ಮುಂದಿನ 90 ದಿನಗಳಿಗೆ ಏನು ತೀರ್ಮಾನಿಸುತ್ತೀರಿ?' };
        if (!prompt) return null;
        return (
          <div className="rounded-[20px] bg-gradient-to-br from-[#FDF3DC] via-[#FDF3DC] to-[#E8F2EB] border-2 border-[#C8E0CE] p-3.5 mt-2">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28] mb-1.5">
              Milestone reflection{isHindiUser ? ` · दिन ${dayNum}` : isTeluguUser ? ` · రోజు ${dayNum}` : isKannadaUser ? ` · ದಿನ ${dayNum}` : ` · Day ${dayNum}`}
            </p>
            <p className="text-sm text-[#1A3D28] font-semibold leading-snug">{prompt.en}</p>
            {isHindiUser && prompt.hi !== prompt.en && (
              <p className="text-[12px] text-[#2D5A3D] italic mt-1 font-hindi">{prompt.hi}</p>
            )}
            {isTeluguUser && (
              <p className="text-[12px] text-[#2D5A3D] italic mt-1 font-telugu">{prompt.te}</p>
            )}
            {isKannadaUser && (
              <p className="text-[12px] text-[#2D5A3D] italic mt-1 font-kannada">{prompt.kn}</p>
            )}
          </div>
        );
      })()}

      <div className="space-y-6">
        <div>
          <h3 className="font-semibold text-lg text-[#2D5A3D] mb-2">How are you feeling today?</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MoodButton mood="happy" currentMood={currentEntry.mood} onClick={handleMoodChange}><span className="text-2xl sm:text-3xl">🥰</span><span className="mt-1">Happy</span></MoodButton>
            <MoodButton mood="neutral" currentMood={currentEntry.mood} onClick={handleMoodChange}><span className="text-2xl sm:text-3xl">😐</span><span className="mt-1">Neutral</span></MoodButton>
            <MoodButton mood="energetic" currentMood={currentEntry.mood} onClick={handleMoodChange}><span className="text-2xl sm:text-3xl">⚡️</span><span className="mt-1">Energetic</span></MoodButton>
            <MoodButton mood="tired" currentMood={currentEntry.mood} onClick={handleMoodChange}><span className="text-2xl sm:text-3xl">😴</span><span className="mt-1">Tired</span></MoodButton>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label htmlFor="weight" className="font-semibold text-lg text-[#2D5A3D] block mb-2">Today's Weight ({unitSystem === 'metric' ? 'kg' : 'lbs'})</label>
                <input
                    type="number"
                    id="weight"
                    name="weight"
                    value={currentEntry.weight || ''}
                    onChange={handleChange}
                    className="ui-input block w-full"
                    placeholder="e.g. 70.5"
                />
            </div>
             <div>
                <h3 id="journal-water-label" className="font-semibold text-lg text-[#2D5A3D] block mb-2">Water Intake</h3>
                <div className="flex items-center gap-4" role="group" aria-labelledby="journal-water-label">
                    <div className="flex items-center gap-2">
                        <button onClick={() => handleWaterChange(-1)} disabled={(currentEntry.waterIntake || 0) <= 0} className="w-10 h-10 rounded-full bg-[#EDE7D9] font-bold text-[#2D5A3D] disabled:opacity-50" aria-label="Decrease water intake">-</button>
                        <span className="text-xl sm:text-2xl font-bold text-[#2D5A3D] w-16 text-center" aria-live="polite" aria-atomic="true">{currentEntry.waterIntake || 0}</span>
                        <button onClick={() => handleWaterChange(1)} className="w-10 h-10 rounded-full bg-[#EDE7D9] font-bold text-[#2D5A3D]" aria-label="Increase water intake">+</button>
                    </div>
                    <span className="text-[#2D5A3D] text-sm">glasses</span>
                </div>
            </div>
        </div>
        
        <div className="p-4 bg-[#FDF3DC] border border-[#E8F2EB] rounded-[20px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-lg text-[#1A3D28]">Sleep Tracking</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="sleepDuration" className="block text-sm font-medium text-[#2D5A3D] mb-1">Duration (Hours)</label>
                <input
                    type="number"
                    id="sleepDuration"
                    name="sleepDuration"
                    value={currentEntry.sleepDuration || ''}
                    onChange={handleSleepDurationChange}
                    className="ui-input w-full bg-[#F7F3EC]"
                    placeholder="e.g., 7.5"
                    step="0.5"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-[#2D5A3D] mb-1">Quality</label>
                <div className="flex gap-2">
                    {['poor', 'fair', 'good', 'excellent'].map((q) => (
                        <button
                            key={q}
                            type="button"
                            onClick={() => handleSleepQualityChange(q as 'poor' | 'fair' | 'good' | 'excellent')}
                            className={`flex-1 py-2 px-1 rounded-md text-xs font-semibold capitalize transition-colors border ${
                                currentEntry.sleepQuality === q
                                    ? 'bg-[#2D5A3D] border-[#2D5A3D] text-white'
                                    : 'bg-[#F7F3EC] border-[#D5CCB8] text-[#2D5A3D] hover:bg-[#FDF3DC]'
                            }`}
                        >
                            {q}
                        </button>
                    ))}
                </div>
            </div>
          </div>

        </div>

        <div>
          <label htmlFor="notes" className="font-semibold text-lg text-[#2D5A3D]">Notes & Reflections</label>
           <div className="relative mt-2">
            <textarea
              id="notes"
              name="notes"
              value={currentEntry.notes || ''}
              onChange={handleChange}
              rows={5}
              className={`ui-input block w-full ${isSpeechRecognitionSupported ? 'pr-12' : ''}`}
              placeholder="How was your energy today? Any cravings or challenges?"
            />
             {isSpeechRecognitionSupported && (
              <button
                type="button"
                onClick={handleToggleRecording}
                aria-label={isRecording ? 'Stop recording' : 'Start voice input'}
                className={`absolute top-2 right-2 p-2 rounded-full transition-all duration-200 ${
                  isRecording
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-[#EDE7D9] text-[#2D5A3D] hover:bg-[#EDE7D9]'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm5 8a1 1 0 10-2 0v1.586l-.293-.293a1 1 0 10-1.414 1.414l2 2a1 1 0 001.414 0l2-2a1 1 0 00-1.414-1.414L12 13.586V12z" clipRule="evenodd" /><path d="M10 18a5 5 0 005-5h-2a3 3 0 11-6 0H5a5 5 0 005 5z" /></svg>
              </button>
            )}
          </div>
        </div>
        
        <div>
            <h3 className="font-semibold text-lg text-[#2D5A3D]">Add a Photo</h3>
             <div className="mt-2 flex items-center gap-4">
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handlePhotoChange} className="hidden" />
                <button onClick={() => fileInputRef.current?.click()} className="ui-button-secondary">Upload Photo</button>
                {photoPreview && <img src={photoPreview} alt="Entry preview" className="w-24 h-24 object-cover rounded-lg" />}
            </div>
        </div>
      </div>
      
      <div className="pt-6 border-t border-[#EDE7D9] flex justify-end">
        <button onClick={handleSave} className="ui-button-primary">Save Entry</button>
      </div>
       <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Journal;

