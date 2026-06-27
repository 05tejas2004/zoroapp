import React, { useState, useMemo } from 'react';
import { Sparkles, Activity, TrendingDown, AlertTriangle, BookOpen, Calendar, CheckCircle2, Leaf, Printer } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { useAppContext } from './AppContext';
import { generateReversalProtocol, type ReversalProtocol, type ProtocolPhase } from '../services/reversalProtocolService';
import type { MetricInput } from '../data/conditionRules';
// R99-δ (2026-05-29) + Operating Rule 5: the 30-Day Reversal Protocol is a
// diet-generation surface. It must run the SAME Patient Archetype Safety Guard as
// the daily-diet path (App.tsx) BEFORE generating — including the Caring Mode soft
// hand-off for uncleared pregnant / lactating patients.
import { evaluatePatientGuard, type GuardResult } from '../utils/patientGuard';
import GuardBlockOverlay from './GuardBlockOverlay';

// ─── Metric Input Form ──────────────────────────────────────────────────────

const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _rpLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _rpLang === 'te';
const isKannadaUser = _rpLang === 'kn';

const ReversalProtocolScreen: React.FC = () => {
  const { userData, healthData } = useAppContext();
  const [metrics, setMetrics] = useState<MetricInput>({
    weightKg: parseFloat(userData.weight) || undefined,
    heightCm: parseFloat(userData.height) || undefined,
  });
  const [protocol, setProtocol] = useState<ReversalProtocol | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  // R99-δ: holds the guard result when generation is blocked (contraindicated
  // profile or Caring Mode pregnancy/lactation hand-off). Drives GuardBlockOverlay.
  const [guardResult, setGuardResult] = useState<GuardResult | null>(null);

  const handleField = (key: keyof MetricInput, value: string) => {
    const num = parseFloat(value);
    setMetrics((prev) => ({
      ...prev,
      [key]: isNaN(num) ? undefined : num,
    }));
  };

  const runGeneration = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const p = generateReversalProtocol(metrics, userData.name);
      setProtocol(p);
      setIsGenerating(false);
      // R99-δ: stamp last-generated time so Dashboard's GettingStarted checklist
      // reflects that a reversal protocol exists (it reads this key).
      try { localStorage.setItem('zoro:reversal:lastGeneratedISO', new Date().toISOString()); } catch { /* fail-soft */ }
      // Scroll to top of result
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 50);
    }, 300);
  };

  const handleGenerate = () => {
    // R99-δ + Operating Rule 5 (patient safety is sacred): the 30-Day Reversal
    // Protocol is a diet-generation surface too. Run the SAME Patient Archetype
    // Safety Guard the daily-diet path uses (App.tsx::handleGeneratePlan) BEFORE
    // generating. This closes the gap where an uncleared pregnant / lactating
    // patient — or any contraindicated profile (T1D, CKD 4-5, chemo, transplant,
    // eating disorder, pediatric) — could generate a 30-day protocol that bypassed
    // the gate entirely. The guard fails SAFE: anything but canGenerate:true blocks.
    const guard = evaluatePatientGuard(userData, healthData);
    if (!guard.canGenerate) {
      setGuardResult(guard);
      return;
    }
    runGeneration();
  };

  const handleReset = () => {
    setProtocol(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (protocol) {
    return <ProtocolView protocol={protocol} onReset={handleReset} />;
  }

  return (
    <>
      {/* R99-δ: clinical-safety gate. Renders when evaluatePatientGuard blocks
          generation — including the warm Caring Mode hand-off (pregnancy/lactation).
          onCaringModeCleared simply dismisses; the clinician then taps Generate
          again and the now-cleared device proceeds. */}
      {guardResult && !guardResult.canGenerate && (
        <GuardBlockOverlay
          guard={guardResult}
          onClose={() => setGuardResult(null)}
          onCaringModeCleared={() => setGuardResult(null)}
        />
      )}
      <div className="space-y-5 max-w-3xl mx-auto px-2">
      {/* Healing-window banner */}
      <Card className="tint-emerald border-[#EDE7D9] overflow-hidden relative">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#FDF3DC]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
              30-Day Reversal Protocol
            </p>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#C9963A] to-[#1A3D28] bg-clip-text text-transparent">
            From Diagnosis to Reversal
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            Enter your latest lab values — get a personalized phased plan based on "Heal From The Root" clinical protocol.
          </p>
          {isHindiUser && (
            <p className="text-xs text-foreground/60 mt-1 font-hindi">
              अपनी latest lab values डालें — "Heal From The Root" clinical protocol पर आधारित personalized phased plan पाएँ।
            </p>
          )}
          {isTeluguUser && (
            <p className="text-xs text-foreground/60 mt-1 font-telugu">
              మీ latest lab values నమోదు చేయండి — "Heal From The Root" clinical protocol ఆధారంగా personalized phased plan పొందండి.
            </p>
          )}
          {isKannadaUser && (
            <p className="text-xs text-foreground/60 mt-1 font-kannada">
              ನಿಮ್ಮ latest lab values ನಮೂದಿಸಿ — "Heal From The Root" clinical protocol ಆಧಾರಿತ personalized phased plan ಪಡೆಯಿರಿ.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Form sections */}
      <Card>
        <CardContent className="pt-5 pb-5 space-y-5">
          <FormSection title={isHindiUser ? "Diabetes Markers / डायबिटीज़ Markers" : isTeluguUser ? "Diabetes Markers / మధుమేహ Markers" : isKannadaUser ? "Diabetes Markers / ಮಧುಮೇಹ Markers" : "Diabetes Markers"} icon={Activity}>
            <NumField label="HbA1c (%)" hint="Normal <5.7" placeholder="e.g. 6.8" value={metrics.hba1c} onChange={(v) => handleField('hba1c', v)} />
            <NumField label="Fasting Glucose (mg/dL)" hint="Normal <100" placeholder="e.g. 120" value={metrics.fastingGlucose} onChange={(v) => handleField('fastingGlucose', v)} />
          </FormSection>

          <FormSection title={isHindiUser ? "Lipid Panel / Lipid रिपोर्ट" : isTeluguUser ? "Lipid Panel / Lipid నివేదిక" : isKannadaUser ? "Lipid Panel / Lipid ವರದಿ" : "Lipid Panel"} icon={TrendingDown}>
            <NumField label="Total Cholesterol (mg/dL)" placeholder="e.g. 210" value={metrics.totalCholesterol} onChange={(v) => handleField('totalCholesterol', v)} />
            <NumField label="LDL (mg/dL)" placeholder="e.g. 130" value={metrics.ldl} onChange={(v) => handleField('ldl', v)} />
            <NumField label="HDL (mg/dL)" hint=">40 (men), >50 (women)" placeholder="e.g. 38" value={metrics.hdl} onChange={(v) => handleField('hdl', v)} />
            <NumField label="Triglycerides (mg/dL)" hint="Normal <150" placeholder="e.g. 180" value={metrics.triglycerides} onChange={(v) => handleField('triglycerides', v)} />
          </FormSection>

          <FormSection title="Liver Function / Liver Function" icon={Leaf}>
            <NumField label="ALT (U/L)" hint="Normal <40" placeholder="e.g. 55" value={metrics.alt} onChange={(v) => handleField('alt', v)} />
            <NumField label="AST (U/L)" hint="Normal <40" placeholder="e.g. 45" value={metrics.ast} onChange={(v) => handleField('ast', v)} />
          </FormSection>

          <FormSection title={isHindiUser ? "Other Key Metrics / अन्य ज़रूरी Markers" : isTeluguUser ? "Other Key Metrics / ఇతర ముఖ్యమైన Markers" : isKannadaUser ? "Other Key Metrics / ಇತರ ಮುಖ್ಯ Markers" : "Other Key Metrics"} icon={Activity}>
            <NumField label="Vitamin D (ng/mL)" hint="Optimal 50–70" placeholder="e.g. 18" value={metrics.vitaminD} onChange={(v) => handleField('vitaminD', v)} />
            <NumField label="TSH (mIU/L)" hint="Normal 0.4–4.5" placeholder="e.g. 3.2" value={metrics.tsh} onChange={(v) => handleField('tsh', v)} />
            <NumField label="hs-CRP (mg/L)" hint="Optimal <1.0" placeholder="e.g. 2.5" value={metrics.hsCRP} onChange={(v) => handleField('hsCRP', v)} />
            <NumField label="Creatinine (mg/dL)" hint="Normal <1.2" placeholder="e.g. 0.9" value={metrics.creatinine} onChange={(v) => handleField('creatinine', v)} />
          </FormSection>

          <FormSection title={isHindiUser ? "Blood Pressure / रक्तचाप" : isTeluguUser ? "Blood Pressure / రక్తపోటు" : isKannadaUser ? "Blood Pressure / ರಕ್ತದೊತ್ತಡ" : "Blood Pressure"} icon={Activity}>
            <NumField label="Systolic (mmHg)" hint="Normal <140" placeholder="e.g. 135" value={metrics.systolicBP} onChange={(v) => handleField('systolicBP', v)} />
            <NumField label="Diastolic (mmHg)" hint="Normal <90" placeholder="e.g. 85" value={metrics.diastolicBP} onChange={(v) => handleField('diastolicBP', v)} />
          </FormSection>

          <FormSection title={isHindiUser ? "Body Composition / शरीर माप" : isTeluguUser ? "Body Composition / శరీర కొలతలు" : isKannadaUser ? "Body Composition / ದೇಹ ಅಳತೆ" : "Body Composition"} icon={Activity}>
            <NumField label="Weight (kg)" placeholder="e.g. 75" value={metrics.weightKg} onChange={(v) => handleField('weightKg', v)} />
            <NumField label="Height (cm)" placeholder="e.g. 168" value={metrics.heightCm} onChange={(v) => handleField('heightCm', v)} />
          </FormSection>
        </CardContent>
      </Card>

      {/* Generate button — sits clear of the fixed BottomTabBar (~80px) + safe-area */}
      <div
        className="sticky bg-gradient-to-t from-[#F7F3EC] via-[#F7F3EC] to-transparent pt-3 pb-1 px-1"
        style={{ bottom: 'calc(5.5rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="ui-button-primary w-full text-base py-3 shadow-lg"
        >
          {isGenerating ? 'Generating Protocol…' : 'Generate 30-Day Reversal Protocol'}
        </button>
        <p className="text-[12px] text-center text-[#7A9A82] mt-2">
          Tip: leave fields blank if you don't have the value. We'll work with what you provide.
        </p>
      </div>
    </div>
    </>
  );
};

// ─── Helpers ────────────────────────────────────────────────────────────────

const FormSection: React.FC<{
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}> = ({ title, icon: Icon, children }) => (
  <div className="space-y-2">
    <div className="flex items-center gap-2 pb-1 border-b border-[#EDE7D9]">
      <Icon className="h-3.5 w-3.5 text-[#2D5A3D]" />
      <h3 className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D]">{title}</h3>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{children}</div>
  </div>
);

const NumField: React.FC<{
  label: string;
  hint?: string;
  placeholder?: string;
  value?: number;
  onChange: (v: string) => void;
}> = ({ label, hint, placeholder, value, onChange }) => (
  <div>
    <label className="block text-xs font-medium text-[#2D5A3D] mb-1">
      {label}
      {hint && <span className="text-[12px] text-[#7A9A82] ml-1">({hint})</span>}
    </label>
    <input
      type="number"
      step="0.1"
      placeholder={placeholder}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      className="ui-input w-full text-sm"
    />
  </div>
);

// ─── Protocol View (after generation) ───────────────────────────────────────

const ProtocolView: React.FC<{ protocol: ReversalProtocol; onReset: () => void }> = ({ protocol, onReset }) => {
  const [activePhaseId, setActivePhaseId] = useState<'clean' | 'heal' | 'maintain'>('clean');
  const activePhase = protocol.phases.find((p) => p.id === activePhaseId)!;

  const handlePrint = () => {
    const html = renderProtocolAsHtml(protocol);
    const win = window.open('', 'Print Protocol', 'width=900,height=700');
    if (win) {
      win.document.write(html);
      win.document.close();
      win.print();
    }
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto px-2">
      {/* Header */}
      <Card className="tint-emerald border-[#EDE7D9] overflow-hidden relative">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#FDF3DC]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-5">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
              Your 30-Day Protocol
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#1A3D28]">
            Reversal Plan Generated
          </h1>
          <p className="text-sm text-[#2D5A3D] mt-2 leading-relaxed">{protocol.summary.en}</p>
          {isHindiUser && (
            <p className="text-xs text-[#2D5A3D] italic mt-2 leading-relaxed font-hindi">{protocol.summary.hi}</p>
          )}
          {isTeluguUser && (protocol.summary as any).te && (
            <p className="text-xs text-[#2D5A3D] italic mt-2 leading-relaxed font-telugu">{(protocol.summary as any).te}</p>
          )}
          {isKannadaUser && (protocol.summary as any).kn && (
            <p className="text-xs text-[#2D5A3D] italic mt-2 leading-relaxed font-kannada">{(protocol.summary as any).kn}</p>
          )}
        </CardContent>
      </Card>

      {/* Identified Conditions */}
      <Card>
        <CardContent className="pt-4 pb-4">
          <h2 className="text-sm font-bold text-[#1A3D28] mb-3 flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#2D5A3D]" />
            Identified Root Causes ({protocol.identifiedConditions.length})
          </h2>
          <div className="space-y-3">
            {protocol.identifiedConditions.map((cond, i) => (
              <div
                key={i}
                className={`rounded-lg border p-3 ${
                  cond.severity === 'severe'
                    ? 'bg-red-50/60 border-red-200'
                    : cond.severity === 'moderate'
                    ? 'bg-[#FDF3DC]/60 border-[#FDF3DC]'
                    : 'bg-[#E8F2EB]/60 border-[#E8F2EB]'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="text-sm font-bold text-[#1A3D28] capitalize">
                    {cond.id.replace(/_/g, ' ')}
                  </p>
                  <span
                    className={`text-[12px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      cond.severity === 'severe'
                        ? 'bg-red-200 text-red-900'
                        : cond.severity === 'moderate'
                        ? 'bg-[#FDF3DC] text-[#C9963A]'
                        : 'bg-[#E8F2EB] text-[#1A3D28]'
                    }`}
                  >
                    {cond.severity}
                  </span>
                </div>
                <p className="text-xs text-[#2D5A3D]">
                  <span className="font-semibold">{cond.triggerMetric.name}:</span> {cond.triggerMetric.value}
                  {cond.triggerMetric.unit ? ` ${cond.triggerMetric.unit}` : ''} (target {cond.triggerMetric.reference})
                </p>
                <p className="text-xs text-[#2D5A3D] mt-1.5">{cond.rootCause.en}</p>
                {isHindiUser && cond.rootCause.hi !== cond.rootCause.en && (
                  <p className="text-xs text-[#7A9A82] italic mt-1 font-hindi">{cond.rootCause.hi}</p>
                )}
                <div className="mt-2 pt-2 border-t border-[#EDE7D9]">
                  <p className="text-[12px] font-bold text-[#1A3D28] mb-1">Expected change by Day 30:</p>
                  <p className="text-xs text-[#2D5A3D]">{cond.expectedLabChange.en}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Phase tabs */}
      <div className="grid grid-cols-3 bg-[#EDE7D9] rounded-lg p-1 gap-1">
        {protocol.phases.map((p) => (
          <button
            key={p.id}
            onClick={() => setActivePhaseId(p.id)}
            className={`py-2 px-2 rounded-md text-xs font-bold transition-all ${
              activePhaseId === p.id
                ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm'
                : 'text-[#2D5A3D] hover:text-[#1A3D28]'
            }`}
          >
            <div>{p.title.en}</div>
            <div className="text-[12px] font-normal text-[#7A9A82]">Day {p.dayRange.start}–{p.dayRange.end}</div>
          </button>
        ))}
      </div>

      {/* Active phase content */}
      <PhaseCard phase={activePhase} />

      {/* Expected outcome */}
      <Card className="tint-sky">
        <CardContent className="pt-4 pb-4">
          <h2 className="text-sm font-bold text-[#1A3D28] mb-2 flex items-center gap-2">
            <TrendingDown className="h-4 w-4" />
            Expected Outcome{isHindiUser ? ' / अपेक्षित परिणाम' : isTeluguUser ? ' / అంచనా ఫలితం' : isKannadaUser ? ' / ನಿರೀಕ್ಷಿತ ಫಲಿತಾಂಶ' : ''}
          </h2>
          <pre className="text-xs text-[#2D5A3D] whitespace-pre-wrap font-sans">{protocol.expectedOutcome.en}</pre>
          {isHindiUser && protocol.expectedOutcome.hi !== protocol.expectedOutcome.en && (
            <pre className="text-xs text-[#2D5A3D] italic whitespace-pre-wrap font-sans mt-2 font-hindi">{protocol.expectedOutcome.hi}</pre>
          )}
        </CardContent>
      </Card>

      {/* Monitoring */}
      <Card className="tint-amber">
        <CardContent className="pt-4 pb-4">
          <h2 className="text-sm font-bold text-[#C9963A] mb-2 flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Monitoring Schedule{isHindiUser ? ' / निगरानी' : isTeluguUser ? ' / పర్యవేక్షణ' : isKannadaUser ? ' / ಮೇಲ್ವಿಚಾರಣೆ' : ''}
          </h2>
          <ol className="space-y-1.5">
            {protocol.monitoringSchedule.en.map((step, i) => (
              <li key={i} className="text-xs text-[#2D5A3D] flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#C9963A] shrink-0 mt-0.5" />
                <div>
                  <div>{step}</div>
                  {isHindiUser && protocol.monitoringSchedule.hi[i] && protocol.monitoringSchedule.hi[i] !== step && (
                    <div className="text-[#7A9A82] italic font-hindi">{protocol.monitoringSchedule.hi[i]}</div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {/* Disclaimer */}
      <Card className="bg-red-50/60 border-red-200">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-red-900">Important Safety Notice{isHindiUser ? ' / सुरक्षा सूचना' : isTeluguUser ? ' / భద్రతా సూచన' : isKannadaUser ? ' / ಸುರಕ್ಷತಾ ಸೂಚನೆ' : ''}</h2>
              <p className="text-xs text-[#2D5A3D]">{protocol.disclaimer.en}</p>
              {isHindiUser && protocol.disclaimer.hi !== protocol.disclaimer.en && (
                <p className="text-xs text-[#2D5A3D] italic font-hindi">{protocol.disclaimer.hi}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reset */}
      <div className="grid grid-cols-2 gap-2 mt-4">
        <button
          onClick={handlePrint}
          className="ui-button-primary flex items-center justify-center gap-1.5"
        >
          <Printer className="h-4 w-4" />
          Print / Save as PDF
        </button>
        <button onClick={onReset} className="ui-button-secondary">
          Generate Different Protocol
        </button>
      </div>
    </div>
  );
};

const PhaseCard: React.FC<{ phase: ProtocolPhase }> = ({ phase }) => (
  <Card className="tint-emerald">
    <CardContent className="pt-4 pb-4 space-y-4">
      <div>
        <h2 className="text-base font-bold text-[#1A3D28]">{phase.title.en}</h2>
        {isHindiUser && phase.title.hi !== phase.title.en && (
          <p className="text-xs text-[#2D5A3D] italic font-hindi">{phase.title.hi}</p>
        )}
        <p className="text-[12px] text-[#1A3D28] font-bold mt-1">
          Day {phase.dayRange.start}–{phase.dayRange.end} · {phase.focus.en}
        </p>
        {isHindiUser && phase.focus.hi !== phase.focus.en && (
          <p className="text-[12px] text-[#2D5A3D] italic font-hindi">{phase.focus.hi}</p>
        )}
      </div>

      <div className="bg-white/60 rounded-lg p-3 border border-[#EDE7D9]">
        <p className="text-xs font-bold text-[#1A3D28] mb-1">What Happens</p>
        <p className="text-xs text-[#2D5A3D]">{phase.whatHappens.en}</p>
        {isHindiUser && phase.whatHappens.hi !== phase.whatHappens.en && (
          <p className="text-xs text-[#2D5A3D] italic mt-1 font-hindi">{phase.whatHappens.hi}</p>
        )}
      </div>

      <div>
        <p className="text-xs font-bold text-[#1A3D28] mb-2">Daily Instructions{isHindiUser ? ' / दैनिक निर्देश' : isTeluguUser ? ' / రోజువారీ సూచనలు' : isKannadaUser ? ' / ದೈನಂದಿನ ಸೂಚನೆಗಳು' : ''}</p>
        <ol className="space-y-1.5">
          {phase.dailyInstructions.en.map((step, i) => (
            <li key={i} className="text-xs text-[#2D5A3D] flex items-start gap-2">
              <span className="font-bold text-[#2D5A3D] shrink-0">{i + 1}.</span>
              <div>
                <div>{step}</div>
                {isHindiUser && phase.dailyInstructions.hi[i] && phase.dailyInstructions.hi[i] !== step && (
                  <div className="text-[#7A9A82] italic font-hindi">{phase.dailyInstructions.hi[i]}</div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      {phase.recommendedJuices.length > 0 && (
        <div>
          <p className="text-xs font-bold text-[#1A3D28] mb-2">Recommended Therapeutic Juices</p>
          <div className="flex flex-wrap gap-1.5">
            {phase.recommendedJuices.map((j) => (
              <span
                key={j.id}
                className="text-[12px] px-2 py-1 bg-white/70 border border-[#E8F2EB] rounded-full text-[#1A3D28]"
              >
                {j.name.en}
              </span>
            ))}
          </div>
        </div>
      )}

      {phase.pinnedLessons.length > 0 && (
        <div>
          <p className="text-xs font-bold text-[#1A3D28] mb-2 flex items-center gap-1.5">
            <BookOpen className="h-3 w-3" />
            Lessons for This Phase
          </p>
          <div className="space-y-1">
            {phase.pinnedLessons.map((l) => (
              <div key={l.day} className="text-[12px] text-[#2D5A3D] flex items-start gap-2">
                <span className="font-bold text-[#2D5A3D] shrink-0">Day {l.day}</span>
                <span>{l.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {phase.warnings && (
        <div className="bg-[#FDF3DC] border border-[#FDF3DC] rounded-lg p-3">
          <p className="text-xs font-bold text-[#C9963A] mb-1 flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" />
            Warning{isHindiUser ? ' / सावधानी' : isTeluguUser ? ' / హెచ్చరిక' : isKannadaUser ? ' / ಎಚ್ಚರಿಕೆ' : ''}
          </p>
          <p className="text-xs text-[#2D5A3D]">{phase.warnings.en}</p>
          {isHindiUser && phase.warnings.hi !== phase.warnings.en && (
            <p className="text-xs text-[#2D5A3D] italic mt-1 font-hindi">{phase.warnings.hi}</p>
          )}
        </div>
      )}
    </CardContent>
  </Card>
);

// ─── Print HTML Generator ──────────────────────────────────────────────────

function renderProtocolAsHtml(protocol: ReversalProtocol): string {
  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

  const conditionsHtml = protocol.identifiedConditions
    .map(
      (c) => `
    <div class="condition severity-${c.severity}">
      <div class="condition-header">
        <strong>${c.id.replace(/_/g, ' ').toUpperCase()}</strong>
        <span class="severity-badge">${c.severity}</span>
      </div>
      <p class="trigger"><strong>${c.triggerMetric.name}:</strong> ${c.triggerMetric.value}${c.triggerMetric.unit ? ` ${c.triggerMetric.unit}` : ''} (target ${c.triggerMetric.reference})</p>
      <p class="root-cause">${c.rootCause.en}</p>
      <p class="expected"><strong>Expected by Day 30:</strong> ${c.expectedLabChange.en}</p>
    </div>
  `,
    )
    .join('');

  const phasesHtml = protocol.phases
    .map(
      (p) => `
    <div class="phase">
      <div class="phase-header">
        <h2>${p.title.en}</h2>
        <span class="phase-range">Day ${p.dayRange.start}–${p.dayRange.end}</span>
      </div>
      <p class="phase-focus"><em>${p.focus.en}</em></p>
      <p class="phase-what">${p.whatHappens.en}</p>
      <h3>Daily Instructions</h3>
      <ol>${p.dailyInstructions.en.map((s) => `<li>${s}</li>`).join('')}</ol>
      ${p.recommendedJuices.length ? `<h3>Recommended Therapeutic Juices</h3><ul>${p.recommendedJuices.map((j) => `<li>${j.name.en}</li>`).join('')}</ul>` : ''}
      ${p.pinnedLessons.length ? `<h3>Pinned Lessons</h3><ul>${p.pinnedLessons.map((l) => `<li>Day ${l.day} — ${l.title}</li>`).join('')}</ul>` : ''}
      ${p.warnings ? `<div class="warning"><strong>⚠ Warning:</strong> ${p.warnings.en}</div>` : ''}
    </div>
  `,
    )
    .join('');

  const monitoringHtml = protocol.monitoringSchedule.en.map((s) => `<li>${s}</li>`).join('');

  return `<!DOCTYPE html>
<html>
<head>
  <title>30-Day Reversal Protocol</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; line-height: 1.5; color: #4A4A4A; font-size: 11pt; }
    .container { max-width: 800px; margin: auto; }
    .header { border-bottom: 2px solid #2D5A3D; padding-bottom: 1rem; margin-bottom: 1.5rem; }
    .header h1 { color: #2D5A3D; margin: 0; font-size: 22pt; }
    .header .subtitle { color: #7A7A7A; font-size: 10pt; margin: 0.25rem 0; }
    .header .meta { font-size: 9pt; color: #4A4A4A; margin-top: 0.5rem; }
    .summary { background: #E8F2EB; border-left: 4px solid #2D5A3D; padding: 0.75rem 1rem; margin: 1rem 0; font-size: 10pt; }
    h2 { color: #2D5A3D; font-size: 14pt; margin: 1rem 0 0.25rem 0; }
    h3 { color: #4A4A4A; font-size: 10pt; text-transform: uppercase; letter-spacing: 0.05em; margin: 0.75rem 0 0.25rem 0; }
    .condition { border: 1px solid; border-radius: 6px; padding: 0.5rem 0.75rem; margin-bottom: 0.5rem; page-break-inside: avoid; }
    .severity-severe { background: #FDECEA; border-color: #EDE7D9; }
    .severity-moderate { background: #FDF3DC; border-color: #EDE7D9; }
    .severity-mild { background: #E8F2EB; border-color: #EDE7D9; }
    .condition-header { display: flex; justify-content: space-between; align-items: center; }
    .severity-badge { font-size: 8pt; font-weight: bold; padding: 0.1rem 0.4rem; border-radius: 3px; background: rgba(0,0,0,0.1); text-transform: uppercase; }
    .trigger { font-size: 9pt; margin: 0.25rem 0; }
    .root-cause { font-size: 9pt; color: #4A4A4A; margin: 0.25rem 0; }
    .expected { font-size: 9pt; color: #2D5A3D; margin: 0.25rem 0; }
    .phase { border: 1px solid #EDE7D9; border-radius: 6px; padding: 0.75rem 1rem; margin-bottom: 0.75rem; background: #F7F3EC; page-break-inside: avoid; }
    .phase-header { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #EDE7D9; padding-bottom: 0.25rem; margin-bottom: 0.5rem; }
    .phase-range { font-size: 9pt; color: #7A7A7A; font-weight: bold; }
    .phase-focus { font-size: 9pt; color: #2D5A3D; }
    .phase-what { font-size: 9.5pt; color: #4A4A4A; margin: 0.5rem 0; }
    ol, ul { font-size: 9.5pt; margin: 0.25rem 0; padding-left: 1.5rem; }
    li { margin: 0.15rem 0; }
    .warning { background: #FDF3DC; border: 1px solid #EDE7D9; border-radius: 4px; padding: 0.4rem 0.6rem; margin-top: 0.5rem; font-size: 9pt; }
    .monitoring { background: #F7F3EC; border-radius: 6px; padding: 0.75rem 1rem; margin-top: 1rem; page-break-inside: avoid; }
    .disclaimer { background: #FDECEA; border: 1px solid #EDE7D9; border-radius: 6px; padding: 0.75rem 1rem; margin-top: 1rem; font-size: 9pt; page-break-inside: avoid; }
    .disclaimer h3 { color: #C0392B; }
    .footer { margin-top: 1.5rem; padding-top: 0.5rem; border-top: 1px solid #EDE7D9; font-size: 8pt; color: #A8A8A8; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>30-Day Reversal Protocol</h1>
      <p class="subtitle">Zoro NutriDiet · Heal From The Root · Dr. Srinivas Patel Punyala</p>
      <p class="meta"><strong>Generated:</strong> ${today}</p>
    </div>

    <div class="summary">${protocol.summary.en}</div>

    <h2>Identified Root Causes (${protocol.identifiedConditions.length})</h2>
    ${conditionsHtml}

    <h2 style="margin-top: 1.5rem;">3-Phase Plan</h2>
    ${phasesHtml}

    <div class="monitoring">
      <h2 style="margin-top: 0;">Monitoring Schedule</h2>
      <ol>${monitoringHtml}</ol>
    </div>

    <div class="disclaimer">
      <h3>⚠ Important Safety Notice</h3>
      <p>${protocol.disclaimer.en}</p>
    </div>

    <div class="footer">Zoro NutriDiet · Generated ${today} · This protocol is educational and does not replace medical advice.</div>
  </div>
</body>
</html>`;
}

export default ReversalProtocolScreen;

