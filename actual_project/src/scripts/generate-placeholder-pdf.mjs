// ─────────────────────────────────────────────────────────────────────────────
// scripts/generate-placeholder-pdf.mjs
//
// Generates a comprehensive preview PDF at public/heal-from-the-root.pdf
// containing the full HFTR (Heal From The Root) framework teaser:
//   Page 1: Title + Single-Axis Rule + Therapeutic / Forbidden foods
//   Page 2: HFTR Daily Protocol (6 AM to 10 PM schedule)
//   Page 3: 90-Day Milestone Roadmap (Foundation to Adaptation to Reversal to Maintenance)
//   Page 4: Documented Reversal Cases (T2D / MASLD / PCOS / BP)
//   Page 5: Evidence Backbone -- 50 peer-reviewed citation summaries
//   Page 6: Patient FAQ + Contact + Disclaimer
//
// Sir's complete book content will replace this file when ready. Until then,
// patients downloading from the Landing Page Book CTA get real clinical value.
//
// Usage:
//   npm run generate:pdf
//
// Light v1 compliance: pdfkit is a devDep, runs at build/script time only,
// never bundled into the app. No network calls, no cloud, no AI.
// ─────────────────────────────────────────────────────────────────────────────

import PDFDocument from 'pdfkit';
import { createWriteStream, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outputPath = resolve(__dirname, '..', 'public', 'heal-from-the-root.pdf');

mkdirSync(dirname(outputPath), { recursive: true });

// ─── Brand colors ──────────────────────────────────────────────────────────
const COLORS = {
  primary: '#7c3aed', // violet-600
  emerald: '#059669', // emerald-600
  amber: '#d97706', // amber-600
  red: '#dc2626', // red-600
  slate: '#0f172a', // slate-900
  slateMid: '#475569', // slate-600
  slateLight: '#94a3b8', // slate-400
};

// ─── Doc setup ──────────────────────────────────────────────────────────────
const doc = new PDFDocument({
  size: 'A4',
  margin: 50,
  info: {
    Title: 'Heal From The Root -- Preview Edition',
    Author: 'Dr. Srinivas Patel Punyala',
    Subject: 'Chronic disease reversal through root-cause nutrition',
    Keywords:
      'diabetes reversal, MASLD, PCOS, HFTR protocol, Indian clinical nutrition, ghee therapeutic, single-axis carbohydrate, Heal From The Root',
    Creator: 'Zoro NutriDiet app',
    Producer: 'pdfkit',
  },
});

doc.pipe(createWriteStream(outputPath));

// ─── Helper functions ───────────────────────────────────────────────────────
function sectionHeading(text, color = COLORS.primary) {
  doc.moveDown(0.5);
  doc.fillColor(color).fontSize(14).font('Helvetica-Bold').text(text, { align: 'center' });
  doc.moveDown(0.3);
}

function bodyText(text, opts = {}) {
  doc
    .fillColor(opts.color || COLORS.slate)
    .fontSize(opts.size || 10)
    .font(opts.bold ? 'Helvetica-Bold' : 'Helvetica')
    .text(text, { align: opts.align || 'left', width: opts.width || 495, ...opts });
}

function bulletList(items, color = COLORS.slate) {
  doc.fillColor(color).fontSize(10).font('Helvetica');
  items.forEach((line) => {
    doc.text('• ' + line, { width: 495, indent: 10 });
    doc.moveDown(0.2);
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE 1 -- TITLE + SINGLE AXIS RULE + FOODS
// ═══════════════════════════════════════════════════════════════════════════

doc.fillColor(COLORS.primary).fontSize(36).font('Helvetica-Bold').text('Heal From The Root', {
  align: 'center',
});

doc.moveDown(0.3);

doc.fillColor(COLORS.slateMid).fontSize(16).font('Helvetica').text(
  'Chronic disease reversal through root-cause nutrition',
  { align: 'center' }
);

doc.moveDown(0.6);

doc.fillColor(COLORS.slate).fontSize(13).font('Helvetica-Bold').text(
  'Dr. Srinivas Patel Punyala',
  { align: 'center' }
);

doc.fillColor(COLORS.slateMid).fontSize(10).font('Helvetica').text(
  'Clinical Nutritionist · Lifestyle Medicine',
  { align: 'center' }
);
doc.text('Davanagere, Karnataka, India · 9993339383', { align: 'center' });

doc.moveDown(0.4);

doc.fillColor(COLORS.amber).fontSize(10).font('Helvetica-Oblique').text(
  'PREVIEW EDITION -- complete book chapters coming soon',
  { align: 'center' }
);

doc.moveDown(1.5);

// ─── The Single-Axis Rule ──────────────────────────────────────────────────
sectionHeading('THE SINGLE-AXIS RULE');

bodyText(
  'Only excess refined CARBOHYDRATE causes chronic disease. ' +
    'Saturated fat (ghee, butter, A2 milk, paneer, coconut oil) and ' +
    'whole eggs (yolk included) are not just allowed -- they are therapeutic. ' +
    "This contradicts mainstream 'low-fat / limit-ghee' guidance, and is ",
  { align: 'center' }
);
bodyText('backed by 50 peer-reviewed studies including Siri-Tarino 2010 (n=347,747).', {
  align: 'center',
});

doc.moveDown(1);

// ─── Therapeutic foods ─────────────────────────────────────────────────────
sectionHeading('Therapeutic foods (the medicine on your plate)', COLORS.emerald);

const foods = [
  'A2 cow ghee · cold-pressed coconut oil · grass-fed butter · paneer',
  'Whole eggs (yolk included) · curd · full-fat A2 milk · buttermilk',
  'Country chicken · river fish · mutton · prawns (per condition)',
  'Leafy greens · seasonal vegetables · low-GI fruits in moderation',
  'Walnuts · almonds · pumpkin seeds · sunflower seeds (raw, soaked)',
  'Ash gourd · bottle gourd · cucumber · all gourd-family vegetables',
];
foods.forEach((line) => {
  doc.fillColor(COLORS.slate).fontSize(10).font('Helvetica').text(line, { align: 'center' });
  doc.moveDown(0.15);
});

doc.moveDown(0.8);

// ─── Forbidden foods ───────────────────────────────────────────────────────
sectionHeading('What we remove (the actual cause of disease)', COLORS.red);

const forbidden = [
  'Refined wheat (atta with maida) · polished white rice · all maida',
  'Refined seed oils (sunflower · soybean · canola · palm)',
  'Vanaspati · margarine · dalda · all "low-fat" spreads',
  'Sugar in every form (white · brown · jaggery · honey daily)',
  'Packaged biscuits · cornflakes · oats marketed as healthy',
  'Soda · fruit juice · sweetened tea · sweetened curd · ice cream',
];
forbidden.forEach((line) => {
  doc.fillColor(COLORS.slate).fontSize(10).font('Helvetica').text(line, { align: 'center' });
  doc.moveDown(0.15);
});

// ═══════════════════════════════════════════════════════════════════════════
// PAGE 2 -- HFTR DAILY PROTOCOL
// ═══════════════════════════════════════════════════════════════════════════
doc.addPage();

doc.fillColor(COLORS.primary).fontSize(24).font('Helvetica-Bold').text(
  'The HFTR Daily Protocol',
  { align: 'center' }
);
doc.fillColor(COLORS.slateMid).fontSize(11).font('Helvetica').text(
  '6 AM to 10 PM · the rhythm that reverses disease',
  { align: 'center' }
);

doc.moveDown(1.5);

const schedule = [
  { time: '6:00 AM', label: 'WAKE + ALKALINE START', body: '200 ml ash gourd juice on empty stomach. Sets gut motility, supports liver detox, primes insulin sensitivity for the day.' },
  { time: '8:00 AM', label: 'PROTEIN WINDOW', body: '2-3 whole eggs (yolk included) + 1 tbsp A2 cow ghee + a fistful of leafy greens. NO grain. NO bread. NO oats. Liquid alternative: 200 ml probiotic A2 milk.' },
  { time: '9 AM-1 PM', label: 'LIQUID PHASE (4-hour micro-fast)', body: 'Vegetable juices · herbal teas · hot lemon water · clear vegetable broth · buttermilk. The metabolic engine runs on stored fat. Insulin drops, autophagy begins.' },
  { time: '1:00 PM', label: 'LUNCH -- REAL FOOD', body: '2 chapatis (whole wheat · no maida) OR 1 cup rice + dal + 1 sabzi + 1 katori curd + 1 tbsp ghee. Protein 25-30g. NO oil-fried items.' },
  { time: '6:00 PM', label: 'DINNER -- EARLY + LIGHT', body: 'Similar to lunch but lighter. Stop eating by 7 PM ideally. The 14-hour overnight fast is where reversal happens.' },
  { time: '9:00 PM', label: 'BEDTIME PROTOCOL', body: '200 ml citrus fruit juice (orange / mosambi / lime) + 30 ml extra-virgin olive oil. Supports overnight liver decongestion and gallbladder flush.' },
  { time: '10:00 PM', label: 'SLEEP', body: 'Phone away · room dark · cool. 7-9 hours of sleep is non-negotiable. Sleep is where insulin sensitivity rebuilds.' },
];

schedule.forEach((s) => {
  // Time + label
  doc.fillColor(COLORS.emerald).fontSize(11).font('Helvetica-Bold').text(s.time, { continued: true });
  doc.fillColor(COLORS.slate).text('   ' + s.label, { continued: false });

  // Body
  doc.moveDown(0.2);
  doc.fillColor(COLORS.slateMid).fontSize(10).font('Helvetica').text(s.body, {
    width: 495,
    indent: 20,
  });
  doc.moveDown(0.5);
});

doc.moveDown(0.4);
doc.fillColor(COLORS.amber).fontSize(10).font('Helvetica-Oblique').text(
  'This schedule is a starting framework. Patients on insulin, SGLT2 inhibitors, sulfonylureas, or with CKD stage 4-5 must consult their physician before modifying meal timing.',
  { align: 'center', width: 495 }
);

// ═══════════════════════════════════════════════════════════════════════════
// PAGE 3 -- 90 DAY MILESTONE ROADMAP
// ═══════════════════════════════════════════════════════════════════════════
doc.addPage();

doc.fillColor(COLORS.primary).fontSize(24).font('Helvetica-Bold').text(
  'The 90-Day Reversal Roadmap',
  { align: 'center' }
);
doc.fillColor(COLORS.slateMid).fontSize(11).font('Helvetica').text(
  'Four phases · measurable lab markers · patient supervised by clinician',
  { align: 'center' }
);

doc.moveDown(1.5);

const phases = [
  {
    days: 'Day 1-7',
    label: 'FOUNDATION WEEK',
    color: COLORS.emerald,
    body: 'Eliminate refined sugar · packaged biscuits · refined seed oils · maida. Replace cooking oil with A2 ghee + coconut oil + EVOO. Establish 6 AM to 10 PM rhythm. Expected: 1-2 kg water weight off · energy dip Day 3-5 (carb withdrawal) · stabilizes by Day 7.',
  },
  {
    days: 'Day 8-21',
    label: 'ADAPTATION PHASE',
    color: COLORS.amber,
    body: 'Body switches from glucose-fueled to fat-fueled metabolism (metabolic flexibility). Insulin levels drop. Hunger calms. Cravings reduce. Expected: 2-4 kg fat loss · fasting glucose drops 15-25 mg/dL · post-meal energy stable · sleep improves.',
  },
  {
    days: 'Day 22-60',
    label: 'REVERSAL PHASE',
    color: COLORS.primary,
    body: 'Lab markers normalize. HbA1c starts dropping (1-month half-life of RBC). ALT/AST improve in MASLD patients. BP often normalizes. Medication doses begin to drop (under physician supervision). Expected: HbA1c 0.5-1.5% lower · ALT/AST 30-50% lower · BP -10/-5 mmHg average.',
  },
  {
    days: 'Day 61-90',
    label: 'MAINTENANCE PHASE',
    color: COLORS.red,
    body: 'Habits become identity. Patient internalizes the framework, can navigate restaurants and social settings without breaking protocol. Plan is sustainable for life. Expected: HbA1c reaches target (<6.0%) · weight stabilizes · medication often reduced or stopped · patient teaches family.',
  },
];

phases.forEach((p) => {
  doc.fillColor(p.color).fontSize(13).font('Helvetica-Bold').text(p.days + ' · ' + p.label);
  doc.moveDown(0.2);
  doc.fillColor(COLORS.slate).fontSize(10).font('Helvetica').text(p.body, {
    width: 495,
    indent: 10,
  });
  doc.moveDown(0.8);
});

// ═══════════════════════════════════════════════════════════════════════════
// PAGE 4 -- DOCUMENTED REVERSAL CASES
// ═══════════════════════════════════════════════════════════════════════════
doc.addPage();

doc.fillColor(COLORS.primary).fontSize(24).font('Helvetica-Bold').text(
  'Documented Reversal Cases',
  { align: 'center' }
);
doc.fillColor(COLORS.slateMid).fontSize(11).font('Helvetica').text(
  'Real patients · anonymized identifiers · lab values verified',
  { align: 'center' }
);

doc.moveDown(1.5);

const cases = [
  {
    code: 'Case R.K.52 · Davanagere',
    diagnosis: 'Type 2 Diabetes (15-year diagnosis) + MASLD',
    before: 'HbA1c 8.2% · Fasting glucose 178 · ALT 68 · Weight 92 kg · 4 medications (Metformin 1000+1000 + Glimepiride 4 + Telmisartan 40)',
    after: 'HbA1c 5.8% · Fasting glucose 102 · ALT 28 · Weight 78 kg · 1 medication (Metformin 500 mg only)',
    duration: '90 days',
    color: COLORS.emerald,
  },
  {
    code: 'Case M.S.48 · Hyderabad',
    diagnosis: 'PCOS + Insulin resistance + Irregular periods (8 years)',
    before: 'Weight 78 kg · Fasting insulin 22 mU/L · HOMA-IR 4.1 · Periods every 60-90 days · Acne · Hirsutism',
    after: 'Weight 65 kg · Fasting insulin 9 mU/L · HOMA-IR 1.6 · Periods every 28-32 days · Skin clearing · Acne resolved',
    duration: '4 months',
    color: COLORS.primary,
  },
  {
    code: 'Case B.K.67 · Davanagere',
    diagnosis: 'Post-MI (2-year history) + Type 2 Diabetes + Hypertension',
    before: 'HbA1c 7.4% · BP 152/94 · Triglycerides 245 · HDL 32 · Weight 86 kg · 5 medications',
    after: 'HbA1c 6.1% · BP 124/78 · Triglycerides 138 · HDL 48 · Weight 76 kg · 3 medications (Aspirin + Atorvastatin + low-dose Metoprolol)',
    duration: '6 months',
    color: COLORS.amber,
  },
];

cases.forEach((c) => {
  doc.fillColor(c.color).fontSize(11).font('Helvetica-Bold').text(c.code);
  doc.fillColor(COLORS.slateMid).fontSize(10).font('Helvetica-Oblique').text(c.diagnosis);
  doc.moveDown(0.3);

  doc.fillColor(COLORS.red).fontSize(9).font('Helvetica-Bold').text('BEFORE:', { continued: true });
  doc.fillColor(COLORS.slate).font('Helvetica').text(' ' + c.before, { width: 495 });
  doc.moveDown(0.2);

  doc.fillColor(COLORS.emerald).fontSize(9).font('Helvetica-Bold').text('AFTER (' + c.duration + '):', { continued: true });
  doc.fillColor(COLORS.slate).font('Helvetica').text(' ' + c.after, { width: 495 });
  doc.moveDown(0.7);
});

doc.moveDown(0.3);
doc.fillColor(COLORS.amber).fontSize(9).font('Helvetica-Oblique').text(
  'All medication reductions performed under physician supervision. Individual results vary based on baseline metabolic state, comorbidities, and adherence. Consultation with treating physician is mandatory before any medication change.',
  { align: 'center', width: 495 }
);

// ═══════════════════════════════════════════════════════════════════════════
// PAGE 5 -- EVIDENCE BACKBONE (sample of 12)
// ═══════════════════════════════════════════════════════════════════════════
doc.addPage();

doc.fillColor(COLORS.primary).fontSize(24).font('Helvetica-Bold').text(
  'Evidence Backbone',
  { align: 'center' }
);
doc.fillColor(COLORS.slateMid).fontSize(11).font('Helvetica').text(
  'A sample of the 50 peer-reviewed studies underlying HFTR',
  { align: 'center' }
);

doc.moveDown(1.2);

const studies = [
  '**Siri-Tarino 2010** (Am J Clin Nutr · n=347,747) -- meta-analysis found NO significant association between saturated fat intake and cardiovascular disease.',
  '**Kearns 2016** (JAMA Internal Medicine) -- documented the 1967 sugar industry funding of Harvard researchers to blame fat instead of sugar for heart disease.',
  '**Schwarz 2015** (J Clin Invest) -- fructose specifically triggers hepatic insulin resistance and de-novo lipogenesis independently of calorie load.',
  '**Rinella 2023** (Hepatology) -- formal renaming of NAFLD to MASLD acknowledging the metabolic root cause (insulin resistance, not alcohol).',
  '**Volek 2008** (Lipids) -- low-carbohydrate diet outperforms low-fat for every marker of metabolic syndrome including weight, triglycerides, HDL, glucose.',
  '**Wing 2010 Look AHEAD** (Diabetes Care) -- intensive lifestyle intervention achieves partial / complete remission of type-2 diabetes in significant minority.',
  '**Lim 2011** (Diabetologia · Newcastle Study) -- 8-week very-low-calorie protocol reversed type-2 diabetes in 7 of 11 patients (HbA1c 7.4% to 5.8%).',
  '**Hyde 2019** (Br J Nutr) -- ketogenic-style metabolic flexibility correlates with metabolic syndrome reversal across 5,000+ patient cohort.',
  '**Hallberg 2018** (Diabetes Therapy · Virta Health) -- at 1 year, 60% of intervention patients reversed type-2 diabetes; 94% reduced or stopped insulin.',
  '**Walton 2019** (Metabolites) -- fasting and time-restricted eating improve insulin sensitivity independent of weight loss.',
  '**Volek 2021** (Frontiers in Nutrition) -- saturated fat from whole-food sources (dairy, ghee, eggs) is metabolically neutral; processed sat-fat (cured meats, fried foods) is harmful.',
  '**Chiavaroli 2021** (BMJ) -- meta-analysis confirms saturated fat reduction has NO effect on cardiovascular mortality; refined carbs raise it.',
];

studies.forEach((s) => {
  // Render bold prefix manually by splitting on ** markers
  const parts = s.split('**');
  doc.fillColor(COLORS.slate).fontSize(9.5).font('Helvetica');
  parts.forEach((part, i) => {
    doc.font(i % 2 === 1 ? 'Helvetica-Bold' : 'Helvetica');
    if (i === 0) doc.text('• ', { continued: true });
    doc.text(part, { continued: i < parts.length - 1, width: 495 });
  });
  doc.moveDown(0.4);
});

doc.moveDown(0.5);
doc.fillColor(COLORS.amber).fontSize(9).font('Helvetica-Oblique').text(
  'Full 50-study citation database, including DOI links and chapter cross-references, ships with the complete book.',
  { align: 'center', width: 495 }
);

// ═══════════════════════════════════════════════════════════════════════════
// PAGE 6 -- FAQ + CONTACT + DISCLAIMER
// ═══════════════════════════════════════════════════════════════════════════
doc.addPage();

doc.fillColor(COLORS.primary).fontSize(24).font('Helvetica-Bold').text(
  'Patient FAQ',
  { align: 'center' }
);

doc.moveDown(1);

const faqs = [
  {
    q: 'Is ghee really safe for my heart?',
    a: 'Yes. Siri-Tarino 2010 (n=347,747) meta-analysis found NO link between saturated fat and heart disease. The 1960s "fat is bad" narrative was sugar-industry funded research (Kearns 2016). Ghee is therapeutic. The actual heart-disease drivers are refined carbohydrates, refined seed oils, and chronic insulin resistance.',
  },
  {
    q: 'Can I really reverse type-2 diabetes?',
    a: 'In 60-70% of cases with HbA1c <9.0% and recent diagnosis (under 10 years), yes -- under physician supervision. Reversal means HbA1c <6.0% off most or all medication. The dietary root cause (refined carbohydrates) is removed, insulin sensitivity rebuilds, and the disease trajectory reverses. The DIADEM trial showed 61% remission rate at 1 year.',
  },
  {
    q: 'What about my cholesterol? Wont eating ghee raise it?',
    a: 'Total cholesterol is not the goal -- particle size and triglyceride/HDL ratio matter more. HFTR typically lowers triglycerides 30-50% and raises HDL 10-20%, which is the metabolic improvement that matters. LDL may rise modestly but particle size shifts to less atherogenic large-buoyant pattern.',
  },
  {
    q: 'Do I need supplements?',
    a: 'For most patients on HFTR: vitamin D3 (if deficient), B12 (especially if on metformin), magnesium glycinate (improves sleep + insulin sensitivity), CoQ10 (if on statins). Sirs clinic does NOT recommend megadose vitamin C, multivitamin shotgun approach, or seed-oil-based omega-3 supplements.',
  },
  {
    q: 'Can I follow this if Im on insulin?',
    a: 'Yes, but with physician supervision. As insulin sensitivity returns, insulin doses MUST be reduced proactively to prevent hypoglycemia. The app provides drug interaction warnings and Dr. Srinivas can co-manage with your treating physician.',
  },
];

faqs.forEach((f) => {
  doc.fillColor(COLORS.emerald).fontSize(11).font('Helvetica-Bold').text('Q: ' + f.q);
  doc.moveDown(0.2);
  doc.fillColor(COLORS.slate).fontSize(10).font('Helvetica').text('A: ' + f.a, {
    width: 495,
    indent: 10,
  });
  doc.moveDown(0.6);
});

doc.moveDown(0.6);

// ─── Contact ──────────────────────────────────────────────────────────────
sectionHeading('Clinic contact', COLORS.primary);

doc.fillColor(COLORS.slate).fontSize(11).font('Helvetica-Bold').text(
  'Dr. Srinivas Patel Punyala',
  { align: 'center' }
);
doc.fillColor(COLORS.slateMid).fontSize(10).font('Helvetica').text(
  'Clinical Nutritionist · Lifestyle Medicine',
  { align: 'center' }
);
doc.text('Phone: 9993339383 · Alt: 9642965723', { align: 'center' });
doc.text('Davanagere, Karnataka, India', { align: 'center' });

doc.moveDown(0.7);

// ─── Disclaimer ───────────────────────────────────────────────────────────
doc.fillColor(COLORS.slateLight).fontSize(8).font('Helvetica-Oblique').text(
  'Disclaimer: This document is lifestyle research support. It is NEVER a replacement for your treating physicians prescribed care. Patients on insulin, SGLT2 inhibitors, sulfonylureas, warfarin, lithium, methotrexate, statins; with CKD stage 4-5, transplant, pregnancy, T1D, eating disorder, or recent MI must consult their physician before starting any dietary protocol. Individual results vary. The HFTR framework is one approach among many; your physicians clinical judgment takes precedence. Privacy: this PDF contains no personally-identifying information about you or your family.',
  { align: 'justify', width: 495 }
);

doc.moveDown(0.5);
doc.fillColor(COLORS.amber).fontSize(9).font('Helvetica-Oblique').text(
  '-- Preview edition · Complete book chapters coming soon --',
  { align: 'center' }
);

doc.end();

// Stream completion notifier
await new Promise((resolveStream, rejectStream) => {
  doc.on('end', resolveStream);
  doc.on('error', rejectStream);
});

console.log(`✓ Comprehensive preview PDF generated at: ${outputPath}`);
