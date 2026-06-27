# Lesson Audio Files

This folder holds pre-generated MP3 audio for each lesson (day-1.mp3, day-2.mp3, etc.).

**Why pre-generated?**
Audio is generated ONCE using a high-quality TTS API (OpenAI / ElevenLabs / Gemini), then served as static MP3 files. Every user worldwide hears the same premium-quality voice with **zero ongoing API cost**.

**Architecture (3-tier fallback in LessonModal.tsx):**
1. 🥇 Try `day-N.mp3` (this folder) — premium voice, instant, zero API
2. 🥈 Try Gemini TTS (if `VITE_GEMINI_API_KEY` is set) — neural voice, runtime API call
3. 🥉 Web Speech API (browser-native) — robotic but free, works offline

**How to generate the MP3 files:**
See `/scripts/README.md` for the audio-generation script and instructions.

**File specs:**
- Format: MP3
- Bitrate: ~64 kbps (good quality, ~120 KB per lesson)
- Total for all 50 lessons: ~6 MB
- Naming: `day-1.mp3`, `day-2.mp3`, ..., `day-50.mp3`

**Status:** Folder currently empty (Phase 1 infrastructure only). Sir will run the generation script later with an API key to populate.
