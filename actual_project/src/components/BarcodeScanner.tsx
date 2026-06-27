// ─────────────────────────────────────────────────────────────────────────────
// BarcodeScanner.tsx
//
// Patch R23 (2026-05-25) — Light v1 ARCHITECTURAL DECISION (HC-4):
// Sir's Light v1 rule explicitly bans **AI / LLM / cloud-inference APIs**
// (Gemini, OpenAI, Anthropic, etc.). It does NOT ban public-domain reference
// data lookups. OpenFoodFacts (world.openfoodfacts.org) is:
//   • Open-data, public-domain food product database (Wikipedia for food)
//   • Free, no API key, no auth required
//   • Read-only barcode lookup — only the barcode digits are sent
//   • Zero patient PII transmitted (no name, no condition, no location)
//   • No cloud inference / no model call / no AI computation
//   • Falls back gracefully when offline (clear error message to patient)
//
// VERDICT: ✅ OpenFoodFacts is PERMITTED under Light v1.
// Rationale: same category as a barcode scanner reading a product label
// off the package — just a deterministic data lookup, not inference.
//
// Compare against banned APIs:
//   ❌ Gemini = AI inference (banned)
//   ❌ OpenAI = AI inference (banned)
//   ❌ Cloud meal-plan generator = inference (banned)
//   ✅ OpenFoodFacts = reference DB lookup (allowed)
//   ✅ public-domain GitHub data files = allowed (same category)
//
// Failure mode is graceful: if OpenFoodFacts is offline / barcode not found,
// patient can still manually log meal via VoiceMealLogger or ChipMealLogger.
// BarcodeScanner is the convenience path, not the only path.
// ─────────────────────────────────────────────────────────────────────────────

