import React from 'react';
import {
  Liver,
  HeartOrgan,
  Kidneys,
  Neurology,
  Arm,
  Intestine,
  Thyroid,
  Endocrinology,
  Body,
  BloodDrop,
  // R102 (2026-06-02) — Sir's directive: Landing slide 2 disease cards must
  // show anatomically-correct figures, not random emoji. Adding 4 new icons:
  Pancreas,                  // T2D — pancreas figure
  FemaleReproductiveSystem,  // PCOS — reproductive system
  UnhealthyFood,             // Pre-diabetes — junk-food cause (Sir: "burger का")
  Dna,                       // Insulin Resistance — metabolic/genetic
} from 'healthicons-react/filled';

// ─────────────────────────────────────────────────────────────────────────────
// OrganIcons.tsx — Anatomical organ icons for BodyFactoryEducation.
//
// R99-α-5d (2026-05-29 night) — Sir's directive after black-icon feedback:
//   "यहां पर जो images हैं वह dark black color में अच्छे नहीं लग रहे हैं,
//    realistic नहीं लग रहे हैं... black इस negative color... जो bones का
//    image है... Normal bone का pic जो पहले डाले थे वही अच्छा है."
//
// Root cause of the black look: healthicons-react renders
//   <svg fill="currentColor" color="currentColor"> + <path> (no own fill)
// so the paths inherit currentColor, which resolved to the card's dark slate
// text color → solid black icons. The old wrap() also added a dark
// stroke="currentColor" outline, making it heavier/darker still.
//
// Fix (R99-α-5d):
//   1. Give EACH organ icon an anatomically-suggestive, vivid color that also
//      harmonizes with its card palette tint — so icons read realistic &
//      attractive instead of black. (Light v1: still static SVG, zero API.)
//   2. Drop the stroke entirely (filled icons don't need an outline).
//   3. BONES reverts to the 🦴 emoji (Sir: "Normal bone का pic जो पहले डाले
//      थे वही अच्छा है") — Skeleton healthicon removed.
//
// Icon mapping (book Ch 2 organs → healthicons-react):
//   1. Liver       → Liver        (gold         #C9963A)
//   2. Heart       → HeartOrgan   (gold         #C9963A)
//   3. Kidneys     → Kidneys      (gold         #C9963A)
//   4. Brain       → Neurology    (forest       #2D5A3D)
//   5. Bones       → 🦴 emoji      (no SVG — Sir's preference)
//   6. Muscles     → Arm          (gold         #C9963A)
//   7. Gut/Digest. → Intestine    (forest       #2D5A3D)
//   8. Thyroid     → Thyroid      (gold-dark    #A87A2E)
//   9. Hormonal    → Endocrinology(gold-dark    #A87A2E)
//  10. Skin        → Body         (gold-dark    #A87A2E)
//  11. Hair        → 💇 emoji      (no Hair icon in healthicons)
//  12. Blood       → BloodDrop    (danger       #C0392B)
// ─────────────────────────────────────────────────────────────────────────────

interface IconProps {
  className?: string;
  size?: number;
  /** Optional per-instance color override (defaults to the organ's own color). */
  color?: string;
}

// Wrap a healthicon with consistent sizing + an explicit organ color.
// We set BOTH `fill` (the svg's own fill) and `color` (so any descendant using
// currentColor resolves to the organ color too). No stroke — filled icons read
// cleaner without a dark outline.
function wrap(
  IconComponent: React.ComponentType<React.SVGProps<SVGSVGElement>>,
  organColor: string,
) {
  const Wrapped: React.FC<IconProps> = ({ className = '', size = 40, color }) => (
    <IconComponent
      width={size}
      height={size}
      className={className}
      color={color ?? organColor}
      fill={color ?? organColor}
      aria-hidden="true"
    />
  );
  return Wrapped;
}

// Realistic + attractive per-organ colors (Tailwind hues, harmonized with cards).
export const LiverIcon    = wrap(Liver,         '#C9963A'); // gold (warm tone)
export const HeartIcon    = wrap(HeartOrgan,    '#C9963A'); // gold
export const KidneysIcon  = wrap(Kidneys,       '#C9963A'); // gold (warm tone)
export const BrainIcon    = wrap(Neurology,     '#2D5A3D'); // forest
export const MusclesIcon  = wrap(Arm,           '#C9963A'); // gold
export const GutIcon      = wrap(Intestine,     '#2D5A3D'); // forest
export const ThyroidIcon  = wrap(Thyroid,       '#A87A2E'); // gold-dark
export const HormonalIcon = wrap(Endocrinology, '#A87A2E'); // gold-dark
export const SkinIcon     = wrap(Body,          '#A87A2E'); // gold-dark
export const BloodIcon    = wrap(BloodDrop,     '#C0392B'); // status danger

// R102 — Landing slide 2 condition icons (anatomically correct per Sir's directive)
export const PancreasIcon          = wrap(Pancreas,                 '#C9963A'); // gold
export const ReproductiveSystemIcon= wrap(FemaleReproductiveSystem, '#A87A2E'); // gold-dark
export const UnhealthyFoodIcon     = wrap(UnhealthyFood,            '#A87A2E'); // gold-dark
export const DnaIcon               = wrap(Dna,                      '#2D5A3D'); // forest

// ─── Icon resolver — maps id string to component ──────────────────────────
// Note: 'bones' intentionally NOT here — it renders the 🦴 emoji (Sir's choice).
export type OrganIconId =
  | 'liver'
  | 'heart'
  | 'kidneys'
  | 'brain'
  | 'muscles'
  | 'gut'
  | 'thyroid'
  | 'hormonal'
  | 'skin'
  | 'blood';

export const ORGAN_ICONS: Record<OrganIconId, React.FC<IconProps>> = {
  liver: LiverIcon,
  heart: HeartIcon,
  kidneys: KidneysIcon,
  brain: BrainIcon,
  muscles: MusclesIcon,
  gut: GutIcon,
  thyroid: ThyroidIcon,
  hormonal: HormonalIcon,
  skin: SkinIcon,
  blood: BloodIcon,
};
