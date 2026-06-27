// ─────────────────────────────────────────────────────────────────────────────
// supplementsLibrary.ts — Sir's curated supplement catalog (LOCKED 2026-05-16)
//
// 20+ supplements with Indian popular brands + Amazon links + clinical rules.
// Powers `services/supplementPrescriptionEngine.ts` deterministic engine.
//
// Source: memory/reference_supplements_sir_curated.md
// Canonical: TestRun/02_core_rules/SUPPLEMENTS_MANDATORY_TIER1.md
// Status: All picks Sir-approved.
//
// Sir's preferences:
//   • Indian popular brands (Carbamide Forte, HealthyHey, INLIFE, Wellbeing)
//   • Lower cost — saved ~₹9,000/month from initial picks
//   • Combinations preferred (CoQ10+Selenium, Iron+Vit C+B12+Folate+Zinc, etc.)
//   • Food-first for Probiotics + Vit C (no tablet unless deficient)
// ─────────────────────────────────────────────────────────────────────────────

export type SupplementCategory =
  | 'vitamin_d'
  | 'magnesium'
  | 'zinc'
  | 'b12'
  | 'mineral_drops'
  | 'k2'
  | 'coq10_selenium'
  | 'selenium_standalone'
  | 'iron'
  | 'berberine'
  | 'chromium'
  | 'pcos'
  | 'collagen'
  | 'ashwagandha'
  | 'b_complex'
  | 'digestive_gerd'           // NEW — Dipya Ayurvedic Digestive Syrup
  | 'triglycerides_ayurvedic'; // NEW — Triglize tablets (TG management)

export type SupplementForm =
  | 'capsule'
  | 'tablet'
  | 'softgel'
  | 'chewable'
  | 'liquid'
  | 'powder'
  | 'sachet';

export type Country = 'IN' | 'US' | 'UK';

export interface Supplement {
  /** Stable canonical id used by prescription engine. */
  id: string;
  category: SupplementCategory;
  /** Tier 1 = mandatory baseline · Tier 2 = condition/lab-based add-on. */
  tier: 1 | 2;

  /** Display. */
  name: string;
  brand: string;
  hindiSubtitle?: string;
  emoji: string;
  description: string;

  /** Form + diet. */
  form: SupplementForm;
  vegan: boolean;

  /** Dosing. */
  dose: string;
  timing: string;

  /** Combo ingredients (if combo product). */
  comboIngredients?: string[];

  /** Amazon links by country. IN is mandatory; US/UK optional. */
  links: {
    IN: string;
    US?: string;
    UK?: string;
  };

  /** Pricing in INR. */
  priceINR?: number;

  /** Quality signals. */
  rating?: number;
  reviewCount?: number;
  monthlyBuyers?: string;

  /** Clinical rationale (shown to patient + coach). */
  clinicalRationale: string;

