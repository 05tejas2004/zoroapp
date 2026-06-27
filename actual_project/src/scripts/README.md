# Scripts

## 🎙️ generate-lesson-audio.ts

Pre-generates MP3 audio files for all 50 lessons using a TTS API. Run **once** when you have an API key; the MP3 files are then committed to the repo and every user worldwide plays the same premium-quality voice with **zero ongoing API cost**.

### Architecture (3-tier fallback in LessonModal.tsx)

```
USER clicks "Listen"
  ↓
🥇 Tier 1: Try /lessons/audio/day-N.mp3   ← Premium voice · Instant · ZERO API cost
  ↓ if file missing
🥈 Tier 2: Try Gemini TTS                  ← Neural voice · Runtime API · Per-use cost
  ↓ if no API key
🥉 Tier 3: Web Speech API                  ← Browser-native · Robotic · Always free
```

---

### 🚀 Quick start (run when you're ready)

**Step 1 — Install tsx (one-time):**
```bash
npm install -D tsx
```

**Step 2 — Choose a TTS provider and get an API key:**

| Provider | Best Value | Where to get key |
|---|---|---|
| **OpenAI TTS-HD** ⭐ recommended | $0.030/1K chars · One-time ~$2.70 for all 50 lessons | https://platform.openai.com/api-keys |
| **OpenAI TTS-1** (faster, slightly lower quality) | $0.015/1K chars · One-time ~$1.35 | Same as above |
| **ElevenLabs** (best quality) | Free tier 10K chars/month · Starter $5/month | https://elevenlabs.io/api |
| **Gemini TTS** | Free tier available | https://ai.google.dev/ |

**Step 3 — Set API key and run:**

```bash
# OpenAI (recommended — best price/quality)
export OPENAI_API_KEY=sk-...
npx tsx scripts/generate-lesson-audio.ts

# ElevenLabs (premium quality, limited free tier)
export ELEVENLABS_API_KEY=...
npx tsx scripts/generate-lesson-audio.ts

# Gemini
export GEMINI_API_KEY=...
npx tsx scripts/generate-lesson-audio.ts
```

**On Windows PowerShell:**
```powershell
$env:OPENAI_API_KEY="sk-..."
npx tsx scripts/generate-lesson-audio.ts
```

**On Windows CMD:**
```cmd
set OPENAI_API_KEY=sk-...
npx tsx scripts/generate-lesson-audio.ts
```

---

### 🎛️ Configuration (environment variables)

| Var | Default | Description |
|---|---|---|
| `TTS_PROVIDER` | auto-detect | `openai` / `elevenlabs` / `gemini` |
| `TTS_VOICE` | `onyx` (OpenAI) | OpenAI: `alloy` `echo` `fable` `onyx` `nova` `shimmer` · ElevenLabs: voice ID · Gemini: voice name |
| `OPENAI_MODEL` | `tts-1-hd` | `tts-1` (faster, cheaper) or `tts-1-hd` (slower, higher quality) |
| `ELEVENLABS_MODEL` | `eleven_turbo_v2_5` | ElevenLabs model ID |
| `FORCE` | unset | `FORCE=1` to regenerate even if MP3 exists |

---

### ✅ Idempotent behaviour

- Script is **safe to rerun**. It skips lessons whose MP3 already exists.
- Use `FORCE=1` to regenerate everything.
- Pending lessons (`themeTag` contains "pending") are skipped automatically.

---

### 📊 What you'll see when running

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎙️  Lesson Audio Generator
📦 Provider: OPENAI
   Model: tts-1-hd · Voice: onyx
📁 Output: C:/Users/Drsri/Desktop/zoro-app/public/lessons/audio
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎙️  [ 1/50] Fatty Liver, Insulin Resistance & Diabetes... (2143 chars)
✅ [ 1/50] Saved (124.5 KB)
🎙️  [ 2/50] 1967: How Research Framing Influenced Dietar... (1876 chars)
✅ [ 2/50] Saved (108.2 KB)
... (continues for all 50)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 SUMMARY
   Generated: 50
   Skipped:   0
   Failed:    0
   Total chars sent: 95,432
   Estimated cost:   ~$2.86
   Time:      67.3s
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

### 💡 Tips

- **Test with one lesson first**: Comment out lessons in `data/lessons.ts` temporarily, or just run once and stop after Day 1 to verify quality.
- **Compare voices**: Try `TTS_VOICE=onyx` then `TTS_VOICE=nova` on Day 1 — listen, pick favourite, regenerate all with `FORCE=1`.
- **Cost control**: Use `tts-1` instead of `tts-1-hd` for half the cost with still-good quality.
- **Resume after failure**: Just rerun — script skips already-generated files.

---

### 🎵 Voice recommendations for Heal From The Root content

**OpenAI voices:**
- `onyx` — Deep, calm, professional (recommended for medical content) ⭐
- `nova` — Warm, friendly, clear
- `shimmer` — Light, optimistic, gentle

**ElevenLabs voices:** See https://elevenlabs.io/app/voice-library for hundreds of options. Indian-accented voices available.

**Gemini voices:** Aoede, Kore, Charon — see Google AI Studio voice docs.

---

### 🔄 When new lessons are added (Day 34-50)

Just rerun the script:
```bash
export OPENAI_API_KEY=sk-...
npx tsx scripts/generate-lesson-audio.ts
```

It will only generate audio for new lessons (skips existing ones).

---

### 📋 Phase 1 status (current)

✅ Infrastructure built — script + LessonModal MP3 fallback ready
⏳ Phase 2 awaits — you provide API key + run the script once

When Phase 2 is done, Listen button will auto-upgrade to premium voice for all 50 lessons.