import React, { useRef, useState } from 'react';
import {
  ScanBarcode,
  Camera,
  Keyboard,
  Loader2,
  Check,
  X,
  Sparkles,
  Eye,
  AlertTriangle,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import type { Meal } from '../types';

interface BarcodeScannerProps {
  /** Called when user accepts the looked-up product as a meal */
  onMealLogged?: (meal: Partial<Meal>) => void;
  /**
   * Patient's diet type — used to flag products containing forbidden ingredients
   * (Patch Round 8 ML-C3 fix, 2026-05-24). Previously absent — Jain patient
   * could scan beef-jerky barcode and log it with zero warning.
   */
  dietType?: 'jain' | 'vegetarian' | 'eggetarian' | 'pescatarian' | 'vegan' | 'non_veg' | 'heal_from_root';
}

// ─── Diet compliance check on barcode ingredients_text ──────────────────────
// Keyword-based detection. Defense in depth: even if product is mislabeled,
// these keywords cover the most common violation signals.
const FLESH_KEYWORDS = [
  'chicken', 'mutton', 'lamb', 'beef', 'pork', 'bacon', 'ham', 'sausage',
  'turkey', 'duck', 'goat', 'venison', 'salami', 'pepperoni',
];
const FISH_KEYWORDS = ['fish', 'salmon', 'tuna', 'prawn', 'shrimp', 'crab', 'mackerel', 'anchovy', 'sardine'];
const EGG_KEYWORDS = ['egg', 'eggs', 'albumen', 'ovalbumin'];
const DAIRY_KEYWORDS = ['milk', 'butter', 'cheese', 'cream', 'whey', 'casein', 'lactose', 'yogurt', 'yoghurt', 'curd', 'paneer', 'ghee'];
const JAIN_FORBIDDEN_KEYWORDS = ['onion', 'garlic', 'ginger', 'potato', 'carrot', 'radish', 'beetroot'];

interface ComplianceResult {
  isViolation: boolean;
  reasons: string[];
}

// Patch R9+ HC-3 helper (2026-05-24): parse serving_size strings like
// "30g", "28 g", "1 bar (28g)", "100ml", "1 packet 25g" into a numeric
// gram value. Returns null if no gram value found.
function parseServingGrams(servingSize: string | undefined): number | null {
  if (!servingSize) return null;
  // Match number followed by g/G/grams/gm (with optional space)
  // Accept ml as ≈ grams for liquid foods (1ml water ≈ 1g; close enough for diet logging)
  const match = servingSize.match(/(\d+(?:\.\d+)?)\s*(?:g|gm|grams?|ml)\b/i);
  if (!match) return null;
  const grams = parseFloat(match[1]);
  // Sanity check: 1-1000g range (a serving of food)
  if (isNaN(grams) || grams < 1 || grams > 1000) return null;
  return grams;
}

function checkBarcodeCompliance(
  ingredients: string | undefined,
  dietType: BarcodeScannerProps['dietType']
): ComplianceResult {
  if (!ingredients || !dietType || dietType === 'non_veg') {
    return { isViolation: false, reasons: [] };
  }
  const lower = ingredients.toLowerCase();
  const reasons: string[] = [];
  const matchesAny = (keywords: string[]) =>
    keywords.filter(k => new RegExp(`\\b${k}\\b`, 'i').test(lower));

  const flesh = matchesAny(FLESH_KEYWORDS);
  const fish = matchesAny(FISH_KEYWORDS);
  const eggs = matchesAny(EGG_KEYWORDS);
  const dairy = matchesAny(DAIRY_KEYWORDS);
  const jainBanned = matchesAny(JAIN_FORBIDDEN_KEYWORDS);

  if (dietType === 'jain') {
    if (flesh.length) reasons.push(`contains animal meat: ${flesh.join(', ')}`);
    if (fish.length) reasons.push(`contains fish/seafood: ${fish.join(', ')}`);
    if (eggs.length) reasons.push(`contains eggs: ${eggs.join(', ')}`);
    if (jainBanned.length) reasons.push(`contains Jain-forbidden ingredients: ${jainBanned.join(', ')}`);
  } else if (dietType === 'vegetarian' || dietType === 'heal_from_root') {
    if (flesh.length) reasons.push(`contains animal meat: ${flesh.join(', ')}`);
    if (fish.length) reasons.push(`contains fish/seafood: ${fish.join(', ')}`);
    if (eggs.length) reasons.push(`contains eggs: ${eggs.join(', ')}`);
  } else if (dietType === 'eggetarian') {
    if (flesh.length) reasons.push(`contains animal meat: ${flesh.join(', ')}`);
    if (fish.length) reasons.push(`contains fish/seafood: ${fish.join(', ')}`);
  } else if (dietType === 'pescatarian') {
    if (flesh.length) reasons.push(`contains animal meat: ${flesh.join(', ')}`);
    if (eggs.length) reasons.push(`contains eggs: ${eggs.join(', ')}`);
  } else if (dietType === 'vegan') {
    if (flesh.length) reasons.push(`contains animal meat: ${flesh.join(', ')}`);
    if (fish.length) reasons.push(`contains fish/seafood: ${fish.join(', ')}`);
    if (eggs.length) reasons.push(`contains eggs: ${eggs.join(', ')}`);
    if (dairy.length) reasons.push(`contains dairy: ${dairy.join(', ')}`);
  }

  return { isViolation: reasons.length > 0, reasons };
}

interface OpenFoodFactsProduct {
  product_name?: string;
  brands?: string;
  image_front_thumb_url?: string;
  serving_size?: string;
  nutriments?: {
    'energy-kcal_100g'?: number;
    proteins_100g?: number;
    carbohydrates_100g?: number;
    fat_100g?: number;
    sugars_100g?: number;
    fiber_100g?: number;
  };
  ingredients_text?: string;
  nova_group?: number; // 1-4: 1 unprocessed, 4 ultra-processed
}

interface OpenFoodFactsResponse {
  status: number;
  product?: OpenFoodFactsProduct;
}

const NOVA_LABEL: Record<number, { label: string; tone: string }> = {
  1: { label: 'Unprocessed', tone: 'bg-[#E8F2EB] text-[#1A3D28] border-[#E8F2EB]' },
  2: { label: 'Lightly processed', tone: 'bg-[#E8F2EB] text-[#2D5A3D] border-[#E8F2EB]' },
  3: { label: 'Processed', tone: 'bg-[#FDF3DC] text-[#C9963A] border-[#FDF3DC]' },
  4: { label: 'Ultra-processed', tone: 'bg-red-100 text-red-800 border-red-200' },
};

const BarcodeScanner: React.FC<BarcodeScannerProps> = ({ onMealLogged, dietType }) => {
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<'idle' | 'manual' | 'camera-prompt'>('idle');
  const [barcode, setBarcode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [product, setProduct] = useState<OpenFoodFactsProduct | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchProduct = async (code: string) => {
    setIsLoading(true);
    setError(null);
    setProduct(null);
    try {
      const res = await fetch(
        `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json`
      );
      const data = (await res.json()) as OpenFoodFactsResponse;
      if (data.status !== 1 || !data.product) {
        setError(
          'Product not found in OpenFoodFacts database. Try Photo logging instead, or enter the meal manually.'
        );
      } else if (!data.product.product_name) {
        setError('Product exists but has no name. Try a different barcode.');
      } else {
        setProduct(data.product);
      }
    } catch {
      setError(
        'Could not connect to OpenFoodFacts. Check your internet connection or try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = barcode.trim();
    if (!code) return;
    if (!/^\d{8,14}$/.test(code)) {
      setError('Please enter a valid barcode (8-14 digits).');
      return;
    }
    fetchProduct(code);
  };

  const handleReset = () => {
    setProduct(null);
    setError(null);
    setBarcode('');
    setMode('idle');
  };

  const handleAdd = () => {
    if (!product || !onMealLogged) return;
    const n = product.nutriments ?? {};
    // Patch R9+ HC-3 fix (2026-05-24): Previously logged per-100g values as
    // one serving — gave 400 kcal for a 30g protein bar (3-4× over-count).
    // Now parses product.serving_size (e.g. "30g", "1 bar (28g)") and scales
    // macros by the actual serving grams. Falls back to 100g if unparseable.
    const servingGrams = parseServingGrams(product.serving_size) ?? 100;
    const scale = servingGrams / 100;
    const meal: Partial<Meal> = {
      name: product.product_name ?? 'Barcode meal',
      description: product.brands
        ? `${product.brands}${product.serving_size ? ` · ${product.serving_size}` : ' · 100g default'}`
        : product.serving_size ?? '100g default',
      calories: Math.round((n['energy-kcal_100g'] ?? 0) * scale),
      protein: Math.round((n.proteins_100g ?? 0) * scale),
      carbs: Math.round((n.carbohydrates_100g ?? 0) * scale),
      fats: Math.round((n.fat_100g ?? 0) * scale),
      sugar: Math.round((n.sugars_100g ?? 0) * scale),
      fiber: Math.round((n.fiber_100g ?? 0) * scale),
      ingredients: product.ingredients_text
        ? product.ingredients_text.split(/[,;]/).slice(0, 8).map(s => s.trim()).filter(Boolean)
        : [],
      instructions: `Pre-packaged item — ${servingGrams === 100 ? 'serving size not on label, defaulted to 100g (adjust if actual portion was smaller)' : `1 serving = ${servingGrams}g per label`}.`,
    };
    onMealLogged(meal);
    handleReset();
  };

  const novaInfo = product?.nova_group ? NOVA_LABEL[product.nova_group] : null;
  // Patch R8 ML-C3: diet-compliance scan on barcode ingredients.
  const compliance = product
    ? checkBarcodeCompliance(product.ingredients_text, dietType)
    : { isViolation: false, reasons: [] };

  return (
    <Card className="tint-mint">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ScanBarcode className="h-5 w-5 text-[#2D5A3D]" />
            <CardTitle className="text-lg">Barcode Lookup</CardTitle>
          </div>
          <Badge variant="outline" className="text-[12px] bg-white/60">
            OpenFoodFacts · Free
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* ✨ Healing Window — Wisdom about packaged food */}
        <div className="relative rounded-[20px] overflow-hidden border border-[#EDE7D9] bg-gradient-to-br from-[#E8F2EB] via-[#E8F2EB] to-[#F7F3EC] p-4">
          <div className="absolute -top-6 -right-4 w-24 h-24 rounded-full bg-gradient-to-br from-[#FDF3DC]/40 to-[#C8E0CE]/30 blur-2xl pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="h-3.5 w-3.5 text-[#2D5A3D]" />
              <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2D5A3D]">
                Read Before You Eat
              </span>
            </div>
            <div className="flex items-baseline gap-2 mb-2">
              <Eye className="h-5 w-5 text-[#C9963A] self-center" />
              <p className="font-display text-xl sm:text-2xl font-bold leading-none tracking-tight bg-gradient-to-r from-[#1A3D28] to-[#1A3D28] bg-clip-text text-transparent">
                Scan label <span className="text-[#C9963A] mx-0.5">·</span> see the truth
              </p>
            </div>
            <p className="text-[12.5px] text-foreground/80 leading-snug italic">
              Most refined snacks hide their starches and oils behind clever names.
              The barcode tells the science your eyes cannot.
            </p>
            <div className="mt-2.5 flex items-center gap-1.5">
              <ScanBarcode className="h-3 w-3 text-[#2D5A3D]" />
              <p className="text-[12px] font-semibold text-[#1A3D28]">
                Knowledge is the first ingredient
                <span className="font-normal text-muted-foreground"> — every meal.</span>
              </p>
            </div>
          </div>
        </div>

        {/* Hidden camera input */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={() => setMode('camera-prompt')}
          className="hidden"
        />

        {/* Idle state — choose method */}
        {mode === 'idle' && !product && !isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              onClick={() => cameraInputRef.current?.click()}
              className="rounded-lg border-2 border-dashed border-[#C8E0CE] bg-white/50 p-4 text-center hover:border-[#2D5A3D] hover:bg-white/70 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Camera className="h-7 w-7 text-[#2D5A3D] mx-auto mb-1.5" />
              <p className="font-semibold text-[13px]">Scan with camera</p>
              <p className="text-[12px] text-muted-foreground mt-0.5">
                Snap the barcode
              </p>
            </button>
            <button
              onClick={() => setMode('manual')}
              className="rounded-lg border-2 border-dashed border-[#C8E0CE] bg-white/50 p-4 text-center hover:border-[#2D5A3D] hover:bg-white/70 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Keyboard className="h-7 w-7 text-[#2D5A3D] mx-auto mb-1.5" />
              <p className="font-semibold text-[13px]">Enter manually</p>
              <p className="text-[12px] text-muted-foreground mt-0.5">
                Type the barcode
              </p>
            </button>
          </div>
        )}

        {/* Camera prompt — image captured but auto-scan not yet wired */}
        {mode === 'camera-prompt' && !product && !isLoading && (
          <div className="rounded-lg border border-[#FDF3DC] bg-[#FDF3DC]/70 p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-[#C9963A] shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-[13px] font-semibold text-[#C9963A]">
                  Camera captured ✓
                </p>
                <p className="text-[12px] text-[#C9963A] mt-1">
                  Auto-scanning barcodes from photos will activate with the AI
                  upgrade. For now, please type the numbers below the barcode in
                  manual mode.
                </p>
                <div className="flex gap-2 mt-2.5">
                  <Button
                    size="sm"
                    onClick={() => setMode('manual')}
                    className="bg-[#2D5A3D] hover:bg-[#1A3D28] text-white"
                  >
                    <Keyboard className="h-3.5 w-3.5 mr-1.5" />
                    Switch to manual
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleReset}>
                    <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Manual entry */}
        {mode === 'manual' && !product && (
          <form onSubmit={handleManualSubmit} className="space-y-2">
            <label htmlFor="barcode-input" className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
              Barcode number
            </label>
            <div className="flex gap-2">
              <Input
                id="barcode-input"
                name="barcode"
                type="text"
                inputMode="numeric"
                pattern="\d*"
                placeholder="e.g., 8901491101837"
                value={barcode}
                onChange={e => setBarcode(e.target.value.replace(/\D/g, ''))}
                disabled={isLoading}
                autoFocus
              />
              <Button
                type="submit"
                disabled={isLoading || barcode.length < 8}
                className="bg-[#2D5A3D] hover:bg-[#1A3D28] text-white shrink-0"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Look up'
                )}
              </Button>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="text-muted-foreground"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Cancel
            </Button>
          </form>
        )}

        {/* Loading state */}
        {isLoading && !product && (
          <div className="flex items-center justify-center py-8 gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-[13px]">Looking up product...</span>
          </div>
        )}

        {/* Error state */}
        {error && !product && !isLoading && (
          <div className="rounded-lg border border-red-200 bg-red-50/70 p-3">
            <div className="flex items-start gap-2">
              <X className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-[12.5px] text-red-900 leading-snug">{error}</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleReset}
                  className="mt-2 bg-[#F7F3EC] border-red-200"
                >
                  Try again
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Result card */}
        {product && (
          <div className="space-y-3">
            <div className="rounded-[20px] border-2 border-[#E8F2EB] bg-white/80 overflow-hidden">
              <div className="flex gap-3 p-3">
                {product.image_front_thumb_url ? (
                  <img
                    src={product.image_front_thumb_url}
                    alt={product.product_name}
                    className="w-16 h-16 rounded-lg object-cover border bg-muted"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg border bg-muted grid place-items-center">
                    <ScanBarcode className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-[14px] leading-tight">
                      {product.product_name}
                    </h4>
                    {novaInfo && (
                      <span
                        className={`text-[12px] font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap ${novaInfo.tone}`}
                      >
                        {novaInfo.label}
                      </span>
                    )}
                  </div>
                  {product.brands && (
                    <p className="text-[12px] text-muted-foreground italic mt-0.5">
                      {product.brands}
                    </p>
                  )}
                  {product.serving_size && (
                    <p className="text-[12px] text-muted-foreground mt-0.5">
                      Serving: {product.serving_size}
                    </p>
                  )}
                </div>
              </div>

              {/* Patch R9+ HC-3: show per-serving macros (not per-100g) so dieter
                  sees actual log value, not raw per-100g number. */}
              {(() => {
                const servingG = parseServingGrams(product.serving_size) ?? 100;
                const s = servingG / 100;
                return (
                  <>
                    <div className="grid grid-cols-4 gap-2 p-3 pt-0">
                      <Stat label="Cal" value={Math.round((product.nutriments?.['energy-kcal_100g'] ?? 0) * s)} unit="kcal" />
                      <Stat label="P" value={Math.round((product.nutriments?.proteins_100g ?? 0) * s)} unit="g" />
                      <Stat label="C" value={Math.round((product.nutriments?.carbohydrates_100g ?? 0) * s)} unit="g" />
                      <Stat label="F" value={Math.round((product.nutriments?.fat_100g ?? 0) * s)} unit="g" />
                    </div>
                    <p className="text-[12px] text-muted-foreground italic px-3 pb-2">
                      {servingG === 100
                        ? '⚠️ Values per 100g (serving size not on label — adjust if you ate less).'
                        : `Per serving (${servingG}g per label). Source per-100g × ${s.toFixed(2)} scale.`}
                    </p>
                  </>
                );
              })()}

              {/* Nova warning */}
              {product.nova_group === 4 && (
                <div className="border-t bg-red-50/60 px-3 py-2">
                  <p className="text-[11.5px] text-red-800 leading-snug">
                    <strong>⚠️ Ultra-processed.</strong> Per "Heal From The Root":
                    these foods drive inflammation and overwhelm the liver. Consider a
                    whole-food alternative.
                  </p>
                </div>
              )}

              {/* Patch R8 ML-C3: Diet violation warning */}
              {compliance.isViolation && (
                <div className="border-t bg-red-100 px-3 py-2.5 border-l-4 border-l-red-600">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-[12px] font-semibold text-red-900 leading-tight">
                        🚨 Not compatible with your {dietType === 'jain' ? 'Jain' : dietType} diet
                      </p>
                      <ul className="text-[12px] text-red-800 mt-1 ml-3 list-disc">
                        {compliance.reasons.map((r, i) => <li key={i}>{r}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleReset} className="bg-white/70">
                <RotateCcw className="h-4 w-4 mr-2" />
                Scan another
              </Button>
              <Button
                onClick={handleAdd}
                className={`flex-1 text-white ${compliance.isViolation ? 'bg-red-500 hover:bg-red-600 cursor-not-allowed opacity-60' : 'bg-[#2D5A3D] hover:bg-[#1A3D28]'}`}
                disabled={!onMealLogged || compliance.isViolation}
                title={compliance.isViolation ? 'Cannot log — contains forbidden ingredients for your diet' : ''}
              >
                <Plus className="h-4 w-4 mr-2" />
                {compliance.isViolation ? 'Blocked — diet violation' : 'Add to log'}
              </Button>
            </div>

            <p className="text-[12px] text-muted-foreground italic text-center">
              <Check className="h-3 w-3 inline mr-0.5" />
              Real product data via OpenFoodFacts (free, open database).
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const Stat: React.FC<{ label: string; value: number; unit: string }> = ({
  label,
  value,
  unit,
}) => (
  <div className="text-center rounded-md bg-[#E8F2EB]/80 border border-[#E8F2EB] p-1.5">
    <p className="text-[12px] font-semibold uppercase text-[#2D5A3D] tracking-wider">
      {label}
    </p>
    <p className="font-display text-base font-bold leading-none mt-0.5">
      {value}
      <span className="text-[12px] font-medium text-muted-foreground ml-0.5">{unit}</span>
    </p>
  </div>
);

export default BarcodeScanner;


