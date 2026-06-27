import React, { useState, useRef, useMemo } from 'react';
import {
  ChevronLeft,
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Loader2,
  FlaskConical,
  Save,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
// Patch R61 (2026-05-27) — Round 36 H6: SR announcement for OCR progress
import AriaLiveRegion from './AriaLiveRegion';
import GemmaInitBanner from './gemma/GemmaInitBanner';
import { useAppContext } from './AppContext';
import {
  LAB_FIELDS,
  LAB_GROUPS,
  getLabFieldMeta,
  gradeColorClass,
  gradeLabel,
  gradeWithPlausibility,
  type LabFieldMeta,
  type LabGrade,
} from '../data/labFieldsCatalog';
import {
  extractLabValuesFromFile,
  extractLabValuesFromText,
  type ExtractedLabValue,
} from '../services/labReportOCR';
import type { HealthMetricType } from '../types';
import { toLocalDateString } from '../utils/dateUtils';

// ─────────────────────────────────────────────────────────────────────────────
// LabReportIntake — Sir's lab entry screen with OCR auto-extraction.
//
// Flow:
//   1. Upload photo / PDF / paste text OR manually enter values
//   2. OCR pre-fills form (Tesseract.js · NO API needed)
//   3. Coach reviews + corrects highlighted uncertain extractions
//   4. Save → healthData → SupplementAdvisor instantly updates
//
// Sir's directive (2026-05-16): Build Phase 1 + 2 without API.
// ─────────────────────────────────────────────────────────────────────────────

interface Props {
  navigateTo: (tab: string) => void;
}

type LabValues = Partial<Record<HealthMetricType, string>>;
type ConfidenceMap = Partial<Record<HealthMetricType, number>>;

const _lriLang = (typeof window !== 'undefined') ? (localStorage.getItem('zoro_language') ?? 'en') : 'en';
const isHindiUser: boolean = _lriLang === 'hi';
const isTeluguUser: boolean = _lriLang === 'te';
const isKannadaUser: boolean = _lriLang === 'kn';

const LabReportIntake: React.FC<Props> = ({ navigateTo }) => {
  const { handleAddHealthMetric } = useAppContext();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState<LabValues>({});
  const [confidence, setConfidence] = useState<ConfidenceMap>({});
  // Removed activeGroup state — Sir's directive (2026-05-16): show all values in one continuous list
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ status: '', value: 0 });
  const [rawOCRText, setRawOCRText] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [savedCount, setSavedCount] = useState<number | null>(null);
  const [showRawOCR, setShowRawOCR] = useState(false);

  const [isDragging, setIsDragging] = useState(false);
  // Patch R61 (2026-05-27) — Round 36 H6: OCR progress SR announcement
  const [ocrAnnouncement, setOcrAnnouncement] = useState('');

  const handleFileUpload = async (file: File) => {
    // R97-E: 10 MB cap — prevents browser crash on huge PDFs (Tesseract worker OOM)
    const MAX_LAB_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
    if (file.size > MAX_LAB_FILE_SIZE) {
      const sizeMb = (file.size / 1024 / 1024).toFixed(1);
      alert(`File too large: ${sizeMb} MB. Maximum 10 MB. Please reduce the PDF resolution OR split the report into pages.`);
      return;
    }

    setIsProcessing(true);
    const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const initialStatus = isPDF ? 'Reading PDF...' : 'Starting OCR...';
    setProgress({ status: initialStatus, value: 0 });
    setOcrAnnouncement(`Starting lab report analysis: ${initialStatus}`);
    setSavedCount(null);

    try {
      const result = await extractLabValuesFromFile(file, (status, p) => {
        setProgress({ status, value: p });
        // Throttle SR announcements — only on milestone percentages
        const pct = Math.round(p * 100);
        if (pct === 25 || pct === 50 || pct === 75 || pct === 100) {
          setOcrAnnouncement(`${status} ${pct} percent complete`);
        }
      });
      setRawOCRText(result.rawText);
      mergeExtractedValues(result.extracted);
      const count = Object.keys(result.extracted).length;
      setOcrAnnouncement(`Lab report extracted: ${count} ${count === 1 ? 'value' : 'values'} found. Review and confirm.`);
    } catch (err) {
      console.error('Extraction failed:', err);
      setOcrAnnouncement(`Lab report processing failed. Try a clearer file or enter values manually.`);
      alert('File processing failed. Please try a clearer file or enter values manually.\n\nError: ' + (err as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileUpload(file);
  };

  const handlePastedTextExtract = () => {
    if (!pastedText.trim()) return;
    const extracted = extractLabValuesFromText(pastedText);
    mergeExtractedValues(extracted);
    setRawOCRText(pastedText);
  };

  const mergeExtractedValues = (extracted: ExtractedLabValue[]) => {
    const newValues = { ...values };
    const newConfidence = { ...confidence };
    for (const e of extracted) {
      newValues[e.type] = e.value;
      newConfidence[e.type] = e.confidence;
    }
    setValues(newValues);
    setConfidence(newConfidence);
  };

  const handleFieldChange = (type: HealthMetricType, value: string) => {
    setValues((prev) => ({ ...prev, [type]: value }));
    // User-edited values get 100% confidence
    setConfidence((prev) => ({ ...prev, [type]: 1 }));
  };

  const handleSave = () => {
    const today = toLocalDateString(); // R97-C: IST-aware local date
    let count = 0;
    for (const [type, v] of Object.entries(values) as [HealthMetricType, string | undefined][]) {
      if (v && v.trim() !== '') {
        handleAddHealthMetric({ date: today, type, value: v.trim() });
        count++;
      }
    }
    if (count === 0) {
      alert('No lab values to save. Please enter at least one value.');
      return;
    }
    setSavedCount(count);
  };

  const filledCount = useMemo(
    () => Object.values(values).filter((v): v is string => typeof v === 'string' && v.trim() !== '').length,
    [values],
  );

  // Build flat ordered list with group separators
  const groupedFields = LAB_GROUPS.map((g) => ({
    group: g,
    fields: LAB_FIELDS.filter((f) => f.group === g.id),
    filledCount: LAB_FIELDS.filter((f) => {
      if (f.group !== g.id) return false;
      const v = values[f.type];
      return typeof v === 'string' && v.trim() !== '';
    }).length,
  }));

  return (
    <div className="space-y-5 max-w-5xl mx-auto px-2 pb-10">
      {/* Patch R61 (2026-05-27) — Round 36 H6: SR announcement for OCR progress */}
      <AriaLiveRegion message={ocrAnnouncement} politeness="polite" />
      <button
        onClick={() => navigateTo('features_hub')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to All Features
      </button>

      {/* Hero */}
      <Card className="overflow-hidden relative border-[#EDE7D9] bg-gradient-to-br from-[#FDF3DC] via-[#FDF3DC] to-[#E8F2EB]">
        <div className="absolute -top-10 -right-8 w-48 h-48 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#C8E0CE]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <FlaskConical className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
              Lab Report Intake{isHindiUser ? ' · रिपोर्ट विश्लेषण' : isTeluguUser ? ' · నివేదిక విశ్లేషణ' : isKannadaUser ? ' · ವರದಿ ವಿಶ್ಲೇಷಣೆ' : ''}
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#2D5A3D] via-[#1A3D28] to-[#1A3D28] bg-clip-text text-transparent">
            Smart Lab Entry
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            Upload report photo OR paste text OR type values · auto-grades · feeds supplement engine
          </p>
          <p className="text-[12px] text-foreground/60 mt-1">
            <Sparkles className="h-3 w-3 inline mr-0.5 text-[#C9963A]" />
            Powered by Tesseract.js OCR — runs in your browser, no API needed, offline-capable.
          </p>
        </CardContent>
      </Card>

      {/* Phone-built-in assistant init banner — silent on light-tier phones */}
      <GemmaInitBanner />

      {/* Upload / Paste card */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* PDF / Photo upload (drag-drop enabled) */}
            <div>
              <label
                htmlFor="lab-report-file-input"
                className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D] mb-2 block"
              >
                📄 Upload Lab Report (PDF · Photo · Screenshot)
              </label>
              <input
                ref={fileInputRef}
                id="lab-report-file-input"
                type="file"
                accept="image/*,application/pdf,.pdf"
                aria-label="Upload lab report file (PDF, JPG, or PNG)"
                aria-describedby="lab-report-upload-hint"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    // Reset input value so the same file can be re-selected if rejected
                    if (e.target instanceof HTMLInputElement) e.target.value = '';
                    handleFileUpload(file);
                  }
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                disabled={isProcessing}
                aria-label="Choose lab report file or drop one here"
                aria-busy={isProcessing}
                className={`w-full flex flex-col items-center justify-center gap-2 px-4 py-6 border-2 border-dashed rounded-lg transition-colors disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[#2D5A3D] focus-visible:ring-offset-2 ${
                  isDragging
                    ? 'border-[#2D5A3D] bg-[#E8F2EB]'
                    : 'border-[#C8E0CE] hover:border-[#2D5A3D] hover:bg-[#FDF3DC]'
                }`}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-6 w-6 text-[#C9963A] animate-spin" aria-hidden="true" />
                    <span className="text-sm font-semibold text-[#2D5A3D]">{progress.status}</span>
                    <div
                      className="w-full bg-[#FDF3DC] rounded-full h-1.5 overflow-hidden"
                      role="progressbar"
                      aria-valuenow={Math.round(progress.value * 100)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`OCR processing: ${Math.round(progress.value * 100)} percent complete`}
                    >
                      <div
                        className="bg-[#C9963A] h-full transition-all"
                        style={{ width: `${Math.round(progress.value * 100)}%` }}
                      />
                    </div>
                  </>
                ) : isDragging ? (
                  <>
                    <Upload className="h-8 w-8 text-[#2D5A3D]" />
                    <span className="text-sm font-bold text-[#2D5A3D]">Drop here!</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-6 w-6 text-[#C9963A]" aria-hidden="true" />
                    <span className="text-sm font-semibold text-[#2D5A3D]">Drag &amp; drop OR click to choose</span>
                    <span id="lab-report-upload-hint" className="text-[12px] text-[#7A9A82]">PDF (Thyrocare, SRL, etc.) · JPG · PNG · Screenshot</span>
                  </>
                )}
              </button>
            </div>

            {/* Paste text */}
            <div>
              <label
                htmlFor="lab-report-paste-input"
                className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D] mb-2 block"
              >
                📋 OR Paste Lab Report Text
              </label>
              <textarea
                id="lab-report-paste-input"
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="HbA1c: 7.5%&#10;Vitamin D: 25 ng/mL&#10;Triglycerides: 280 mg/dL&#10;..."
                aria-label="Paste lab report text here"
                className="w-full h-24 p-3 border border-[#D5CCB8] rounded-lg text-xs font-mono resize-none focus:outline-none focus:border-[#2D5A3D]"
              />
              <button
                type="button"
                onClick={handlePastedTextExtract}
                disabled={!pastedText.trim()}
                className="mt-2 w-full px-3 py-1.5 bg-[#C9963A] text-white text-xs font-semibold rounded-lg hover:bg-[#2D5A3D] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Extract from pasted text
              </button>
            </div>
          </div>

          {rawOCRText && (
            <div className="mt-3">
              <button
                onClick={() => setShowRawOCR((v) => !v)}
                className="text-[12px] font-semibold text-[#2D5A3D] hover:text-[#1A3D28] underline"
              >
                {showRawOCR ? 'Hide' : 'Show'} raw OCR output
              </button>
              {showRawOCR && (
                <pre className="mt-2 bg-[#F7F3EC] border border-[#EDE7D9] rounded p-2 text-[12px] font-mono whitespace-pre-wrap max-h-32 overflow-auto">
                  {rawOCRText}
                </pre>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Status banner */}
      {filledCount > 0 && (
        <Card className="bg-[#E8F2EB] border-[#E8F2EB]">
          <CardContent className="p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#2D5A3D]" />
              <p className="text-sm font-semibold text-[#1A3D28]">
                {filledCount} lab value{filledCount !== 1 ? 's' : ''} ready · review &amp; correct below
              </p>
            </div>
            <Button
              onClick={handleSave}
              className="bg-[#2D5A3D] hover:bg-[#1A3D28] text-white text-xs"
            >
              <Save className="h-3 w-3 mr-1" />
              Save All
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Quick-jump pills at top — clicking scrolls to that group */}
      <div className="sticky top-0 bg-white/80 backdrop-blur z-10 py-2 -mx-2 px-2 border-b border-[#EDE7D9]">
        <div className="flex flex-wrap gap-1.5">
          {groupedFields.map(({ group: g, fields, filledCount }) => (
            <a
              key={g.id}
              href={`#lab-group-${g.id}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`lab-group-${g.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className={`px-2.5 py-1 text-[12px] font-semibold rounded-full border transition-colors ${
                filledCount > 0
                  ? 'bg-[#E8F2EB] text-[#1A3D28] border-[#C8E0CE]'
                  : 'bg-[#F7F3EC] text-[#2D5A3D] border-[#D5CCB8] hover:bg-[#F7F3EC]'
              }`}
            >
              <span className="mr-1">{g.emoji}</span>
              {g.label}
              {filledCount > 0 && (
                <span className="ml-1 text-[12px] font-bold text-[#2D5A3D]">
                  {filledCount}/{fields.length}
                </span>
              )}
            </a>
          ))}
        </div>
      </div>

      {/* CONTINUOUS LIST — All groups one after another (Sir's directive 2026-05-16) */}
      <div className="space-y-6">
        {groupedFields.map(({ group: g, fields, filledCount }) => (
          <section key={g.id} id={`lab-group-${g.id}`} className="scroll-mt-20">
            {/* Group header */}
            <div className="flex items-center gap-2 mb-3 pb-1.5 border-b-2 border-[#EDE7D9]">
              <span className="text-xl">{g.emoji}</span>
              <h3 className="text-sm font-bold text-[#1A3D28] uppercase tracking-wide">
                {g.label}
              </h3>
              <span className="text-[12px] font-semibold text-[#7A9A82]">
                ({filledCount}/{fields.length})
              </span>
              {filledCount === fields.length && filledCount > 0 && (
                <span className="text-[12px] font-bold text-[#2D5A3D] bg-[#E8F2EB] px-1.5 py-0.5 rounded">
                  ✓ ALL FILLED
                </span>
              )}
              {filledCount > 0 && filledCount < fields.length && (
                <span className="text-[12px] font-bold text-[#C9963A] bg-[#FDF3DC] px-1.5 py-0.5 rounded">
                  PARTIAL
                </span>
              )}
            </div>

            {/* Group's fields in 2-column grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {fields.map((field) => (
                <LabFieldRow
                  key={field.type}
                  field={field}
                  value={values[field.type] ?? ''}
                  confidence={confidence[field.type]}
                  onChange={(v) => handleFieldChange(field.type, v)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Save confirmation */}
      {savedCount !== null && (
        <Card className="bg-[#E8F2EB] border-[#C8E0CE]">
          <CardContent className="p-4 flex items-start gap-3">
            <CheckCircle2 className="h-6 w-6 text-[#2D5A3D] shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-[#1A3D28] text-sm">
                ✅ Saved {savedCount} lab value{savedCount !== 1 ? 's' : ''}!
              </p>
              <p className="text-xs text-[#1A3D28] mt-1">
                Your Supplement Advisor will use these values immediately.
                Open <strong>All Features → Supplement Advisor</strong> to see your updated prescription.
              </p>
              <button
                onClick={() => navigateTo('supplement_advisor')}
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#2D5A3D] hover:text-[#1A3D28] underline"
              >
                Go to Supplement Advisor →
              </button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// LabFieldRow — individual lab value input with grading
// ─────────────────────────────────────────────────────────────────────────────

const LabFieldRow: React.FC<{
  field: LabFieldMeta;
  value: string;
  confidence?: number;
  onChange: (v: string) => void;
}> = ({ field, value, confidence, onChange }) => {
  const numeric = parseFloat(value);
  // Sir's directive (2026-05-23): Use gradeWithPlausibility so OCR-misread values
  // like Fasting Glucose=22 mg/dL get flagged as 'implausible' (red warning),
  // NOT falsely labeled as "✓ Optimal" because they fell below all thresholds.
  const grade: LabGrade | undefined = !isNaN(numeric) && value !== '' ? gradeWithPlausibility(field, numeric) : undefined;
  const colorClass = grade ? gradeColorClass(grade) : 'text-[#2D5A3D] bg-[#F7F3EC] border-[#EDE7D9]';
  const isUncertain = confidence !== undefined && confidence < 0.7;
  const isOCRPrefilled = confidence !== undefined && confidence < 1;

  return (
    <Card className={`${colorClass.includes('bg-') ? '' : 'bg-[#F7F3EC]'} border`}>
      <CardContent className="p-3">
        <div className="flex items-start gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <label className="text-xs font-bold text-[#1A3D28] flex items-center gap-1">
              {field.label}
              {isUncertain && (
                <AlertTriangle className="h-3 w-3 text-[#C9963A]" aria-label="Uncertain extraction" />
              )}
              {isOCRPrefilled && !isUncertain && (
                <Sparkles className="h-3 w-3 text-[#C9963A]" aria-label="Auto-extracted" />
              )}
            </label>
            {field.hindiLabel && (
              <p className="text-[12px] italic text-[#7A9A82]">{field.hindiLabel}</p>
            )}
          </div>
          {grade && (
            <span className={`text-[12px] font-bold px-1.5 py-0.5 rounded border ${gradeColorClass(grade)}`}>
              {gradeLabel(grade)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Input
            type="number"
            step="0.01"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            className={`h-8 text-sm font-semibold ${isUncertain ? 'border-[#C9963A] bg-[#FDF3DC]' : ''}`}
          />
          <span className="text-xs font-medium text-[#7A9A82] shrink-0 min-w-[50px]">{field.unit}</span>
        </div>

        <p className="text-[12px] text-[#7A9A82] mt-1.5 italic leading-tight">{field.meaning}</p>
      </CardContent>
    </Card>
  );
};

export default LabReportIntake;


