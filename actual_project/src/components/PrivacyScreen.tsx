import React, { useState } from 'react';
import {
  Shield,
  Download,
  Trash2,
  AlertTriangle,
  Check,
  ScrollText,
  CalendarClock,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useConsents, CONSENT_DEFINITIONS, type ConsentDefinition } from '../hooks/useConsents';
import { useAccountDeletion, exportAllData } from '../hooks/useAccountDeletion';
import { readPatientLanguage, type SupportedLang } from '../utils/multilingualSafety';

// ─────────────────────────────────────────────────────────────
// CONSENT TOGGLE
// ─────────────────────────────────────────────────────────────
const ConsentToggle: React.FC<{
  def: ConsentDefinition;
  granted: boolean;
  onToggle: () => void;
}> = ({ def, granted, onToggle }) => (
  <div className="flex items-start gap-3 p-4 rounded-lg border bg-white/60">
    <button
      onClick={onToggle}
      role="switch"
      aria-checked={granted}
      aria-label={`Toggle consent for ${def.label}`}
      className={`relative inline-flex h-6 w-11 shrink-0 mt-0.5 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
        granted ? 'bg-primary' : 'bg-muted-foreground/30'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#F7F3EC] shadow-lg ring-0 transition ${
          granted ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 flex-wrap">
        <h4 className="font-semibold text-[14px] leading-tight">{def.label}</h4>
        {def.required && (
          <Badge variant="outline" className="text-[12px] py-0 px-1.5 bg-[#FDF3DC] border-[#FDF3DC] text-[#C9963A]">
            Required
          </Badge>
        )}
      </div>
      <p className="text-[12px] text-muted-foreground leading-snug mt-1">
        {def.description}
      </p>
    </div>
  </div>
);

// R98-I (2026-05-28): multilingual aria-label for delete confirm input — Finding #9 MEDIUM accessibility, patient-safety critical (irreversible deletion).
const DELETE_ARIA_LABELS: Record<'en'|'hi'|'kn'|'te', string> = {
  en: 'Type the word DELETE in capital letters to confirm account deletion',
  hi: 'खाता हटाने की पुष्टि के लिए DELETE शब्द बड़े अक्षरों में लिखें',
  te: 'ఖాతా తొలగింపును నిర్ధారించడానికి DELETE పదాన్ని పెద్ద అక్షరాలతో టైప్ చేయండి',
  kn: 'ಖಾತೆ ಅಳಿಸುವಿಕೆಯನ್ನು ದೃಢೀಕರಿಸಲು DELETE ಎಂಬ ಪದವನ್ನು ದೊಡ್ಡ ಅಕ್ಷರಗಳಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ',
};

// ─────────────────────────────────────────────────────────────
// MAIN SCREEN
// ─────────────────────────────────────────────────────────────
const _psLang = (typeof window !== 'undefined') ? (localStorage.getItem('zoro_language') ?? 'en') : 'en';
const isHindiUser: boolean = _psLang === 'hi';
const isTeluguUser: boolean = _psLang === 'te';
const isKannadaUser: boolean = _psLang === 'kn';

const PrivacyScreen: React.FC = () => {
  const { consents, setConsent, auditLog } = useConsents();
  const { isScheduled, daysRemaining, scheduleDelete, cancelDelete, gracePeriodDays } =
    useAccountDeletion();

  const [exportInProgress, setExportInProgress] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [showAuditLog, setShowAuditLog] = useState(false);

  // R98-I: language-aware aria-label for delete confirm input
  const lang = readPatientLanguage();
  const deleteAriaLabel = DELETE_ARIA_LABELS[lang];

  const handleExport = async () => {
    setExportInProgress(true);
    try {
      // Small artificial delay so user sees the spinner
      await new Promise(r => setTimeout(r, 600));
      const data = exportAllData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const today = new Date().toISOString().split('T')[0];
      a.download = `zoro-nutridiet-data-${today}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setExportInProgress(false);
    }
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') return;
    scheduleDelete();
    setDeleteDialogOpen(false);
    setDeleteConfirmText('');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* ✨ Healing-window banner */}
      <div className="relative rounded-[20px] overflow-hidden border border-[#EDE7D9] bg-gradient-to-br from-[#E8F2EB] via-[#FDF3DC] to-[#FDF3DC] p-6">
        <div className="absolute -top-6 -right-4 w-32 h-32 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#C8E0CE]/30 blur-2xl pointer-events-none" aria-hidden />
        <div className="absolute -bottom-8 -left-6 w-28 h-28 rounded-full bg-gradient-to-tr from-[#C8E0CE]/40 to-[#C8E0CE]/30 blur-2xl pointer-events-none" aria-hidden />
        <div className="relative text-center">
          <p className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28] mb-2">
            <Shield className="h-3.5 w-3.5" /> Privacy & Data
          </p>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#2D5A3D] to-[#1A3D28] bg-clip-text text-transparent">
            Your Data, Your Control
          </h1>
          <p className="text-sm text-[#2D5A3D] italic mt-2 max-w-2xl mx-auto">
            Your health data belongs to you. Manage what Zoro can do with it, download it anytime, or delete your account.
          </p>
          <p className="text-[12px] text-[#7A9A82] italic mt-1 max-w-2xl mx-auto">
            {isHindiUser ? 'आपका डेटा, आपका अधिकार — DPDPA 2023 compliant' : isTeluguUser ? 'మీ డేటా, మీ హక్కు — DPDPA 2023 compliant' : isKannadaUser ? 'ನಿಮ್ಮ ಡೇಟಾ, ನಿಮ್ಮ ಹಕ್ಕು — DPDPA 2023 compliant' : 'Your data, your rights — DPDPA 2023 compliant'}
          </p>
        </div>
      </div>

      {/* Deletion in progress banner */}
      {isScheduled && (
        <Card className="border-2 border-red-300 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-bold text-red-900">
                  Account deletion scheduled — {daysRemaining} days remaining
                </h3>
                <p className="text-[13px] text-red-800 mt-1">
                  Your account will be permanently deleted in {daysRemaining} day{daysRemaining === 1 ? '' : 's'}.
                  All your data will be wiped. You can cancel anytime before then.
                </p>
                <Button
                  onClick={cancelDelete}
                  variant="outline"
                  size="sm"
                  className="mt-3 bg-[#F7F3EC] border-red-300 text-red-800 hover:bg-red-100"
                >
                  <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                  Cancel deletion
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ─────────── SECTION 1: GRANULAR CONSENTS ─────────── */}
      <Card className="tint-mint">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Check className="h-5 w-5 text-[#2D5A3D]" />
            <CardTitle className="text-lg">Your Consents</CardTitle>
          </div>
          <CardDescription>
            Each consent below is independent. You can grant or revoke any of them at any time, and the change is logged for your records.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {CONSENT_DEFINITIONS.map(def => (
            <ConsentToggle
              key={def.id}
              def={def}
              granted={consents[def.id]?.granted ?? false}
              onToggle={() => setConsent(def.id, !(consents[def.id]?.granted ?? false))}
            />
          ))}

          {/* Audit log expand */}
          <button
            onClick={() => setShowAuditLog(s => !s)}
            className="text-[12px] font-semibold text-primary hover:underline flex items-center gap-1.5 pt-2"
          >
            <ScrollText className="h-3.5 w-3.5" />
            {showAuditLog ? 'Hide' : 'View'} consent history ({auditLog.length} events)
          </button>

          {showAuditLog && (
            <div className="rounded-md border bg-white/60 p-3 max-h-48 overflow-y-auto">
              {auditLog.length === 0 ? (
                <p className="text-[12px] text-muted-foreground text-center py-3">
                  No changes yet. This log shows every consent grant or revoke with timestamp.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {auditLog
                    .slice()
                    .reverse()
                    .map((ev, i) => (
                      <li key={i} className="text-[11.5px] flex items-start gap-2">
                        <span
                          className={`shrink-0 w-1.5 h-1.5 rounded-full mt-1.5 ${
                            ev.granted ? 'bg-[#2D5A3D]' : 'bg-red-500'
                          }`}
                        />
                        <span className="flex-1">
                          <span className="font-mono text-muted-foreground">
                            {new Date(ev.at).toLocaleString()}
                          </span>
                          {' — '}
                          <span className="font-semibold">{ev.consentId}</span>
                          {' '}
                          <span className={ev.granted ? 'text-[#2D5A3D]' : 'text-red-700'}>
                            {ev.granted ? 'granted' : 'revoked'}
                          </span>
                        </span>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ─────────── SECTION 2: DATA EXPORT ─────────── */}
      <Card className="tint-sky">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Download className="h-5 w-5 text-[#2D5A3D]" />
            <CardTitle className="text-lg">Download Your Data</CardTitle>
          </div>
          <CardDescription>
            Get a complete copy of every piece of data Zoro stores about you, in a portable JSON file. Your right under DPDPA 2023.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg bg-white/60 p-4 space-y-3">
            <p className="text-[13px] text-foreground">
              The export includes: profile, daily logs, reminders, lessons read, streaks, water/sleep tracking, custom recipes, saved plans, and your full consent history.
            </p>
            <Button
              onClick={handleExport}
              disabled={exportInProgress}
              className="bg-[#C9963A] hover:bg-[#2D5A3D] text-white w-full sm:w-auto"
            >
              {exportInProgress ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Preparing your data...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Download my data (.json)
                </>
              )}
            </Button>
            <p className="text-[12px] text-muted-foreground italic">
              The file downloads to your device. Currently exports local data only —
              cloud-stored data export will be added with the backend.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ─────────── SECTION 3: ACCOUNT DELETION ─────────── */}
      <Card className="tint-sepia">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Trash2 className="h-5 w-5 text-[#C9963A]" />
            <CardTitle className="text-lg">Delete Your Account</CardTitle>
          </div>
          <CardDescription>
            Permanently delete your account and all associated data. There's a {gracePeriodDays}-day grace period in case you change your mind.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg bg-white/60 p-4 space-y-3">
            <div className="flex items-start gap-2">
              <CalendarClock className="h-4 w-4 text-[#C9963A] mt-0.5 shrink-0" />
              <div>
                <p className="text-[13px] font-semibold">How it works</p>
                <ul className="text-[12px] text-muted-foreground mt-1.5 space-y-1 list-disc list-inside">
                  <li>You schedule deletion today.</li>
                  <li>For the next {gracePeriodDays} days, you can cancel anytime.</li>
                  <li>After {gracePeriodDays} days, all data is permanently wiped.</li>
                  <li>This includes daily logs, lessons, streaks, reminders — everything.</li>
                </ul>
              </div>
            </div>
            <Separator />
            {!isScheduled ? (
              <Button
                onClick={() => setDeleteDialogOpen(true)}
                variant="destructive"
                className="w-full sm:w-auto"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Schedule account deletion
              </Button>
            ) : (
              <p className="text-[12px] text-muted-foreground italic">
                Deletion is already scheduled — see banner above to cancel.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Footer note */}
      <p className="text-[12px] text-muted-foreground italic text-center pb-4">
        Zoro NutriDiet is committed to DPDPA 2023 compliance. All data processing
        is granular, auditable, and revocable. For questions, contact{' '}
        <span className="font-mono">privacy@zoronutridiet.com</span>.
      </p>

      {/* ─────────── DELETE CONFIRMATION DIALOG ─────────── */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md" lang={lang}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              Confirm account deletion
            </DialogTitle>
            <DialogDescription className="pt-2">
              This will schedule your account for permanent deletion in{' '}
              <strong>{gracePeriodDays} days</strong>. You can cancel anytime before then.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p id="delete-confirm-help" className="text-[13px]">
              To confirm, type <strong className="font-mono bg-muted px-1.5 py-0.5 rounded">DELETE</strong> below:
            </p>
            <Input
              id="delete-confirm-input"
              aria-label={deleteAriaLabel}
              aria-describedby="delete-confirm-help"
              aria-required="true"
              value={deleteConfirmText}
              onChange={e => setDeleteConfirmText(e.target.value)}
              placeholder="Type DELETE to confirm"
              autoFocus
            />
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setDeleteConfirmText('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
            >
              Schedule deletion
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PrivacyScreen;

