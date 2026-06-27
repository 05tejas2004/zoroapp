import React, { useState, useRef } from 'react';
import { ChevronLeft, FileText, Plus, Trash2, Mic, MicOff, Play, Pause } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import {
  loadPatientNotes, saveNote, deleteNote, loadPatients, getActivePatientId,
  loadVoiceNotes, saveVoiceNote, deleteVoiceNote,
  type PatientNote, type VoiceNote,
} from '../utils/multiPatientStorage';

interface Props { navigateTo: (tab: string) => void; }

const CATEGORIES: { value: PatientNote['category']; label: string; emoji: string }[] = [
  { value: 'observation', label: 'Observation', emoji: '👁️' },
  { value: 'compliance', label: 'Compliance', emoji: '✅' },
  { value: 'symptom', label: 'Symptom', emoji: '🩺' },
  { value: 'progress', label: 'Progress', emoji: '📈' },
  { value: 'concern', label: 'Concern', emoji: '⚠️' },
  { value: 'general', label: 'General', emoji: '📝' },
];

const PatientNotesLog: React.FC<Props> = ({ navigateTo }) => {
  const activeId = getActivePatientId();
  const patients = loadPatients();
  const activePatient = patients.find(p => p.id === activeId);
  const [selectedPatientId, setSelectedPatientId] = useState<string>(activeId || 'all');
  const [notes, setNotes] = useState<PatientNote[]>(loadPatientNotes(selectedPatientId === 'all' ? undefined : selectedPatientId));
  const [voiceNotes, setVoiceNotes] = useState<VoiceNote[]>(loadVoiceNotes(selectedPatientId === 'all' ? undefined : selectedPatientId));
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<{ category: PatientNote['category']; text: string }>({ category: 'general', text: '' });
  const [recording, setRecording] = useState(false);
  const [audioPreview, setAudioPreview] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const refreshLists = (patientId: string) => {
    setNotes(loadPatientNotes(patientId === 'all' ? undefined : patientId));
    setVoiceNotes(loadVoiceNotes(patientId === 'all' ? undefined : patientId));
  };

  const handlePatientChange = (id: string) => {
    setSelectedPatientId(id);
    refreshLists(id);
  };

  const handleSaveNote = () => {
    if (!form.text || selectedPatientId === 'all') return;
    saveNote({
      patientId: selectedPatientId,
      date: new Date().toISOString(),
      category: form.category,
      text: form.text,
    });
    setForm({ category: 'general', text: '' });
    setShowForm(false);
    refreshLists(selectedPatientId);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      mediaRecorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          setAudioPreview(reader.result as string);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(t => t.stop());
      };
      mediaRecorder.start();
      setRecording(true);
    } catch (err) {
      alert('Microphone access denied. Please grant mic permission in browser settings.');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const saveVoiceRecording = () => {
    if (!audioPreview || selectedPatientId === 'all') return;
    const audio = new Audio(audioPreview);
    audio.onloadedmetadata = () => {
      saveVoiceNote({
        patientId: selectedPatientId,
        date: new Date().toISOString(),
        audioData: audioPreview,
        durationSeconds: Math.round(audio.duration || 0),
        title: `Note ${new Date().toLocaleString()}`,
      });
      setAudioPreview(null);
      refreshLists(selectedPatientId);
    };
  };

  const playVoiceNote = (note: VoiceNote) => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    if (playingId === note.id) {
      setPlayingId(null);
      return;
    }
    const audio = new Audio(note.audioData);
    audioElRef.current = audio;
    audio.onended = () => setPlayingId(null);
    audio.play();
    setPlayingId(note.id);
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto px-2 pb-10">
      <button onClick={() => navigateTo('features_hub')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]">
        <ChevronLeft className="h-4 w-4" /> Back to All Features
      </button>

      <Card className="bg-gradient-to-br from-[#FDF3DC] to-[#FDF3DC] border-[#EDE7D9]">
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">Patient Notes · रोगी नोट्स</p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#2D5A3D] to-[#1A3D28] bg-clip-text text-transparent">
            Clinical Notes Log
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">Text notes + voice recordings · per patient · stored locally</p>
        </CardContent>
      </Card>

      <div>
        <label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Filter by Patient</label>
        <select value={selectedPatientId} onChange={(e) => handlePatientChange(e.target.value)} className="w-full h-9 px-2 text-sm border border-[#D5CCB8] rounded">
          <option value="all">All notes ({loadPatientNotes().length + loadVoiceNotes().length} total)</option>
          {patients.map(p => <option key={p.id} value={p.id}>{p.name} ({loadPatientNotes(p.id).length + loadVoiceNotes(p.id).length} notes)</option>)}
        </select>
        {selectedPatientId === 'all' && <p className="text-[12px] italic text-[#C9963A] mt-1">Select a patient to add new notes</p>}
      </div>

      {selectedPatientId !== 'all' && !showForm && !audioPreview && (
        <div className="flex gap-2">
          <Button onClick={() => setShowForm(true)} className="flex-1 bg-[#C9963A] hover:bg-[#2D5A3D] text-white">
            <Plus className="h-4 w-4 mr-1" /> Add Text Note
          </Button>
          {!recording ? (
            <Button onClick={startRecording} className="flex-1 bg-red-600 hover:bg-red-700 text-white">
              <Mic className="h-4 w-4 mr-1" /> Record Voice
            </Button>
          ) : (
            <Button onClick={stopRecording} className="flex-1 bg-red-700 hover:bg-red-800 text-white animate-pulse">
              <MicOff className="h-4 w-4 mr-1" /> Stop Recording
            </Button>
          )}
        </div>
      )}

      {audioPreview && (
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4 space-y-3">
            <p className="text-sm font-bold text-red-900">Voice Note Preview</p>
            <audio src={audioPreview} controls className="w-full" />
            <div className="flex gap-2">
              <Button onClick={saveVoiceRecording} className="flex-1 bg-[#2D5A3D] hover:bg-[#1A3D28] text-white">Save Voice Note</Button>
              <Button onClick={() => setAudioPreview(null)} variant="outline" className="flex-1">Discard</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {showForm && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <h3 className="text-sm font-bold text-[#1A3D28]">New Note</h3>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-1.5">
              {CATEGORIES.map(c => (
                <button key={c.value} onClick={() => setForm({...form, category: c.value})}
                  className={`p-2 rounded text-center text-[12px] font-semibold ${form.category === c.value ? 'bg-[#C9963A] text-white' : 'bg-[#F7F3EC] border border-[#D5CCB8] hover:bg-[#F7F3EC]'}`}>
                  <div className="text-lg">{c.emoji}</div>{c.label}
                </button>
              ))}
            </div>
            <textarea value={form.text} onChange={(e) => setForm({...form, text: e.target.value})}
              placeholder="Note text..." className="w-full h-24 p-2 border border-[#D5CCB8] rounded text-sm" />
            <div className="flex gap-2">
              <Button onClick={handleSaveNote} disabled={!form.text} className="flex-1 bg-[#C9963A] hover:bg-[#2D5A3D] text-white">Save</Button>
              <Button onClick={() => setShowForm(false)} variant="outline" className="flex-1">Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {(notes.length + voiceNotes.length) === 0 ? (
        <Card><CardContent className="p-6 text-center text-[#7A9A82]">
          <FileText className="h-10 w-10 text-[#C8E0CE] mx-auto mb-2" />
          <p className="text-sm font-semibold">No notes yet</p>
        </CardContent></Card>
      ) : (
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-[#2D5A3D]">{notes.length} text · {voiceNotes.length} voice notes</h3>
          {voiceNotes.map(v => (
            <Card key={v.id}>
              <CardContent className="p-3 flex items-center gap-3">
                <button onClick={() => playVoiceNote(v)} className="bg-red-100 hover:bg-red-200 p-2 rounded-full">
                  {playingId === v.id ? <Pause className="h-4 w-4 text-red-700" /> : <Play className="h-4 w-4 text-red-700" />}
                </button>
                <div className="flex-1">
                  <p className="text-xs font-bold text-[#2D5A3D]">🎙 {v.title}</p>
                  <p className="text-[12px] text-[#7A9A82]">{new Date(v.date).toLocaleString()} · {v.durationSeconds}s</p>
                </div>
                <button onClick={() => { deleteVoiceNote(v.id); refreshLists(selectedPatientId); }} className="text-red-600 hover:text-red-700">
                  <Trash2 className="h-4 w-4" />
                </button>
              </CardContent>
            </Card>
          ))}
          {notes.map(n => {
            const cat = CATEGORIES.find(c => c.value === n.category);
            return (
              <Card key={n.id}>
                <CardContent className="p-3">
                  <div className="flex items-start gap-2">
                    <span className="text-lg">{cat?.emoji}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-bold uppercase text-[#7A9A82]">{cat?.label}</span>
                        <span className="text-[12px] text-[#7A9A82]">{new Date(n.date).toLocaleString()}</span>
                      </div>
                      <p className="text-sm text-[#1A3D28] mt-1 whitespace-pre-wrap">{n.text}</p>
                    </div>
                    <button onClick={() => { deleteNote(n.id); refreshLists(selectedPatientId); }} className="text-red-600 hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default PatientNotesLog;

