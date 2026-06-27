# UI/UX AUDIT — Zoro NutriDiet (text size · text style · graphics)
**Date:** 2026-06-04 · **Auditor:** Claude (code-level + LIVE runtime computed-styles) · **Lens:** elderly / low-digital-literacy Indian chronic-disease patients, 4 languages, offline-first.
**Method:** Tailwind class census across `components/` + LIVE `getComputedStyle` on the running app (port 3000, 217 visible text elements sampled). Runtime numbers override code guesses.

---

## VERDICT
Design-system **foundation is solid** (shadcn HSL token palette, consistent lucide icon set, proper multi-script font stack, icon/SVG-driven = great for offline/perf). The **dominant problem is SCALE** — the app is sized for a young, sharp-eyed user, not the actual elderly patient. Highest-impact single change: a global **type-scale bump + darker muted text**.

| Area | Grade | Worst issue |
|---|---|---|
| Text SIZE | 🔴 needs work | 76% of on-screen text ≤13px; some 9px |
| Text STYLE (type/contrast/fonts) | 🟡 mixed | small gray text fails WCAG AA contrast; fonts on Google CDN (offline risk) |
| Graphics (icons/img/color) | 🟢 good | emoji over-reliance; tap-targets rely on padding not min-size |

---

## 1. TEXT SIZE — 🔴 PRIMARY ISSUE
**Runtime (live app, 217 visible text els):** 9px×3 · **12px×92** · **13px×69** · 14px×9 · 15px×6 · 16px×14 · 18px×2 · 20px×10 · 22px×1 · 26px×3 · 28-36px×8.
→ **164/217 (76%) of visible text is ≤13px.** Only ~14% is ≥16px. Body default is 16px but components override DOWN everywhere.
**Code census (components/):** `text-sm`(14px) **527×** (dominant body) · `text-xs`(12px) **403×** · hardcoded **10-11px ×23** · `text-base`(16px) only 96×.
**9-11px hot-spots:** LandingPage(7), BookDownloadQR(6), BeforeAfterCard(4), MedicalConditionsStep(2 — *onboarding/clinical, worse*), EvidencePill, BodyFactoryEducation.
**Why it matters:** For 55+/low-vision readers, body text should be **≥16px (ideally 18px)**, secondary ≥14px, and **nothing <12px**. The app inverts this — most content is 12-13px.
**Fix (highest impact):**
- Raise the floor: ban <12px; make 14px the *minimum* (labels), 16px the *default body*, 18px for primary reading (lesson/diet content).
- Replace ad-hoc `text-xs`/`text-sm` on real content with semantic components (`<Body>`/`<Label>`/`<Caption>`).
- Add a global **"Large Text" accessibility toggle** (×1 / ×1.15 / ×1.3 root font scale) — single highest-value feature for this audience.

## 2. TEXT STYLE (typography · contrast · fonts) — 🟡
- **Fonts — good choice, risky delivery:** Inter + Plus Jakarta Sans (display) + Tiro Devanagari Hindi + Noto Sans Telugu + Noto Sans Kannada. Multi-script coverage is correct. BUT loaded from **Google Fonts CDN** (`index.html:41`, CSP allows `fonts.googleapis.com`/`gstatic.com`). 🟠 **Offline / poor-network → native Devanagari/Telugu/Kannada fall back to system fonts** (inconsistent, sometimes ugly/broken on low-end phones). Contradicts the offline-first USP (Freebuff wrongly reported "remote fonts: none"). **Fix: self-host the 5 fonts (`font-src 'self'`), subset to needed scripts.**
- **Contrast — body great, small text fails:** body #0F172A on #F5F7FA ≈ 16:1 ✅. But small (12-13px) **muted text is slate-500 #64748B ≈ 4.0:1 → FAILS WCAG AA** (needs 4.5:1). 32 such elements on one screen — *small + low-contrast together*. **Fix: muted text → slate-600/#475569 (≥4.5:1), and enlarge.**
- **Consistency:** HSL token system is a strong base, but typography is applied via scattered inline classes (930+ text-size class uses) → drift. **Fix: semantic type components.**

## 3. GRAPHICS (icons · images · color · tap targets) — 🟢 mostly strong
- **Images:** only **2 `<img>` tags** — the app is icon/SVG-driven → excellent for offline, perf, and crispness at any zoom. ✅
- **Icons:** lucide-react across **94 files** — one consistent, device-independent set. ✅
- **Emoji:** very heavy use as visual markers (🔬⚙️🌍🥗🔒…). Helps low-literacy comprehension, BUT renders differently per device/OS and can read as cluttered/un-clinical. **Fix: keep functional emoji in education, but in core clinical UI prefer consistent lucide icons (predictable rendering).**
- **Color:** consistent shadcn HSL token palette; brand gradient violet→rose→amber. ✅ Consistent.
- **Tap targets:** code uses small heights (`h-8`32px/`h-9`36px/`h-10`40px dominant; zero explicit `min-h-[44px]`) — BUT **runtime shows 50/51 tappables ≥44px** (padding compensates). So milder than code implied; only 1 sub-44px element seen. **Fix (hardening): add `min-h-[44px]` to the shared Button so it's guaranteed on every screen, not accidental via padding.**

---

## PRIORITY ACTION LIST
1. 🔴 **Global type-scale bump** — ban <12px, body→16px, content→18px; add "Large Text" toggle. (Biggest win for the audience.)
2. 🟠 **Self-host fonts** — remove Google CDN dependency; guarantees Indic scripts render offline.
3. 🟡 **Darken muted text** slate-500→slate-600 for WCAG AA contrast.
4. 🟡 **Semantic type components** (Body/Label/Caption) to stop size drift.
5. 🟢 **min-h-[44px] on shared Button** to guarantee tap targets everywhere.
6. 🟢 **Trim decorative emoji** in core clinical screens → lucide icons.

## HONESTY NOTES (Rule 10)
- Text-size + contrast findings are **runtime-confirmed** (live getComputedStyle), not guessed.
- Tap-target concern was **downgraded** after runtime check (code looked worse than reality).
- Sampled ONE live screen (217 els) + full-codebase class census; per-screen visual spot-checks across all 50+ screens still pending (the preview *screenshot* tool was timing out; I used DOM computed-styles instead, which is more precise for type but doesn't catch layout/overflow). A future pass should screenshot each major screen in all 4 languages to catch overflow/truncation (esp. longer Telugu/Kannada strings at small sizes).
