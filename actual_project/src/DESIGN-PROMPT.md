# Zoro NutriDiet — Claude.ai Design Prompt

**Use this:** Copy everything below `## PROMPT START` and paste into Claude.ai (claude.ai/new). Claude will generate React + Tailwind + shadcn artifact you can preview live, then paste back here for integration.

---

## PROMPT START

I need you to design a **mobile-first chronic disease coaching app** called **"Zoro NutriDiet"** with the tagline **"Heal From The Root."** The goal: design quality that ranks in the **TOP 3 most beautiful health apps globally** alongside Apple Health, Cal AI, and Twin Health. Use shadcn/ui + Tailwind CSS + React 19 + TypeScript (drop-in compatible).

---

### 🧬 Project context

- **Founder:** Dr. Srinivas Patel Punyala — chronic disease specialist, author of "Heal From The Root" (translated to Hindi, Telugu, Kannada, English)
- **Audience:** Indian adults aged 35–65 with chronic conditions (Type 2 diabetes, fatty liver, PCOS, hypertension, obesity)
- **Approach:** Root-cause coaching through nutrition + lifestyle, NOT a fitness/calorie app
- **Tone:** Trustworthy, calm, doctor-like — premium clinical feel. NOT tech-bro, NOT gamified, NOT child-friendly
- **Languages:** English + Hindi + Telugu + Kannada (UI must support multi-script)
- **Devices:** 92% mobile traffic — design mobile-first, then scale up

---

### 🎯 Design Mission — TOP 3 quality benchmark

Your design must be **at least as beautiful and refined as these reference apps**:

| App | What to learn from |
|---|---|
| **Apple Health** | Calm metrics, organized hero cards, restraint, gradient backgrounds for primary cards |
| **Cal AI** | Single-feature focus, super clean photo logging UX, viral simplicity |
| **Twin Health** | Premium clinical feel, dark numbers on white, clinician-grade trust |
| **Headspace** | Emotional warmth, large rounded buttons, accessible color contrast, illustrations as accents |
| **Notion mobile** | Bottom tab nav pattern, drawer for sub-navigation |
| **Linear** | Speed, micro-animations, polish, typography rhythm |
| **Sugar.fit** | Indian context, regional language UI, CGM-aware data viz |
| **Lifesum** | Beautiful card hierarchy, habit tracking visualizations |

**Avoid looking like:** HealthifyMe (too cluttered, ad-heavy), Fitbit (corporate boring), MyFitnessPal (dated UI), generic AI-template apps from v0.dev.

---

### 🛠️ Tech stack — MUST MATCH (drop-in compatible)

The output must use these EXACT libraries already installed in our project:

```json
{
  "react": "^19.2.0",
  "typescript": "~5.8.2",
  "tailwindcss": "^3.4.19",
  "lucide-react": "latest",
  "class-variance-authority": "latest",
  "clsx": "latest",
  "tailwind-merge": "latest"
}
```

