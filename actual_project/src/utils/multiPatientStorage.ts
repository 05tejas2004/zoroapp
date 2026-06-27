// ─────────────────────────────────────────────────────────────────────────────
// multiPatientStorage.ts — Storage for multi-patient profiles, clinical notes,
// voice notes, appointments, prescriptions. All localStorage. No API.
// ─────────────────────────────────────────────────────────────────────────────

const KEYS = {
  patients: 'zoro:patients_v1',
  activePatient: 'zoro:active_patient_v1',
  patientNotes: 'zoro:patient_notes_v1',
  voiceNotes: 'zoro:voice_notes_v1',
  appointments: 'zoro:appointments_v1',
  prescriptions: 'zoro:prescriptions_v1',
  steps: 'zoro:steps_v1',
  habits: 'zoro:habits_v1',
  language: 'zoro:language_v1',
};

// ─── MULTI-PATIENT PROFILES ───────────────────────────────────────────

export interface PatientRecord {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  phone?: string;
  conditions: string;        // free-text e.g., "PCOS, hypothyroid"
  startDate: string;         // YYYY-MM-DD
  notes?: string;
  /** Color tint for visual ID. */
  colorTint?: string;
  createdAt: string;
}

export function loadPatients(): PatientRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.patients);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function savePatient(patient: Omit<PatientRecord, 'id' | 'createdAt'>): PatientRecord {
  const all = loadPatients();
  const id = `pt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const newPatient: PatientRecord = { ...patient, id, createdAt: new Date().toISOString() };
  all.push(newPatient);
  localStorage.setItem(KEYS.patients, JSON.stringify(all));
  return newPatient;
}

export function updatePatient(id: string, updates: Partial<PatientRecord>): void {
  const all = loadPatients();
  const idx = all.findIndex(p => p.id === id);
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...updates };
    localStorage.setItem(KEYS.patients, JSON.stringify(all));
  }
}

export function deletePatient(id: string): void {
  const all = loadPatients().filter(p => p.id !== id);
  localStorage.setItem(KEYS.patients, JSON.stringify(all));
}

export function getActivePatientId(): string | null {
  return localStorage.getItem(KEYS.activePatient);
}

export function setActivePatientId(id: string | null): void {
  if (id) localStorage.setItem(KEYS.activePatient, id);
  else localStorage.removeItem(KEYS.activePatient);
}

// ─── PATIENT NOTES LOG ────────────────────────────────────────────────

export interface PatientNote {
  id: string;
  patientId: string;
  date: string;       // YYYY-MM-DD HH:mm
  category: 'observation' | 'compliance' | 'symptom' | 'progress' | 'concern' | 'general';
  text: string;
  /** Audio recording reference (base64 in voiceNotes). */
  voiceNoteId?: string;
}

export function loadPatientNotes(patientId?: string): PatientNote[] {
  try {
    const raw = localStorage.getItem(KEYS.patientNotes);
    const all = raw ? JSON.parse(raw) : [];
    return patientId ? all.filter((n: PatientNote) => n.patientId === patientId) : all;
  } catch { return []; }
}

export function saveNote(note: Omit<PatientNote, 'id'>): PatientNote {
  const all = loadPatientNotes();
  const id = `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const newNote: PatientNote = { ...note, id };
  all.push(newNote);
  all.sort((a, b) => b.date.localeCompare(a.date));
  localStorage.setItem(KEYS.patientNotes, JSON.stringify(all));
  return newNote;
}

export function deleteNote(id: string): void {
  const all = loadPatientNotes().filter(n => n.id !== id);
  localStorage.setItem(KEYS.patientNotes, JSON.stringify(all));
}

// ─── VOICE NOTES ──────────────────────────────────────────────────────

export interface VoiceNote {
  id: string;
  patientId?: string;
  date: string;
  /** Base64 audio data (typically WebM or WAV). */
  audioData: string;
  durationSeconds: number;
  title?: string;
}

export function loadVoiceNotes(patientId?: string): VoiceNote[] {
  try {
    const raw = localStorage.getItem(KEYS.voiceNotes);
    const all = raw ? JSON.parse(raw) : [];
    return patientId ? all.filter((n: VoiceNote) => n.patientId === patientId) : all;
  } catch { return []; }
}

