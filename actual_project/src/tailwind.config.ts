import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./App.tsx",
    "./index.tsx",
    "./components/**/*.{ts,tsx}",
    "./services/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      // NutriRoot Design System v1.0 — Cormorant Garamond (display/headings)
      // + DM Sans (body/UI). Noto Sans scripts for Indic languages.
      // Replaces previous Inter / Plus Jakarta Sans usage entirely.
      fontFamily: {
        sans: ["DM Sans", "Noto Sans Devanagari", "Helvetica", "Arial", "sans-serif"],
        display: ["Cormorant Garamond", "Georgia", "serif"],
        hindi: ["Noto Sans Devanagari", "sans-serif"],
        telugu: ["Noto Sans Telugu", "sans-serif"],
        kannada: ["Noto Sans Kannada", "sans-serif"],
      },
      /* ── Design System v1.0 Font Scale (nutriroot-design-system.html) ───────
         Overrides Tailwind defaults so every text-xs/sm/base/lg/xl/2xl/3xl
         across all 89 components instantly matches Dr. Srinivas's spec.
         9 sizes total. Cormorant for 2xl/3xl/hero. DM Sans for rest.
         ────────────────────────────────────────────────────────────────────── */
      fontSize: {
        'xs':   ['11px', { lineHeight: '1.45' }],   /* tags, ALL CAPS labels   · weight 500 */
        'sm':   ['13px', { lineHeight: '1.55' }],   /* secondary, kcal info    · weight 400 */
        'base': ['15px', { lineHeight: '1.60' }],   /* body text, inputs       · weight 400 */
        'md':   ['17px', { lineHeight: '1.45' }],   /* meal names, sub-heads   · weight 500 */
        'lg':   ['20px', { lineHeight: '1.35' }],   /* section headers         · weight 600 */
        'xl':   ['26px', { lineHeight: '1.30' }],   /* page titles             · weight 600 */
        '2xl':  ['34px', { lineHeight: '1.20' }],   /* hero / food detail      · Cormorant  */
        '3xl':  ['44px', { lineHeight: '1.15' }],   /* display only            · Cormorant  */
        'hero': ['58px', { lineHeight: '1.10' }],   /* splash hero             · Cormorant  */
        /* Keep 4xl/5xl at Tailwind default for legacy splash uses */
        '4xl':  ['36px', { lineHeight: '1.10' }],
        '5xl':  ['48px', { lineHeight: '1.05' }],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },

        /* ─────────────────────────────────────────────────────────────
           NutriRoot palette remap (Sir-approved 2026-06-04, full-app).
           "कुछ भी पुराना नहीं" — the whole app must render in the new
           Forest Green + Gold identity. Rather than editing 4000+ colour
           classes across 89 components by hand (slow + error-prone), we
           remap Tailwind's colour SCALES centrally. Every existing
           `bg-emerald-*`, `text-sky-*`, `bg-violet-*`, `bg-amber-*` …
           instantly renders in the NutriRoot palette, perfectly
           consistent, build-verified at once.

           Mapping rule:
             • Cool + green families → FOREST  (emerald, green, teal,
               sky, blue, indigo, violet, purple, cyan, lime)
             • Warm families        → GOLD     (amber, orange, yellow)
             • Neutrals (slate/gray/zinc/stone/neutral) → unchanged here
               (handled separately so contrast relationships stay safe)
             • Safety hues (red/rose/pink) → unchanged (clinical alerts)
           Soft 50/100 shades stay light, strong 600-900 stay deep, so
           every component keeps its original light-vs-strong semantics.
           ───────────────────────────────────────────────────────────── */
        // FOREST ramp — the brand primary green (#2D5A3D at 500/primary)
        emerald: { 50: "#E8F2EB", 100: "#D1E5D7", 200: "#A3CBAF", 300: "#75B187", 400: "#47975F", 500: "#2D5A3D", 600: "#234A31", 700: "#1A3D28", 800: "#122B1D", 900: "#0A1A11", 950: "#050D08", DEFAULT: "#2D5A3D" },
        green:   { 50: "#E8F2EB", 100: "#D1E5D7", 200: "#A3CBAF", 300: "#75B187", 400: "#47975F", 500: "#2D5A3D", 600: "#234A31", 700: "#1A3D28", 800: "#122B1D", 900: "#0A1A11", 950: "#050D08", DEFAULT: "#2D5A3D" },
        teal:    { 50: "#E8F2EB", 100: "#D1E5D7", 200: "#A3CBAF", 300: "#75B187", 400: "#47975F", 500: "#2D5A3D", 600: "#234A31", 700: "#1A3D28", 800: "#122B1D", 900: "#0A1A11", 950: "#050D08", DEFAULT: "#2D5A3D" },
        lime:    { 50: "#E8F2EB", 100: "#D1E5D7", 200: "#A3CBAF", 300: "#75B187", 400: "#47975F", 500: "#2D5A3D", 600: "#234A31", 700: "#1A3D28", 800: "#122B1D", 900: "#0A1A11", 950: "#050D08", DEFAULT: "#2D5A3D" },
        // Cool off-brand hues → also FOREST (kills blue, violet, purple, sky, cyan)
        sky:     { 50: "#E8F2EB", 100: "#D1E5D7", 200: "#A3CBAF", 300: "#75B187", 400: "#47975F", 500: "#2D5A3D", 600: "#234A31", 700: "#1A3D28", 800: "#122B1D", 900: "#0A1A11", 950: "#050D08", DEFAULT: "#2D5A3D" },
        blue:    { 50: "#E8F2EB", 100: "#D1E5D7", 200: "#A3CBAF", 300: "#75B187", 400: "#47975F", 500: "#2D5A3D", 600: "#234A31", 700: "#1A3D28", 800: "#122B1D", 900: "#0A1A11", 950: "#050D08", DEFAULT: "#2D5A3D" },
        indigo:  { 50: "#E8F2EB", 100: "#D1E5D7", 200: "#A3CBAF", 300: "#75B187", 400: "#47975F", 500: "#2D5A3D", 600: "#234A31", 700: "#1A3D28", 800: "#122B1D", 900: "#0A1A11", 950: "#050D08", DEFAULT: "#2D5A3D" },
        violet:  { 50: "#E8F2EB", 100: "#D1E5D7", 200: "#A3CBAF", 300: "#75B187", 400: "#47975F", 500: "#2D5A3D", 600: "#234A31", 700: "#1A3D28", 800: "#122B1D", 900: "#0A1A11", 950: "#050D08", DEFAULT: "#2D5A3D" },
        purple:  { 50: "#E8F2EB", 100: "#D1E5D7", 200: "#A3CBAF", 300: "#75B187", 400: "#47975F", 500: "#2D5A3D", 600: "#234A31", 700: "#1A3D28", 800: "#122B1D", 900: "#0A1A11", 950: "#050D08", DEFAULT: "#2D5A3D" },
        cyan:    { 50: "#E8F2EB", 100: "#D1E5D7", 200: "#A3CBAF", 300: "#75B187", 400: "#47975F", 500: "#2D5A3D", 600: "#234A31", 700: "#1A3D28", 800: "#122B1D", 900: "#0A1A11", 950: "#050D08", DEFAULT: "#2D5A3D" },
        // GOLD ramp — the brand accent (#C9963A at 500).
        // rose/pink map to gold too (not safety). True alerts use `red` / `destructive`.
        amber:   { 50: "#FDF3DC", 100: "#F9E6B8", 200: "#F0C96B", 300: "#E5B34D", 400: "#D4A040", 500: "#C9963A", 600: "#A87A2E", 700: "#7A5A20", 800: "#533D14", 900: "#2D210A", 950: "#1A1205", DEFAULT: "#C9963A" },
        orange:  { 50: "#FDF3DC", 100: "#F9E6B8", 200: "#F0C96B", 300: "#E5B34D", 400: "#D4A040", 500: "#C9963A", 600: "#A87A2E", 700: "#7A5A20", 800: "#533D14", 900: "#2D210A", 950: "#1A1205", DEFAULT: "#C9963A" },
        yellow:  { 50: "#FDF3DC", 100: "#F9E6B8", 200: "#F0C96B", 300: "#E5B34D", 400: "#D4A040", 500: "#C9963A", 600: "#A87A2E", 700: "#7A5A20", 800: "#533D14", 900: "#2D210A", 950: "#1A1205", DEFAULT: "#C9963A" },
        rose:    { 50: "#FDF3DC", 100: "#F9E6B8", 200: "#F0C96B", 300: "#E5B34D", 400: "#D4A040", 500: "#C9963A", 600: "#A87A2E", 700: "#7A5A20", 800: "#533D14", 900: "#2D210A", 950: "#1A1205", DEFAULT: "#C9963A" },
        pink:    { 50: "#FDF3DC", 100: "#F9E6B8", 200: "#F0C96B", 300: "#E5B34D", 400: "#D4A040", 500: "#C9963A", 600: "#A87A2E", 700: "#7A5A20", 800: "#533D14", 900: "#2D210A", 950: "#1A1205", DEFAULT: "#C9963A" },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
        "slide-up": "slide-up 0.3s ease-out",
      },
      /* ── Tier 1 Global Shadow Override (2026-06-07) ──────────────────
         All Tailwind shadow utilities now emit green-toned rgba values
         instead of the default grey/black. This fixes all shadow-sm /
         shadow-md / shadow-lg / shadow-xl / shadow-2xl instances in
         every component without file-by-file editing.
         Rule: rgba(45, 90, 61, x) — Forest #2D5A3D at low opacity. */
      boxShadow: {
        sm:      '0 1px 3px 0 rgba(45,90,61,0.08)',
        DEFAULT: '0 2px 6px 0 rgba(45,90,61,0.10)',
        md:      '0 4px 12px -2px rgba(45,90,61,0.10), 0 2px 4px -1px rgba(45,90,61,0.06)',
        lg:      '0 8px 20px -4px rgba(45,90,61,0.12), 0 4px 8px -2px rgba(45,90,61,0.06)',
        xl:      '0 12px 30px -6px rgba(45,90,61,0.15), 0 6px 12px -3px rgba(45,90,61,0.07)',
        '2xl':   '0 20px 50px -10px rgba(45,90,61,0.22)',
        inner:   'inset 0 2px 4px 0 rgba(45,90,61,0.06)',
        none:    'none',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
