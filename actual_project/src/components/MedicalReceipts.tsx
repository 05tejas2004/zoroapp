import React, { useEffect, useState } from 'react';
import { Upload, ClipboardEdit, ListChecks, FileText, Download } from 'lucide-react';
// Sir's directive (2026-05-23): Upload tab restored — was wrongly gated behind
// Pro v2 ProV2Placeholder. The real OCR feature (LabReportIntake.tsx) uses
// Tesseract.js LOCAL in-browser OCR (no API, no Gemini). It always worked.
// Previous wrap of ReportAnalyzer (which IS Gemini-based) was a mistake — that
// component is a separate Pro v2 feature; this tab uses the local OCR version.
import LabReportIntake from './LabReportIntake';
import ReversalProtocolScreen from './ReversalProtocol';
import { useAppContext } from './AppContext';

interface MedicalReceiptsProps {
  // Kept for backward compat with App.tsx prop chain; no longer used.
  // The new LabReportIntake handles its own state via useAppContext + Tesseract.
  onAnalyzeReport?: (fileData: string, mimeType: string) => Promise<{ count: number, analysis?: string, usedFallback?: boolean }>;
  navigateTo?: (tab: string) => void;
}

type TabId = 'upload' | 'manual' | 'history';

// R102 (2026-06-02) — Sir's directive: when a patient skips baseline lab
// requisition, the mandatory test list is auto-saved to their profile under
// 'zoro:savedTests:baseline_mandatory'. This card surfaces that record in
// the History tab so the patient can re-download anytime.
interface SavedBaselineRecord {
  savedIso: string;
  patientName: string;
  totalParameters: number;
  totalCategories: number;
  html: string;
}