**shadcn/ui components ALREADY available (use these, don't recreate):**
- `@/components/ui/button` (variants: default, destructive, outline, secondary, ghost, link; sizes: default, sm, lg, icon)
- `@/components/ui/card` (Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter)
- `@/components/ui/input`
- `@/components/ui/label`
- `@/components/ui/dialog` (Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription)
- `@/components/ui/tabs` (Tabs, TabsList, TabsTrigger, TabsContent)
- `@/components/ui/avatar` (Avatar, AvatarImage, AvatarFallback)
- `@/components/ui/badge`
- `@/components/ui/separator`
- `@/components/ui/toast`

**Utility:** `@/lib/utils` exports `cn()` for className merging. Use it everywhere.

**Icons:** Use `lucide-react` ONLY. Absolutely NO emojis (childish for medical app).

---

### 🎨 Brand & theme tokens (already in our CSS)

Our `index.css` defines these CSS variables — use them via Tailwind classes:

```
--primary: 173 80% 40%       → bg-primary, text-primary
--background: 0 0% 100%      → bg-background
--foreground: 222.2 47% 11%  → text-foreground
--card: 0 0% 100%            → bg-card
--card-foreground            → text-card-foreground
--muted                      → bg-muted
--muted-foreground           → text-muted-foreground
--border                     → border-border
--accent: 173 80% 95%        → bg-accent
--destructive                → bg-destructive
```

**Brand colors (semantic):**
- Primary: Teal `#14b8a6` (HSL 173 80% 40%) — energizing yet calm
- Background: Soft off-white `#FCFCF9`
- Cards: Pure white with subtle border + soft shadow
- Accent gradients: teal → soft accent for hero cards
- Status colors: emerald (success), amber (warning), rose (alert)
- AVOID: bright neon, harsh red, aggressive gradients

**Typography:**
- Sans-serif body: Inter (already loaded)
- Display headings: Poppins (already loaded)
- Monospace for time/numbers: system mono

**Spacing/radius philosophy:**
- Generous whitespace (cards have p-6, sections gap-6)
- Border radius: lg (`var(--radius)` = 0.5rem) for cards, full for pills/avatars
- Subtle shadows (shadow-sm default, shadow-md on hover for interactive)

---

### 📱 Screens to design

Design these **3 screens as a single React component file** (use Tabs or sections to show all 3 within one artifact):

#### Screen 1: HOME DASHBOARD (highest priority — most polished)

Sections from top to bottom:

1. **Top app bar (sticky)**
   - Left: User avatar (small) → opens profile
   - Center: "Zoro" wordmark + small "Heal From The Root" tagline below it
   - Right: Notification bell icon with red dot if unread + Streak chip with Flame icon and number

2. **Greeting block**
   - Today's date in muted small caps: "SUNDAY, MAY 10"
   - Bold heading: "Welcome back, Srinivas" (uses font-display Poppins)
   - Subtle subtitle: "Here's your healing journey today"

3. **HERO Streak Card** (eye-catching, the visual centerpiece)
   - Gradient background: subtle teal tint (`from-primary/10 to-accent`)
   - Big flame icon (Lucide `Flame`) — orange-500
   - Massive number "7" — font-display, 5xl, bold
   - Below: "Day Streak" label
   - Right side: "Heal From The Root" badge (Badge component, secondary variant)
   - Subtitle: "Consistency is the foundation of healing"

4. **Today's Vitals Card** (premium clinical feel)
   - Header with TrendingUp icon: "Today's Vitals"
   - Calories progress bar: shows 1,450 / 2,200 kcal — slim teal bar
   - Separator
   - 3-column grid of macro stat cards:
     - Protein 85g — Beef icon, rose-500 background pill
     - Carbs 145g — Wheat icon, amber-500 background pill
     - Fats 52g — Apple icon, emerald-500 background pill
   - Right-aligned "Log meal" ghost button with ArrowRight icon

5. **Daily Lesson Card** (UNIQUE MOAT — book-content based)
   - Calm cream/sepia gradient background
   - Header: "Today's Lesson · Day 7" with BookOpen icon
   - Lesson title bold: "Why Insulin Resistance Starts With Inflammation"
   - 3-line preview text
   - Footer row: Play audio button (round, primary) + "Read full lesson →" link
   - Subtle trust indicator: "From Dr. Srinivas's book"

6. **Quick Insights Row** (2-card grid)
   - Card 1: Sparkles icon → "Generate Workout" with description
   - Card 2: ChefHat icon → "Explore Recipes" with description
   - Both are clickable cards with hover state (border becomes primary)

7. **Upcoming Reminders Card**
   - Bell icon header: "Today's Reminders"
   - 2 reminder rows: time badge (mono, outlined) + reminder text
   - Empty state: ClipboardList icon + "All caught up!"
   - Footer: "View all →" link

#### Screen 2: LOG MEAL (photo-first, modern)

- Big camera viewfinder area at top (icon: `Camera` Lucide, 64px)
- Three logging method tabs (shadcn Tabs): "Photo", "Barcode", "Search"
- Recent meals list below with thumbnails
- Today's totals strip at bottom (calories + macros)

#### Screen 3: AI HEALTH COACH (chat interface)

- Top: Avatar + "Dr. Zoro Coach" + status dot ("Online")
- Suggested topic chips: "Why am I tired?" "Best breakfast for diabetes" "PCOS food list"
- Empty state: BotMessageSquare icon + welcome message
- Sample 2-message conversation showing UI
- Bottom: Input with mic + send buttons

---

### 🎪 CRITICAL — TWO floating elements (must include in every screen)

Our app has 2 floating UI elements that MUST be present in your design:

#### 🟢 Floating Element 1: **Quick Actions FAB** (shortcut)

- **Position:** Bottom-LEFT corner, 24px margin from edges
- **State 1 (collapsed):** Single round 56×56px button with Lucide `Zap` or `Plus` icon, primary color, soft shadow
- **State 2 (expanded):** Click to reveal a vertical column of 6 quick action chips ABOVE the FAB
- **Quick actions (6, customizable):** Water (Droplets icon), Supplement (Pill icon), Calories (Flame icon), Sugar (Activity icon), Favorites (Heart icon), Home (Home icon)
- **Each action:** Round 48×48px button with colored background (each unique pastel) + Lucide icon + label tooltip on hover
- **Animation:** Stagger fade-up animation on expand (each item delays 50ms)
- **Backdrop:** Subtle blur backdrop when expanded

#### 🔵 Floating Element 2: **Nutrition Assistant Chat Bubble** (floated AI chat)

- **Position:** Bottom-RIGHT corner, 24px margin
- **State 1 (closed):** Round 56×56px button with Lucide `MessageCircle` icon, gradient (primary → accent), soft shadow with subtle pulse animation
- **State 2 (open):** Drawer/panel slides up — width 380px, height 70vh max-h-500px, rounded-2xl, shadow-2xl
  - Header: Avatar (AI bot) + "Nutrition Assistant" + green online dot + close X button
  - Body: Chat messages (assistant left bubbles muted, user right bubbles primary)
  - Suggested questions chips above input: "What should I eat tonight?" "Why high BP today?"
  - Input: Text field + voice mic button + send button (paper plane Lucide `Send`)
  - Footer: "Powered by Heal From The Root AI" small muted

Both floating elements:
- Stay visible across ALL tabs
- Don't overlap each other (left and right corners)
- On mobile (< 640px), hide labels, show only icons
- Z-index high enough to stay above bottom tab bar but below modals

---

### 🪧 Bottom Tab Bar (sticky, on every screen)

- Position: Fixed bottom, full width, white background with top border + subtle blur backdrop
- 5 tabs ONLY (replace current 14-tab horizontal scroll):
  1. **Home** (Lucide `Home` icon)
  2. **Log** (Lucide `Plus` in primary circle — slightly elevated, active visual hint)
  3. **Coach** (Lucide `Sparkles`)
  4. **Track** (Lucide `LineChart`)
  5. **Me** (Lucide `User`)
- Active state: filled icon + primary color + small dot indicator below
- Inactive: outline icon + muted-foreground
- Labels below icons (text-xs)
- Safe area inset for iOS home indicator
- Height: 64px on mobile, 72px desktop

---

### ⚠️ Hard constraints

**MUST do:**
- ✅ Use shadcn components (don't recreate Card, Button, etc.)
- ✅ Use Lucide icons (NO emojis — banned)
- ✅ Use CSS variables via Tailwind classes (`bg-card`, `text-foreground`, not hex values)
- ✅ Mobile-first responsive (sm: tablet, md: desktop)
- ✅ Use `cn()` from `@/lib/utils` for class merging
- ✅ TypeScript with proper types
- ✅ Accessibility: aria-labels, focus rings, semantic HTML
- ✅ Smooth animations (use `tailwindcss-animate` plugin classes — `animate-fade-in`, `animate-slide-up`, etc.)

**Do NOT:**
- ❌ Use ANY emoji icons (🍎🥑💪🔥 etc.) — only Lucide
- ❌ Use hardcoded hex colors like `bg-[#14b8a6]` — use `bg-primary`
- ❌ Use heavy gradients or neon — keep clinical-calm
- ❌ Recreate UI primitives — use shadcn
- ❌ Use `<div>` soup — use semantic HTML5 (header, main, nav, section, article)
- ❌ Skip dark mode considerations — design works in both

---

### 📦 Output spec

Return a **single React TypeScript file** that:
1. Imports React, shadcn components, Lucide icons, cn utility
2. Has sample inline data so it's self-contained
3. Renders all 3 screens via shadcn Tabs at the top (only for the artifact preview — actual app uses bottom tabs)
4. Includes BOTH floating elements visible at all times
5. Includes the bottom tab bar (mocked, non-functional fine)
6. Has dark mode classes ready (use `dark:` variants)
7. Is ~400-600 lines max — keep it focused

**Show variations if you can:**
- After generating v1, ask if I want a "calmer/more clinical" or "warmer/more emotional" variation
- Iterate on whatever I prefer

---

### 🏆 Success criteria

When I look at this design, I should think:
- "This looks like an Apple Watch + Twin Health baby"
- "I'd trust my doctor with this app"
- "This is more polished than HealthifyMe"
- "Top 3 globally beautiful health app"
- "I want to use this every morning"

If your first draft doesn't hit this bar — iterate. Show me 2-3 micro-variations on the streak card hero. Show me 2 takes on the daily lesson card. Make it feel premium.

**Begin design now.** Generate the artifact.

## PROMPT END

---

## How to use this prompt

1. Open https://claude.ai/new (or claude.ai login)
2. Copy everything between `## PROMPT START` and `## PROMPT END` above
3. Paste into a new Claude.ai chat
4. Claude will generate a React Artifact with live preview on the right
5. Iterate by asking: "Make the streak card more dramatic" or "Try a calmer color palette"
6. Once you're happy, click the "Copy code" button on the artifact
7. Paste the code back here in this Claude Code chat — I'll integrate it into your real app

## Tips for getting top-3 quality from Claude.ai

- **Don't accept v1 blindly.** Ask for variations: "Show me 3 takes on the hero streak card."
- **Critique specifically.** Say "the spacing feels cramped on mobile" not "make it better"
- **Reference apps:** "Make this section feel more like Twin Health's home screen"
- **Watch the live preview at mobile width** — drag preview pane to ~400px wide
- **Iterate on micro-elements:** "The Daily Lesson card needs more breathing room"

## What I'll do when you paste back the code

1. Extract the design tokens (colors, spacing, animations)
2. Split the component into focused files (Dashboard.tsx, BottomTabBar.tsx, QuickActionsFab.tsx, ChatBubble.tsx, etc.)
3. Replace existing components in your `zoro-app` codebase
4. Verify TypeScript compiles + production build succeeds
5. Test in your localhost browser
6. Show you side-by-side: before vs. after

Ready when you are, sir. 🚀