  /** Sir-approved note (special handling). */
  sirNote?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// 🟢 TIER 1 — MANDATORY FOUNDATION (5 supplements)
// ─────────────────────────────────────────────────────────────────────────────

export const TIER1_SUPPLEMENTS: Supplement[] = [
  // 1. Vitamin D3 + K2 maintenance (25-OH-D 30-50 range)
  {
    id: 'decode_age_dake_5k',
    category: 'vitamin_d',
    tier: 1,
    name: 'Vitamin D3 5,000 IU + K2 MK-7',
    brand: 'Decode Age DAKE',
    hindiSubtitle: 'विटामिन D3 + K2 maintenance dose',
    emoji: '☀️',
    description: 'D3 5000 IU + K2 100 mcg MK-7 combo in MCT oil — for serum 25-OH-D 30-50 ng/mL maintenance.',
    form: 'capsule',
    vegan: true,
    dose: '1 capsule',
    timing: 'With lunch (fat-soluble)',
    comboIngredients: ['Vitamin D3 5000 IU', 'Vitamin K2 MK-7 100 mcg', 'MCT oil base'],
    links: {
      IN: 'https://www.amazon.in/s?k=decode+age+dake+5000+iu+vitamin+d3+k2',
    },
    priceINR: 1234,
    rating: 4.6,
    reviewCount: 30,
    monthlyBuyers: '1K+',
    clinicalRationale: 'D3 5K + K2 combo · MCT oil base for better absorption · vegan-friendly · 3rd-party tested. Used when serum 25-OH-D is in maintenance range (30-50 ng/mL).',
  },

  // 2. Magnesium Glycinate
  {
    id: 'healthyhey_mg_glycinate',
    category: 'magnesium',
    tier: 1,
    name: 'Magnesium Glycinate 400 mg',
    brand: 'HealthyHey Nutrition',
    hindiSubtitle: 'मैग्नीशियम — neend + cortisol + 300+ enzymes',
    emoji: '🌙',
    description: 'Pure glycinate form (best absorbed, calming) — NOT oxide. Supports sleep, cortisol, insulin sensitivity, BP.',
    form: 'capsule',
    vegan: true,
    dose: '1 capsule (300-400 mg elemental)',
    timing: 'Night before sleep',
    links: {
      IN: 'https://www.amazon.in/s?k=healthyhey+nutrition+magnesium+glycinate',
    },
    priceINR: 671,
    rating: 4.4,
    reviewCount: 7110,
    monthlyBuyers: '1K+',
    clinicalRationale: 'Amazon\'s Choice · 7,100+ reviews · 50%+ off. Glycinate form most bioavailable. Calming effect ideal for night dose.',
  },

  // 3a. Zinc Picolinate (Male default + condition override)
  {
    id: 'carbamide_zinconova_p',
    category: 'zinc',
    tier: 1,
    name: 'ZINCONOVA-P · Zinc Picolinate 85 mg + Vitamin C',
    brand: 'Carbamide Forte',
    hindiSubtitle: 'Zinc Picolinate (Red label) — purush ke liye + special conditions',
    emoji: '🔴',
    description: 'Picolinate form (best-absorbed) + 40 mg L-Ascorbic Acid Vit C. #1 Best Seller in Zinc category.',
    form: 'tablet',
    vegan: true,
    dose: '1 tablet',
    timing: 'With meal',
    comboIngredients: ['Zinc Picolinate 85 mg', 'Vitamin C 40 mg (L-Ascorbic Acid)'],
    links: {
      IN: 'https://www.amazon.in/dp/B0FL2C19BH',
    },
    priceINR: 569,
    rating: 4.5,
    reviewCount: 223,
    monthlyBuyers: '2K+',
    clinicalRationale: 'Default for males. Override to Picolinate (regardless of gender) for: PCOS, pregnancy, lactation, acne, hair fall, wound healing, fertility, cancer support, HbA1c >9% with skin issues, Serum Zinc <70.',
    sirNote: 'Sir has purchased this on 1 May 2026 — familiar product.',
  },

  // 3b. Zinc Citrate (Female default)
  {
    id: 'carbamide_zinconova_c',
    category: 'zinc',
    tier: 1,
    name: 'ZINCONOVA-C · Zinc Citrate 56.6 mg + Vitamin C',
    brand: 'Carbamide Forte',
    hindiSubtitle: 'Zinc Citrate (Blue label) — mahila default · general maintenance',
    emoji: '🔵',
    description: 'Citrate form + Vitamin C. Gentler for women\'s typical iron-zinc balance (menstrual loss).',
    form: 'tablet',
    vegan: true,
    dose: '1 tablet',
    timing: 'With meal',
    comboIngredients: ['Zinc Citrate 56.6 mg', 'Vitamin C'],
    links: {
      IN: 'https://www.amazon.in/s?k=carbamide+forte+zinconova-c+zinc+citrate',
    },
    priceINR: 379,
    rating: 4.5,
    reviewCount: 100,
    monthlyBuyers: '500+',
    clinicalRationale: 'Default for females (general maintenance). Switch to Picolinate (ZINCONOVA-P) if any override condition present.',
  },

  // 4. B12 Methylcobalamin (INLIFE Nurospan combo)
  {
    id: 'inlife_b12_nurospan',
    category: 'b12',
    tier: 1,
    name: 'Vitamin B12 1500 mcg Methylcobalamin (Nurospan)',
    brand: 'INLIFE',
    hindiSubtitle: 'B12 active form + ALA + Folic Acid + B6 + D3 combo',
    emoji: '💛',
    description: 'Methylcobalamin (active form) + Alpha Lipoic Acid + Folic Acid + Pyridoxine HCl + Vitamin D3. 5-in-1 combo.',
    form: 'tablet',
    vegan: true,
    dose: '1 tablet',
    timing: 'Morning with breakfast (energizing)',
    comboIngredients: ['Methylcobalamin 1500 mcg', 'Alpha Lipoic Acid', 'Folic Acid', 'Pyridoxine HCl (B6)', 'Vitamin D3'],
    links: {
      IN: 'https://www.amazon.in/s?k=inlife+vitamin+b12+1500+mcg+methylcobalamin',
    },
    priceINR: 421,
    rating: 4.1,
    reviewCount: 4000,
    monthlyBuyers: '1K+',
    clinicalRationale: 'Methylcobalamin (active form) — not synthetic cyanocobalamin. Sublingual absorption · combo includes ALA (supports nerve health, diabetic neuropathy).',
    sirNote: 'Sir directive: cheaper Indian brand. Replaces Solgar Sublingual.',
  },

  // 5. Mineral Drops (ConcenTrace)
  {
    id: 'wellbeing_concentrace_drops',
    category: 'mineral_drops',
    tier: 1,
    name: 'Liquid Trace Minerals (ConcenTrace) 70+ ionic minerals',
    brand: 'Wellbeing Nutrition',
    hindiSubtitle: 'खनिज drops — RO water minerals replenish करता है',
    emoji: '💧',
    description: 'ConcenTrace® from Utah\'s Great Salt Lake. 70+ ionic minerals to replenish what RO water strips out daily.',
    form: 'liquid',
    vegan: true,
    dose: '5-10 drops per glass of water',
    timing: 'All day — every glass of water',
    links: {
      IN: 'https://www.amazon.in/s?k=wellbeing+nutrition+liquid+trace+minerals',
    },
    priceINR: 934,
    rating: 4.2,
    reviewCount: 200,
    monthlyBuyers: '200+',
    clinicalRationale: 'RO water strips 70+ trace minerals — daily deficit accumulates silently. ConcenTrace is the gold-standard source. Book Ch.11 mandate.',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// 🟡 TIER 2 — CONDITION/LAB-BASED ADD-ONS
// ─────────────────────────────────────────────────────────────────────────────

export const TIER2_SUPPLEMENTS: Supplement[] = [
  // Vit D high-dose loading — Option A (Daily 10K)
  {
    id: 'carbamide_d3_10k_chewable',
    category: 'vitamin_d',
    tier: 2,
    name: 'Vitamin D3 10,000 IU Chewable',
    brand: 'Carbamide Forte',
    hindiSubtitle: 'High-dose daily — Vit D <30 ng/mL के लिए',
    emoji: '☀️',
    description: 'Loading dose for serum 25-OH-D < 30 ng/mL. Pair with separate K2 MK-7 100 mcg daily.',
    form: 'chewable',
    vegan: true,
    dose: '1 tablet daily',
    timing: 'With lunch × 8 weeks → retest',
    links: {
      IN: 'https://www.amazon.in/s?k=carbamide+forte+chewable+vitamin+d3+10000+iu',
    },
    priceINR: 379,
    rating: 4.4,
    reviewCount: 1300,
    monthlyBuyers: '1K+',
    clinicalRationale: 'For Vit D severe deficiency (<30 ng/mL). 10K IU daily loading dose. K2 MUST be paired separately since this is plain D3.',
  },

  // Vit D high-dose loading — Option B (Weekly 60K)
  {
    id: 'bondk_d3_60k_weekly',
    category: 'vitamin_d',
    tier: 2,
    name: 'Bon DK 60K · Vitamin D3 60,000 IU',
    brand: 'Bon DK (Integrace Pharma)',
    hindiSubtitle: 'High-dose weekly sachet — Indian clinical standard',
    emoji: '☀️',
    description: 'Weekly 60K sachet — Indian clinical standard. Pair with separate K2 MK-7 100 mcg daily.',
    form: 'capsule',
    vegan: false,
    dose: '1 capsule weekly',
    timing: 'Weekly × 8 weeks → retest',
    links: {
      IN: 'https://www.amazon.in/s?k=bon+dk+60k+vitamin+d3+60000+iu',
    },
    priceINR: 599,
    rating: 4.3,
    reviewCount: 164,
    monthlyBuyers: '100+',
    clinicalRationale: 'For Vit D severe deficiency (<30 ng/mL). 60K IU weekly is the prescription-grade Indian standard. Alternative to daily 10K. K2 separately required.',
  },

  // K2 MK-7 standalone (paired with high-dose D3)
  {
    id: 'wellbeing_k2_mk7_100mcg',
    category: 'k2',
    tier: 2,
    name: 'Vitamin K2 MK-7 100 mcg',
    brand: 'Wellbeing Nutrition',
    hindiSubtitle: 'K2 standalone — high-dose D3 के साथ pair करना है',
    emoji: '🦴',
    description: 'MK-7 form (highest bioavailability). Directs calcium to bones, away from arteries. Mandatory pair with 10K/60K D3.',
    form: 'capsule',
    vegan: true,
    dose: '100-200 mcg daily',
    timing: 'With lunch (alongside D3)',
    links: {
      IN: 'https://www.amazon.in/s?k=wellbeing+nutrition+k2-7+100+mcg+mk7',
    },
    priceINR: 500,
    rating: 4.3,
    monthlyBuyers: '300+',
    clinicalRationale: 'Sir\'s universal rule: D3 + K2 ALWAYS together. When using Carbamide Forte 10K or Bon DK 60K (both plain D3), K2 must be taken separately to direct calcium correctly.',
  },

  // CoQ10 + Selenium combo
  {
    id: 'carbamide_coq10_selenium',
    category: 'coq10_selenium',
    tier: 2,
    name: 'Coenzyme Q10 200 mg + Selenium 40 mcg',
    brand: 'Carbamide Forte',
    hindiSubtitle: 'CoQ10 + Selenium combo — heart + thyroid एक में',
    emoji: '🫀',
    description: '2-in-1 combo: mitochondrial energy support + basic thyroid Selenium. For age 40+, heart conditions, hypothyroid.',
    form: 'capsule',
    vegan: true,
    dose: '1 capsule daily',
    timing: 'Morning with breakfast',
    comboIngredients: ['Coenzyme Q10 200 mg', 'Selenium 40 mcg'],
    links: {
      IN: 'https://www.amazon.in/s?k=carbamide+forte+coenzyme+q10+selenium',
    },
    priceINR: 600,
    rating: 4.4,
    reviewCount: 1000,
    monthlyBuyers: '1K+',
    clinicalRationale: 'Covers CoQ10 (heart, anti-aging, statin-depleted patients) AND basic Selenium (thyroid). Smart combo saves cost. For confirmed Hashimoto\'s, add extra Selenium 200 mcg separately.',
    sirNote: 'Sir has purchased this once — familiar product.',
  },

  // Selenium standalone (Hashimoto's high-dose)
  {
    id: 'selenium_200mcg_standalone',
    category: 'selenium_standalone',
    tier: 2,
    name: 'Selenium 200 mcg (Selenomethionine)',
    brand: 'HealthyHey / Carbamide Forte (Indian brands)',
    hindiSubtitle: 'High-dose Selenium — Hashimoto\'s के लिए',
    emoji: '🦋',
    description: 'High-dose Selenium for confirmed Hashimoto\'s (Anti-TPO >35). Reduces thyroid antibodies clinically.',
    form: 'capsule',
    vegan: true,
    dose: '200 mcg daily',
    timing: 'Morning with breakfast',
    links: {
      IN: 'https://www.amazon.in/s?k=selenium+200+mcg+selenomethionine+india',
    },
    priceINR: 600,
    clinicalRationale: 'For Hashimoto\'s patients (Anti-TPO >35). 200 mcg dose has strong clinical evidence for antibody reduction. CoQ10+Selenium combo provides only 40 mcg — insufficient for Hashimoto\'s.',
  },

  // Iron Ayurvedic (Ferritin 50-60)
  {
    id: 'dabur_lohasava_ayurvedic',
    category: 'iron',
    tier: 2,
    name: 'Lohasava · Ayurvedic Iron Tonic',
    brand: 'Dabur (or Baidyanath)',
    hindiSubtitle: 'आयुर्वेदिक लोह — borderline ferritin (50-60) के लिए',
    emoji: '🩸',
    description: 'Traditional Ayurvedic iron tonic. Gentler than modern bisglycinate. Morning + Evening dosing.',
    form: 'liquid',
    vegan: true,
    dose: '2 tsp morning + 2 tsp evening',
    timing: 'Morning + Evening, with water',
    links: {
      IN: 'https://www.amazon.in/s?k=dabur+lohasava+iron+ayurvedic',
    },
    priceINR: 180,
    clinicalRationale: 'Sir\'s dual-Iron approach: Lohasava for Ferritin 50-60 (borderline range). Ayurvedic formulation is gentler, sustained-release effect via traditional fermentation.',
    sirNote: 'Sir directive: Ayurvedic for borderline ferritin morning+evening, Modern Bisglycinate for severe (<30).',
  },

  // Iron Modern (Ferritin <30)
  {
    id: 'carbamide_chelated_iron_combo',
    category: 'iron',
    tier: 2,
    name: 'Chelated Iron+ · Iron Bisglycinate + Vit C + B12 + Folate + Zinc + Beetroot',
    brand: 'Carbamide Forte',
    hindiSubtitle: 'Modern bisglycinate combo — severe deficiency (<30) के लिए',
    emoji: '🩸',
    description: 'Iron Bisglycinate (most bioavailable) + co-factors for complete blood-building support. 100-day supply.',
    form: 'tablet',
    vegan: true,
    dose: '1 tablet daily',
    timing: 'With meal',
    comboIngredients: ['Iron Bisglycinate', 'Vitamin C', 'Vitamin B12', 'Folic Acid', 'Zinc', 'Beetroot extract', 'Ginger root extract'],
    links: {
      IN: 'https://www.amazon.in/s?k=carbamide+forte+chelated+iron+vitamin+c+b12',
    },
    priceINR: 450,
    rating: 4.3,
    reviewCount: 2500,
    monthlyBuyers: '1K+',
    clinicalRationale: 'For Ferritin <30 ng/mL (severe deficiency). Bisglycinate form is most bioavailable. Combo with Vit C (enhances Fe absorption), B12+Folate (RBC synthesis), Beetroot (blood building).',
  },

  // Berberine combo (premium for diabetics)
  {
    id: 'wellbeing_slow_berberine_combo',
    category: 'berberine',
    tier: 2,
    name: 'Slow Liposomal Berberine HCL+ 1100mg + Karela + Cinnamon + Gymnema',
    brand: 'Wellbeing Nutrition',
    hindiSubtitle: 'Diabetic combo — Berberine + Karela + Dalchini + Gudmar',
    emoji: '💊',
    description: 'Premium 4-in-1 diabetic combo. Slow-release liposomal delivery for sustained action. MANDATORY for diabetic patients per Sir.',
    form: 'softgel',
    vegan: true,
    dose: '1 softgel daily',
    timing: 'With breakfast',
    comboIngredients: ['Berberine HCL 1100 mg', 'Karela (Bitter Melon)', 'Cinnamon', 'Gymnema Sylvestre'],
    links: {
      IN: 'https://www.amazon.in/s?k=wellbeing+nutrition+slow+berberine+karela+cinnamon',
    },
    priceINR: 1709,
    rating: 4.1,
    reviewCount: 239,
    monthlyBuyers: '1K+',
    clinicalRationale: 'Per protocol: Berberine recommended for all diabetics. This 4-in-1 combo (Berberine + Karela + Cinnamon + Gymnema) provides comprehensive blood sugar support.',
    sirNote: 'MANDATORY for diabetics (HbA1c ≥6.5%).',
  },

  // Berberine budget (alternative)
  {
    id: 'zeroharm_berberine_800',
    category: 'berberine',
    tier: 2,
    name: 'Holistic Berberine 800 mg (98% Pure)',
    brand: 'ZEROHARM',
    hindiSubtitle: 'Budget option — सिर्फ Berberine',
    emoji: '💊',
    description: 'Pure Berberine 800 mg. Budget alternative — pair with separate Chromium for full insulin support.',
    form: 'tablet',
    vegan: true,
    dose: '1 tablet daily',
    timing: 'With breakfast',
    links: {
      IN: 'https://www.amazon.in/s?k=zeroharm+holistic+berberine+800mg',
    },
    priceINR: 500,
    rating: 4.3,
    reviewCount: 371,
    monthlyBuyers: '500+',
    clinicalRationale: 'Budget diabetic option when premium combo too expensive. Pair with Chromium Picolinate separately for insulin sensitivity.',
  },

  // Chromium Picolinate
  {
    id: 'healthyhey_chromium_picolinate',
    category: 'chromium',
    tier: 2,
    name: 'Chromium Picolinate 400 mcg',
    brand: 'HealthyHey Nutrition',
    hindiSubtitle: 'Insulin sensitivity के लिए',
    emoji: '💊',
    description: 'Pair with Berberine (budget option) for full diabetic support.',
    form: 'capsule',
    vegan: true,
    dose: '1 capsule daily',
    timing: 'With meal',
    links: {
      IN: 'https://www.amazon.in/s?k=healthyhey+chromium+picolinate+400mcg',
    },
    priceINR: 400,
    rating: 4.2,
    reviewCount: 598,
    monthlyBuyers: '400+',
    clinicalRationale: 'Chromium improves insulin sensitivity and glucose disposal. Add when using Berberine budget option (ZEROHARM) for full diabetic protocol.',
  },

  // PCOS Myo-Inositol + D-Chiro
  {
    id: 'carbamide_pcos_balance',
    category: 'pcos',
    tier: 2,
    name: 'PCOS Balance · Myo-Inositol + D-Chiro Inositol 40:1',
    brand: 'Carbamide Forte',
    hindiSubtitle: 'PCOS/PCOD — ovulation, insulin, hormone balance',
    emoji: '♀️',
    description: 'Gold-standard 40:1 clinical ratio of Myo + D-Chiro Inositol. For PCOS/PCOD insulin resistance, ovulation, hormonal balance.',
    form: 'tablet',
    vegan: true,
    dose: '2 tablets daily (1 morning + 1 evening)',
    timing: 'Morning + Evening with meals',
    comboIngredients: ['Myo-Inositol', 'D-Chiro Inositol', '40:1 IDEAL clinical ratio'],
    links: {
      IN: 'https://www.amazon.in/s?k=carbamide+forte+pcos+balance+myo+d-chiro',
    },
    priceINR: 700,
    rating: 4.4,
    reviewCount: 1300,
    monthlyBuyers: '3K+',
    clinicalRationale: 'For PCOS/PCOD patients. 40:1 Myo:D-Chiro is the clinical gold standard ratio backed by multiple RCTs. Improves insulin sensitivity, ovulation, androgen balance.',
  },

  // PCOS Diabetic Combo
  {
    id: 'emcure_arth_pcos_berberine',
    category: 'pcos',
    tier: 2,
    name: 'Arth PCOS Support · Berberine + Myo + D-Chiro + Vitex + Multi',
    brand: 'Emcure',
    hindiSubtitle: 'Diabetic PCOS — दोनों एक में',
    emoji: '♀️',
    description: 'All-in-one for diabetic PCOS patients — Berberine + Inositol combo + Vitex + Multivitamin.',
    form: 'tablet',
    vegan: true,
    dose: '2 tablets daily',
    timing: 'Morning + Evening',
    comboIngredients: ['Berberine', 'Myo-Inositol', 'D-Chiro Inositol', 'Vitex (Chasteberry)', 'Multivitamin'],
    links: {
      IN: 'https://www.amazon.in/s?k=arth+pcos+support+emcure+berberine+myo',
    },
    priceINR: 1067,
    rating: 4.2,
    reviewCount: 68,
    monthlyBuyers: '200+',
    clinicalRationale: 'Specifically for diabetic PCOS — covers both Berberine (diabetes) AND Inositol (PCOS) in one product. Saves pill burden.',
  },

  // Collagen (powder)
  {
    id: 'carbamide_collagen_peptides_advanced',
    category: 'collagen',
    tier: 2,
    name: 'Hydrolyzed Collagen Peptides Advanced 20g + Hyaluronic Acid + Vit C + Type 1&3',
    brand: 'Carbamide Forte',
    hindiSubtitle: 'जोड़ + skin + hair — Belgian Chocolate flavor',
    emoji: '🦴',
    description: 'Hydrolyzed peptides (best absorbed) + Hyaluronic Acid (joint cushioning) + Vit C (collagen synthesis) + Type 1&3 (skin + joints). Belgian Chocolate flavor.',
    form: 'powder',
    vegan: false,
    dose: '1 scoop (20g)',
    timing: 'Daily with water/juice',
    comboIngredients: ['Hydrolyzed Collagen 20g', 'Hyaluronic Acid', 'Vitamin C', 'Type 1 + Type 3 Collagen'],
    links: {
      IN: 'https://www.amazon.in/s?k=carbamide+forte+hydrolyzed+collagen+peptides+advanced',
    },
    priceINR: 1200,
    rating: 4.4,
    reviewCount: 129,
    monthlyBuyers: '700+',
    clinicalRationale: 'For joint pain, hair fall, skin aging, musculoskeletal issues. 20g clinical dose. Hyaluronic acid synergy for joint cushioning. Vit C drives collagen synthesis.',
  },

  // Marine Collagen (tablet alternative)
  {
    id: 'carbamide_marine_collagen_tablet',
    category: 'collagen',
    tier: 2,
    name: 'Marine Collagen 3000 mg (Tablet)',
    brand: 'Carbamide Forte',
    hindiSubtitle: 'Tablet form — elderly के लिए convenient',
    emoji: '🦴',
    description: 'Marine collagen 3000 mg/day in tablet form. Easier for elderly patients who avoid powders.',
    form: 'tablet',
    vegan: false,
    dose: '3 tablets daily (=3000 mg)',
    timing: 'With meals',
    links: {
      IN: 'https://www.amazon.in/s?k=carbamide+forte+marine+collagen+3000mg',
    },
    priceINR: 800,
    rating: 4.2,
    reviewCount: 1300,
    monthlyBuyers: '1K+',
    clinicalRationale: 'Tablet alternative to powder. Same marine source. 3000 mg/day clinical dose.',
  },

  // Ashwagandha KSM-66
  {
    id: 'carbamide_ksm66_ashwagandha',
    category: 'ashwagandha',
    tier: 2,
    name: 'KSM-66 Ashwagandha 600 mg',
    brand: 'Carbamide Forte',
    hindiSubtitle: 'तनाव + थायरॉइड + बाल + neend — KSM-66 gold standard',
    emoji: '🌿',
    description: 'KSM-66 branded extract (most clinical evidence). For stress, cortisol, thyroid, hair fall, sleep, hormone balance.',
    form: 'tablet',
    vegan: true,
    dose: '1 tablet (600 mg KSM-66)',
    timing: 'Night before sleep',
    links: {
      IN: 'https://www.amazon.in/s?k=carbamide+forte+ashwagandha+ksm-66+600mg',
    },
    priceINR: 500,
    rating: 4.4,
    reviewCount: 340,
    monthlyBuyers: '2K+',
    clinicalRationale: 'KSM-66 is the most-researched Ashwagandha extract. Reduces cortisol 27%, improves TSH/T3/T4, helps hair fall (stress-related), improves sleep quality.',
  },

  // Thyroid combo (Hashimoto's bonus)
  {
    id: 'miduty_triple_thyroid_care',
    category: 'ashwagandha',
    tier: 2,
    name: 'Triple Thyroid Care · KSM-66 + Zinc + Selenium',
    brand: 'Miduty',
    hindiSubtitle: 'Hashimoto\'s blend — Ashwagandha + Zinc + Selenium',
    emoji: '🦋',
    description: 'Specialty Hashimoto\'s blend. Alternative to Carbamide Forte KSM-66 when patient has confirmed thyroid autoimmunity.',
    form: 'capsule',
    vegan: true,
    dose: '1 capsule daily',
    timing: 'Morning or Night',
    comboIngredients: ['KSM-66 Ashwagandha', 'Zinc', 'Selenium'],
    links: {
      IN: 'https://www.amazon.in/s?k=miduty+triple+thyroid+care+ksm66',
    },
    priceINR: 700,
    clinicalRationale: 'Specifically formulated for Hashimoto\'s — Ashwagandha (T3 conversion) + Zinc + Selenium (antibody reduction). Use when Anti-TPO >35.',
  },

  // Omega-3 supplements REMOVED (2026-06-03, R111 — Sir's directive): the app no
  // longer suggests omega-3 supplements (was: Carbamide Flaxseed Oil + Sports
  // Research Fish Oil). Omega-3 comes from whole food per Sir's single-axis
  // framework — no tablet. Rule 4 alignment. Book correction pending separately.

  // Dipya Digestive Syrup (GERD / Acidity / Indigestion / Gas / Bloating)
  {
    id: 'dipya_digestive_syrup',
    category: 'digestive_gerd',
    tier: 2,
    name: 'Dipya Ayurvedic Digestive Syrup · 450ml',
    brand: 'Vedistry',
    hindiSubtitle: 'पाचन सिरप — गैस · acidity · bloating · indigestion',
    emoji: '🌿',
    description: 'Ayurvedic digestive support for Indigestion, Gas, Bloating & Post-Meal Heaviness. Clinically proven to give 100% relief in 4 weeks.',
    form: 'liquid',
    vegan: true,
    dose: '15 ml after meals (twice daily)',
    timing: 'After lunch + after dinner',
    links: {
      IN: 'https://www.amazon.in/s?k=dipya+ayurvedic+digestive+syrup+vedistry',
    },
    priceINR: 565,
    rating: 4.0,
    reviewCount: 1742,
    monthlyBuyers: '200+',
    clinicalRationale: 'For GERD / hyperacidity / indigestion / gas / bloating / post-meal heaviness. Traditional Ayurvedic formulation — supports digestive comfort without long-term nutrient depletion concerns associated with chronic PPI use.',
    sirNote: 'Sir recommends as primary digestive aid for GERD/acidity patients.',
  },

  // Triglize Tablets (Triglyceride management)
  {
    id: 'apex_triglize_tablets',
    category: 'triglycerides_ayurvedic',
    tier: 2,
    name: 'Triglize Tablets · Ayurvedic Cholesterol & Triglyceride Support',
    brand: 'Apex / Green Milk',
    hindiSubtitle: 'ट्राइग्लिसराइड्स + cholesterol management — आयुर्वेदिक',
    emoji: '❤️',
    description: 'Ayurvedic Cholesterol & Triglyceride Support · Heart & Lipid Wellness · Naturally Rich in Antioxidants. 5 strips of 30 tablets (150 tablets total).',
    form: 'tablet',
    vegan: true,
    dose: 'See dose-rule (varies by TG level)',
    timing: 'See dose-rule',
    links: {
      IN: 'https://www.amazon.in/s?k=green+milk+triglize+tablets+apex',
    },
    priceINR: 899,
    rating: 4.2,
    reviewCount: 299,
    monthlyBuyers: '200+',
    clinicalRationale: 'Ayurvedic Triglyceride management. Dose adjusts to your serum Triglycerides level: TG <300 → 2 tablets/day · TG ≥300 → 3 tablets/day.',
    sirNote: 'Sir uses this personally (purchased 3 times). Dose varies by TG: <300 = 1 AM + 1 PM · ≥300 = 1 AM + 1 noon + 1 PM.',
  },

  // B-Complex (Tier 2 conditional)
  {
    id: 'wellbeing_methylated_bcomplex',
    category: 'b_complex',
    tier: 2,
    name: 'Methylated B-Complex',
    brand: 'Wellbeing Nutrition',
    hindiSubtitle: 'B-Complex — reports पर देखकर देंगे',
    emoji: '💛',
    description: 'Methyl-B12 + Methyl-folate + P5P (B6) + Benfotiamine. Active forms only. Use when labs show specific deficiency.',
    form: 'capsule',
    vegan: true,
    dose: '1 capsule daily',
    timing: 'Morning with breakfast',
    comboIngredients: ['Methylcobalamin (B12)', '5-MTHF (Methyl-folate)', 'P5P (active B6)', 'Benfotiamine (active B1)', 'B2, B3, B5, B7'],
    links: {
      IN: 'https://www.amazon.in/s?k=wellbeing+nutrition+methylated+b-complex',
    },
    priceINR: 764,
    rating: 4.3,
    monthlyBuyers: '500+',
    clinicalRationale: 'Conditional add-on for specific deficiencies (e.g., Homocysteine >10 → Methyl-folate need). Daily B12 already covers basic needs — this supports specific lab-driven deficiency cases.',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// 🍵 FOOD-FIRST REMINDERS (NO supplement — diet covers)
// ─────────────────────────────────────────────────────────────────────────────

export const FOOD_FIRST_NUTRIENTS = [
  {
    nutrient: 'Probiotics',
    emoji: '🥛',
    sources: [
      'Morning Dry Fruit Probiotic Milkshake (Gir Desi A2 milk)',
      'Buttermilk in Liquid Phase',
      'Antioxidant Kashay (4-5 PM)',
    ],
    escalationTriggers: ['dairy excluded', 'post-antibiotic dysbiosis', 'IBS/SIBO/IBD diagnosis'],
  },
  {
    nutrient: 'Vitamin C',
    emoji: '🍋',
    sources: [
      'Antioxidant Kashay (4-5 PM)',
      'Amla juice (Liquid Phase)',
      'Mosambi / lemon water',
      'Vit C fruits — guava, papaya, kiwi, green apple, black grapes, pomegranate',
    ],
    escalationTriggers: ['smoker', 'severe immunity issue', 'post-illness', 'dietary gap'],
  },
  {
    nutrient: 'Healthy Fats (basic)',
    emoji: '🌰',
    sources: [
      'Walnuts (2 daily)',
      'Flax seeds (1 tbsp daily)',
      'Chia seeds',
      'Butter (cooking)',
      'Ghee (cooking)',
      'Pumpkin seeds',
    ],
    escalationTriggers: ['documented essential-fat deficiency on labs', 'severe cardiac indication'],
  },
  {
    nutrient: 'B-vitamins (basic)',
    emoji: '🌾',
    sources: [
      'Whole grains (limited per phase)',
      'Legumes (per phase)',
      'Leafy greens (daily)',
      'Probiotic Milkshake',
    ],
    escalationTriggers: ['Homocysteine >10', 'lab-documented deficiency'],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Combined lookup
// ─────────────────────────────────────────────────────────────────────────────

export const ALL_SUPPLEMENTS: Supplement[] = [...TIER1_SUPPLEMENTS, ...TIER2_SUPPLEMENTS];

export function getSupplementById(id: string): Supplement | undefined {
  return ALL_SUPPLEMENTS.find(s => s.id === id);
}

export function getSupplementsByCategory(category: SupplementCategory): Supplement[] {
  return ALL_SUPPLEMENTS.filter(s => s.category === category);
}