const MedicalReceipts: React.FC<MedicalReceiptsProps> = ({ navigateTo }) => {
  const { healthData: data } = useAppContext();
  const [tab, setTab] = useState<TabId>('manual');
  const [savedBaseline, setSavedBaseline] = useState<SavedBaselineRecord | null>(null);

  // Load saved baseline test list from profile (set by BaselineTestRequisition.handleSkipWithSave)
  useEffect(() => {
    try {
      const raw = localStorage.getItem('zoro:savedTests:baseline_mandatory');
      if (raw) setSavedBaseline(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const reDownloadBaseline = () => {
    if (!savedBaseline) return;
    try {
      const blob = new Blob([savedBaseline.html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const dateStr = new Date(savedBaseline.savedIso).toISOString().split('T')[0];
      a.download = `Baseline_Lab_Tests_${savedBaseline.patientName.replace(/\s+/g, '_')}_${dateStr}.html`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        if (a.parentNode === document.body) document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 200);
    } catch (err) {
      console.error('[MedicalReceipts] re-download failed:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="text-center">
        <h1 className="heading-1">Medical Reports</h1>
        <p className="mt-2 text-sm text-[#7A9A82] dark:text-slate-500">
          Enter your latest lab values manually to generate a personalized 30-day reversal protocol based on the Heal From The Root book.
        </p>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 bg-[#EDE7D9] rounded-lg p-1 gap-1">
        <button
          onClick={() => setTab('manual')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-md text-xs sm:text-sm font-semibold transition-all ${
            tab === 'manual' ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm' : 'text-[#2D5A3D] hover:text-[#1A3D28]'
          }`}
        >
          <ClipboardEdit className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Generate Protocol</span>
          <span className="sm:hidden">Protocol</span>
        </button>
        <button
          onClick={() => setTab('upload')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-md text-xs sm:text-sm font-semibold transition-all ${
            tab === 'upload' ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm' : 'text-[#2D5A3D] hover:text-[#1A3D28]'
          }`}
        >
          <Upload className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Upload Report</span>
          <span className="sm:hidden">Upload</span>
        </button>
        <button
          onClick={() => setTab('history')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-md text-xs sm:text-sm font-semibold transition-all ${
            tab === 'history' ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm' : 'text-[#2D5A3D] hover:text-[#1A3D28]'
          }`}
        >
          <ListChecks className="h-3.5 w-3.5" />
          History
        </button>
      </div>

      {/* Content */}
      {tab === 'manual' && <ReversalProtocolScreen />}

      {tab === 'upload' && (
        // LabReportIntake uses Tesseract.js for in-browser OCR — NO API, NO AI.
        // Patient uploads photo/PDF → Tesseract extracts text → regex maps to
        // 25+ lab fields → saves to healthData. SupplementAdvisor instantly
        // uses these values. All client-side, all offline.
        <LabReportIntake navigateTo={navigateTo || ((tab: string) => { /* fallback no-op */ })} />
      )}

      {tab === 'history' && (
        <div className="space-y-4">
        {/* R102 — Saved mandatory baseline test card (Sir's directive 2026-06-02).
            Shown only if user previously skipped the BaselineTestRequisition flow
            and the test list was auto-persisted to their profile. */}
        {savedBaseline && (
          <div className="relative rounded-[20px] border border-[#EDE7D9] bg-gradient-to-br from-[#FDF3DC] via-[#F7F3EC] to-[#FDF3DC] p-5 shadow-sm overflow-hidden">
            <div className="absolute -top-6 -right-4 w-32 h-32 rounded-full bg-gradient-to-br from-[#C9963A]/15 to-[#FDF3DC]/15 blur-2xl pointer-events-none" />
            <div className="relative">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-8 w-8 rounded-lg bg-[#C9963A] flex items-center justify-center shadow-sm">
                  <FileText className="h-4 w-4 text-white" strokeWidth={2.2} />
                </div>
                <h2 className="font-display font-bold text-base text-[#C9963A]">
                  Mandatory Baseline Tests <span className="text-xs font-medium text-[#C9963A]">(saved to your profile)</span>
                </h2>
              </div>
              <div className="text-sm text-[#2D5A3D] space-y-1 mb-3">
                <p><strong>Patient:</strong> {savedBaseline.patientName}</p>
                <p><strong>Saved on:</strong> {new Date(savedBaseline.savedIso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p><strong>{savedBaseline.totalParameters}</strong> parameters across <strong>{savedBaseline.totalCategories}</strong> categories</p>
              </div>
              <button
                type="button"
                onClick={reDownloadBaseline}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[20px] bg-[#C9963A] hover:bg-[#A07830] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all hover:scale-[1.02] active:scale-100"
              >
                <Download className="h-4 w-4" />
                Re-download test list
              </button>
              <p className="mt-2 text-xs text-[#2D5A3D] italic">
                Take this list to any lab. Fasting 8-12 hours required.
              </p>
            </div>
          </div>
        )}

        <div className="relative rounded-[20px] border border-[#EDE7D9] style={{ background: 'var(--cream)' }} p-5 md:p-7 shadow-sm overflow-hidden">
          <div className="absolute -top-6 -right-4 w-32 h-32 rounded-full bg-gradient-to-br from-[#C8E0CE]/30 to-[#FDF3DC]/20 blur-2xl pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#E8F2EB] to-[#2D5A3D] flex items-center justify-center shadow-sm">
                <ListChecks className="h-4 w-4 text-white" strokeWidth={2.2} />
              </div>
              <h2 className="font-display font-bold text-base text-[#1A3D28]">Your Lab Value History</h2>
            </div>
            {data.length > 0 ? (
              <>
                <p className="text-xs text-[#2D5A3D] italic mb-3">
                  Track trends across visits — every value you've entered, newest first.
                </p>
                <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                  {data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(item => (
                    <div key={item.id} className="flex justify-between items-center p-3 bg-white/80 backdrop-blur border border-[#E8F2EB] rounded-lg text-sm shadow-sm">
                      <div>
                        <span className="font-semibold text-[#2D5A3D] dark:text-emerald-400 capitalize">{item.type.replace(/_/g, ' ')}: </span>
                        <span className="font-bold text-[#1A3D28] dark:text-slate-100">{item.value}</span>
                      </div>
                      <span className="text-[12px] text-[#7A9A82] dark:text-slate-500 ml-2">
                        {new Date(item.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <div className="text-3xl sm:text-5xl mb-3">📊</div>
                <h3 className="font-semibold text-[#1A3D28] text-sm mb-1">No lab values yet</h3>
                <p className="text-xs text-[#2D5A3D] italic mb-4 max-w-md mx-auto leading-relaxed">
                  Enter your latest lab values in the Protocol tab. Each entry auto-saves here — over time you'll see your healing journey in numbers.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('manual')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[20px] bg-gradient-to-r from-[#2D5A3D] via-[#2D5A3D] to-[#1A3D28] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all hover:scale-[1.02] active:scale-100"
                >
                  <ClipboardEdit className="h-4 w-4" />
                  Go to Protocol tab → Enter values
                </button>
              </div>
            )}
          </div>
        </div>
        </div>
      )}
    </div>
  );
};

export default MedicalReceipts;

