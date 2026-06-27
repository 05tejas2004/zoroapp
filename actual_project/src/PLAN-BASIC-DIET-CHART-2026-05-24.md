# Plan — Basic Diet Chart (Sir's Actual PDF Reference)

**Date:** 2026-05-24 (Day 3 evening)
**Reference:** `C:\Users\Drsri\Downloads\Diet Plan_Dr Srinivas.pdf` (17.5KB — actual prescription, NOT "diet chat.pdf" which was AI-generated mainstream)
**Food plate visuals:** `C:\Users\Drsri\Downloads\food sample\` (12 WhatsApp images, 7 reviewed)
**Status:** PLAN ready · ON HOLD pending Sir's next instruction (morning solid-food decision pending)

---

## Sir's Actual Diet Plan (verbatim from PDF)

| Time | Slot | Content |
|------|------|---------|
| 6:00 AM | Wake | Ash gourd juice / coconut water |
| 8:00 AM | Probiotic milk | Cow milk + 2 badam + 3 walnuts + 2 kharjur (seeded) + 3 anjeera, overnight prep, blended with water; optional pudina/coriander/tulasi |
| 9 AM – 1 PM | Liquid phase | Coconut water, buttermilk, lemon-salt water |
| **1 PM – 4 PM** | **Lunch** | Fats: coconut oil/desi ghee/butter · Carbs: oat meal, singhara atta, 1 cup millets, jowar roti, sprouts · Nuts: sesame, watermelon/flax/sunflower seeds (4 spoons each), 10-15 walnuts, sesame milk/curd · Protein: mushroom, paneer, cottage cheese, black beans, egg (organic), cheese · Veg: all leafy curries + Moringa, Bottle Gourd, Capsicum, Broccoli, Lettuce, Zucchini, Cherry tomatoes, Asparagus, Greenbeans, Avocados, Mushrooms, Onions, Ladies Finger, Bitter Gourd, Ridge Gourd, Ivy Gourd · AVOID: white rice, wheat, rawa, any flour |
| 3-5 PM | Green leafy soup | Coriander/pudina/tulasi boiled with turmeric, ginger, garlic, clove, pepper, salt |
| **5 PM – 8 PM** | **Dinner** | Mostly RAW vegetables OR fruits · Veg salads · Kiwi / Orange / Guava / Papaya / Jamun |
| **9 PM** | Night | Citrus fruit juice + 30ml extra virgin olive oil |
| Cleanses | Days 25 / 32 / 50 / 60 / 75 | Liver / kidney rotation per book |

## Critical Gaps — App Code vs Sir's PDF

| Issue | App (`coreDietaryRules.ts`) | PDF | Severity |
|-------|---------------------------|-----|----------|
| Morning solid breakfast (Option B with eggs/paneer) | EXISTS — 7-9 AM slot offers Zero-Carb morning food | NOT in PDF — morning is liquids only | **CRITICAL** (architectural) |
| Lunch timing | 12-2 PM | **1-4 PM** | Medium |
| Lunch carbs scope | "ragi/jowar/millets only" | **oat meal + singhara atta + millets + jowar + sprouts** (broader) | Medium |
| Lunch proteins | generic veg/non-veg list | **mushroom, paneer, cottage cheese, black beans, egg, cheese** (NO fish/chicken listed) | Medium |
| Dinner fruits | `DIET_PLAN_STRUCTURE` says "NO fruits" (line 509) BUT `STRICT_CORE_RULES` allows citrus (line 84) — internal contradiction | **Raw veg OR fruits** explicit (kiwi/orange/guava/papaya/jamun) | High (inconsistency) |
| 9 PM Citrus + EVOO slot | **MISSING ENTIRELY** | Present in PDF | **CRITICAL** (missing slot) |
| Green leafy soup timing | "Evening Kashay 5-6 PM" | **3-5 PM** | Low |
| 9 PM citrus juice + 30ml EVOO content | Not specified anywhere | Specified | New addition needed |

## Pending Sir Decision (single question on hold)

**Morning solid food question:**
- (a) PDF strict: only probiotic milk (no solid breakfast), first solid meal = lunch 1 PM
- (b) Conversation extension: probiotic milk + zero-carb solid food (eggs/paneer + veg + ghee) in morning
- (c) Both offered, user picks

Sir dismissed the question — awaiting clarification when he resumes.

## Revised Plan (when Sir gives go)

**Phase 1 — Code alignment (NO new framework, just match PDF):**

1. **Update `coreDietaryRules.ts DIET_PLAN_STRUCTURE`** to match PDF exactly:
   - Remove Option B "Zero-Carb Morning" solid breakfast (unless Sir picks option b/c above)
   - Fix lunch timing to 1-4 PM
   - Expand lunch carbs to include oat, singhara atta, sprouts (not just millets)
   - Tighten lunch proteins to PDF-listed items
   - Resolve dinner-fruits contradiction in favor of PDF (fruits allowed)
   - **Add new 9 PM slot** for citrus juice + 30ml EVOO

2. **Task #200 cleanup** — drift artifacts (Mediterranean/omega-3/anti-inflammatory framings) — already planned

3. **Lock recipes to zero-carb default**:
   - Morning: no recipes needed (just probiotic milk + ash gourd juice — both in liquidsLibrary)
   - Lunch: keep 14 existing with optional millet add-on
   - Dinner: convert all dinner recipes to RAW veg / salad / fruit format (matching PDF — NOT cooked dinner protein as currently)

**Phase 2 — Basic Diet Chart PDF generator:**

4. Build HTML template rendering Sir's PDF layout:
   - Header: "Diet Plan : [Dieter Name] (contact info)"
   - Time-table format matching reference PDF
   - Per-slot content pulled from updated rules
   - Cleanse note at bottom (days 25/32/50/60/75)
   - Print-to-PDF via browser (no new npm package needed)

5. Single universal chart, persona-based swaps within slots:
   - Jain: remove onion/garlic/ginger/ladies finger/eggs from lunch+dinner
   - Pure veg: remove egg from lunch
   - Etc.

**Phase 3 — Verify + ship:**

6. Persona walk: Anita/रामकिशन/లక్ష్मੀ/ರಾಜು each see correct chart
7. Sir review → PDF download test → ship

## Workflow Discipline (per Sir's directive)

- PLAN today ✅ (this file)
- IMPROVISE tomorrow (on Sir's go-ahead only)
- NO premature edits
- NO new framework / vocabulary
- Match PDF exactly, single-axis rule (carb-only enemy)
- Save state at every checkpoint

## Files to Update (when execution starts)

| File | Change |
|------|--------|
| `data/coreDietaryRules.ts` | DIET_PLAN_STRUCTURE rewrite to match PDF; add 9 PM slot; resolve dinner-fruits contradiction |
| `data/recipeLibrary.ts` | Task #200 drift cleanup; convert dinner recipes to raw-veg/salad/fruit format |
| `services/dietPlanScorer.ts` | cardiac_friendly JSDoc single-axis rewrite |
| `services/localDietService.ts` | Wire scored picks into buildLunch/buildDinner (Audit DE-C2/C3) |
| NEW `components/BasicDietChartPDF.tsx` | HTML template + print-to-PDF for basic chart |
| NEW `data/cleanseSchedule.ts` | If not already in liquidsLibrary |

## Bottom Line

Sir's actual diet plan PDF is **simpler, cleaner, and shorter than what's coded**. App has architectural drift in morning (added solid breakfast option not in PDF) and missing 9 PM slot. Basic diet chart = render this PDF as downloadable, with persona swaps. Recipes already 80% aligned (need Task #200 + dinner-format change).

**On hold for:** Sir's morning-solid-food decision + general "go ahead" to execute.
