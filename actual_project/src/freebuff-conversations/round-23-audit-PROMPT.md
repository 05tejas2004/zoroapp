# Round 23 External Codebuff Audit — Ready-to-Paste Prompt

**Run date target:** 2026-05-25 (Day 5)
**Audit scope:** Patches R34 + R35 + R36 + R37 + R38 + R39 (visual + typography + clinical + roadmap + hex hygiene)
**Quota cost estimate:** ~3-4 minutes

---

## Copy-paste this prompt into Codebuff / Freebuff:

```
You are running Round 23 of a locked external audit pattern on the Zoro NutriDiet codebase (C:\Users\Drsri\Desktop\zoro-app). The codebase is a React 19 + TypeScript 5.8 + Vite 6 PWA implementing Dr. Srinivas Patel Punyala's "Heal From The Root" 90-day chronic disease reversal protocol.

CONTEXT — Sir's locked rules (DO NOT challenge, only enforce):
1. Single-axis rule: only excess CARBOHYDRATE is the enemy. Saturated fat, eggs (yolk), ghee, coconut oil, butter, paneer, A2 milk = FINE. FORBIDDEN drift framings: Mediterranean / PREDIMED / omega-3 / anti-inflammatory / low-saturated-fat / cardiac-cautious / cholesterol-cautious.
2. Legumes-as-primary-protein BANNED (carb load).
3. Tofu/soy BANNED (phytoestrogen).
4. NOT a keto/paleo branded app — HFTR is Sir's OWN formula. Recipes can include keto-style (zero-carb aligned) but NEVER brand as "keto".
5. Diet plan app, NOT restaurant — patient cooks at home, sources own ingredients. No halal/kosher filters needed.
6. Light v1 architecture: NO AI/API/cloud (OpenFoodFacts public-domain DB is the only exception).
7. 4 personas + vegan stress test mandatory.

PATCHES TO AUDIT (the 5 most recent):

## R34 — Round 22 design audit Top 5 critical (DAY 5 morning)
- Bulk sed text-slate-400 → text-slate-500 across 42 .tsx files (WCAG AA contrast fix)
- Bulk sed text-[9px]/[10px]/[10.5px] → text-[11px] across 30+ files (senior persona readability)
- Skip-to-content link added in App.tsx top-of-render (WCAG 2.4.1 Bypass Blocks)
- Print-color-adjust added to index.css @media print block

## R35 — Comprehensive visual disturbance fixes
- Dashboard.tsx greeting hero: 22→28px headline, 14→56px avatar, space-y-4→space-y-5, eyebrows 11→13px, snapshot tile eyebrows 11→12px
- Header.tsx: brand 15→17px, tagline 11→12px, hardcoded hex → Tailwind
- BiologicalClockHero.tsx: title 18→20px, eyebrows 11→12px, body 12→13px, hardcoded hex (#001e3c, #f5f7fa) → slate-50/200/900
- TodaysMealHero.tsx + TodaysAction.tsx: status chips 11→12px, titles 14→16px, body 12→13px
- JourneyHero.tsx: chip 11→12.5px, body 12.5→14px, progress labels 11→12px
- GettingStarted.tsx progress bar: hardcoded gradient hex → Tailwind from-amber-500 to-emerald-500
- MacroDistributionSelector.tsx: hex dots → Tailwind emerald-200/600 + amber-400
- BottomTabBar.tsx: +Add FAB 48→56px, icon 22→24px, labels 11→12px
- QuickActionsFab + ChatFab: lifted bottom 80→92px (clears overlap)

## R36 — Font system swap (THE BIGGEST UNDERLYING FIX)
- index.html: Public Sans → Inter (body) + Plus Jakarta Sans (display) preconnect + load
- tailwind.config.ts: fontFamily.sans → Inter, fontFamily.display → Plus Jakarta Sans
- Rationale: Public Sans x-height = 510/1000 (US govt forms baseline). Inter = 545/1000 (+7% apparent size, used by HealthifyMe/GitHub/Figma/Notion). Plus Jakarta Sans = 555/1000 (+12% apparent size, used by Stripe/Tokopedia, warmer feel).
- GettingStarted.tsx: REMOVED redundant empty Circle icon column. New emoji-in-rounded-tile (40×40px) with green CheckCircle BADGE overlay when done. Step title 14→15px, description 12→13px. Header consolidated (removed "tap to collapse" text + redundant italic subline). Saves ~40px vertical.
- BiologicalClockHero.tsx: Dial 128→112px. items-center → items-start (text starts at top, eliminates the empty space). Active organ name 15→17px. ADDED blurb text under organ name (was missing, right column felt hollow).

## R37 — Bulk eyebrow sweep across 70 components
- find components -name "*.tsx" -exec sed -i 's/text-[11px] font-bold uppercase/text-[12px] font-bold uppercase/g'
- 70 files swept in one pass — all eyebrow text bumped 11→12px globally
- TS check passed, build success 9.08s

## R38 — TIER C clinical subset
- foodRules.ts:155-167 (fats array): Added detailed documentation block explaining A4.6 groundnut oil decision per Sir's single-axis rule (cold-pressed oil = ~100% fat, ~0g carb → ALIGNED; whole peanut + peanut butter remain BANNED below as legume + carb load).
- LanguagePicker.tsx: Added "Coming soon: தமிழ் · मराठी · ગુજરાતી · বাংলা · ਪੰਜਾਬੀ · മലയാളം" roadmap notice below continue button. Reduces user churn from those who don't see their language in the 4-option picker.

## R39 — Dashboard hex hygiene
- Dashboard.tsx: 8× `bg-[#eef1f4]` → `bg-slate-100` (progress bar tracks)
- 6× tile heading hex `style={{ color: '#001e3c' }}` → `text-slate-900` className
- All `style={{ color: '#2c2e2f' }}` removed → inherit slate-700 from parent
- All `style={{ color: '#0070ba' }}` removed → inherit primary
- ~17 total hex colors moved to Tailwind classes
- DEFERRED (per-tile refactor): dynamic `backgroundColor: '#xxx'` on progress fills (calorie/water/sleep/fasting/symptoms tiles) — these have computed widths, would need parameterized `colorClass` prop ~30min/tile.
- DEFERRED: hardcoded `border: '1px solid #...'` on tiles — need named tile color variants.

## R40 — MEMORY checkpoint (not code, just documentation)
- session_2026_05_25_visual_overhaul_R34_R39.md created with full Day 5 morning details
- MEMORY.md got one concise index entry pointing to session file

AUDIT FOCUS (in priority order):
1. **CRITICAL bugs only** — anything that breaks runtime, crashes, or violates Sir's locked rules
2. **Narrow-sweep mistakes** — places where the bulk sed in R34/R37 changed something that SHOULDN'T have changed (e.g., text-[11px] in a context where 11px was intentional like badge counts or tabular numerals)
3. **Font swap regressions** — places where Public Sans was hardcoded in styles (not via Tailwind class) that won't pick up the new fonts
4. **Hex color regressions** — places where the bulk class change broke a color
5. **Accessibility regressions from font swap** — line-height or letter-spacing values that worked with Public Sans may need re-tuning for Inter/Plus Jakarta Sans
6. **GettingStarted.tsx Circle import** — was removed in R36, verify no leftover references
7. **BiologicalClockHero.tsx blurb usage** — verify active.blurb.en exists for ALL ClockSegment definitions (Vedic + Modern modes, not just Organs)

DELIVERABLES:
- PASS / PASS-WITH-NOTES / FAIL verdict
- Numbered findings with severity (CRITICAL / HIGH / MEDIUM / LOW)
- For each finding: file:line, exact issue, suggested fix
- Suggest any TIER C clinical items that should be promoted to TIER A

Save report at: freebuff-conversations/round-23-audit-2026-05-25.md
```

---

## After Codebuff finishes, paste the verdict here so I (Claude) can verify findings + apply fixes.