export function saveVoiceNote(note: Omit<VoiceNote, 'id'>): VoiceNote {
  const all = loadVoiceNotes();
  const id = `voice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const newNote: VoiceNote = { ...note, id };
  all.push(newNote);
  all.sort((a, b) => b.date.localeCompare(a.date));
  localStorage.setItem(KEYS.voiceNotes, JSON.stringify(all));
  return newNote;
}

export function deleteVoiceNote(id: string): void {
  const all = loadVoiceNotes().filter(n => n.id !== id);
  localStorage.setItem(KEYS.voiceNotes, JSON.stringify(all));
}

// ─── APPOINTMENTS ─────────────────────────────────────────────────────

export interface Appointment {
  id: string;
  patientId?: string;
  patientName: string;
  date: string;       // YYYY-MM-DD
  time: string;       // HH:mm
  duration: number;   // minutes
  type: 'consultation' | 'followup' | 'lab_review' | 'phone' | 'video' | 'other';
  notes?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export function loadAppointments(): Appointment[] {
  try {
    const raw = localStorage.getItem(KEYS.appointments);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function saveAppointment(appt: Omit<Appointment, 'id'>): Appointment {
  const all = loadAppointments();
  const id = `appt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const newAppt: Appointment = { ...appt, id };
  all.push(newAppt);
  all.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  localStorage.setItem(KEYS.appointments, JSON.stringify(all));
  return newAppt;
}

export function updateAppointment(id: string, updates: Partial<Appointment>): void {
  const all = loadAppointments();
  const idx = all.findIndex(a => a.id === id);
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...updates };
    localStorage.setItem(KEYS.appointments, JSON.stringify(all));
  }
}

export function deleteAppointment(id: string): void {
  const all = loadAppointments().filter(a => a.id !== id);
  localStorage.setItem(KEYS.appointments, JSON.stringify(all));
}

// ─── PRESCRIPTIONS ────────────────────────────────────────────────────

export interface PrescriptionItem {
  type: 'supplement' | 'medication' | 'lifestyle';
  name: string;
  dose: string;
  timing: string;
  duration: string;
  notes?: string;
}

export interface PrescriptionRecord {
  id: string;
  patientId: string;
  patientName: string;
  date: string;       // YYYY-MM-DD
  items: PrescriptionItem[];
  followUpDate?: string;
  notes?: string;
}

export function loadPrescriptions(patientId?: string): PrescriptionRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.prescriptions);
    const all = raw ? JSON.parse(raw) : [];
    return patientId ? all.filter((p: PrescriptionRecord) => p.patientId === patientId) : all;
  } catch { return []; }
}

export function savePrescription(rx: Omit<PrescriptionRecord, 'id'>): PrescriptionRecord {
  const all = loadPrescriptions();
  const id = `rx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const newRx: PrescriptionRecord = { ...rx, id };
  all.push(newRx);
  all.sort((a, b) => b.date.localeCompare(a.date));
  localStorage.setItem(KEYS.prescriptions, JSON.stringify(all));
  return newRx;
}

export function deletePrescription(id: string): void {
  const all = loadPrescriptions().filter(p => p.id !== id);
  localStorage.setItem(KEYS.prescriptions, JSON.stringify(all));
}

// ─── STEP COUNTER ─────────────────────────────────────────────────────

export interface StepEntry {
  date: string;        // YYYY-MM-DD
  steps: number;
  source: 'manual' | 'device';
}

export function loadSteps(): StepEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.steps);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function saveSteps(entry: StepEntry): void {
  const all = loadSteps().filter(e => e.date !== entry.date);
  all.push(entry);
  all.sort((a, b) => b.date.localeCompare(a.date));
  localStorage.setItem(KEYS.steps, JSON.stringify(all));
}

// ─── LANGUAGE ─────────────────────────────────────────────────────────

export type SupportedLanguage = 'en' | 'hi' | 'te' | 'kn';

export function getLanguage(): SupportedLanguage {
  return (localStorage.getItem(KEYS.language) as SupportedLanguage) || 'en';
}

export function setLanguage(lang: SupportedLanguage): void {
  localStorage.setItem(KEYS.language, lang);
}
