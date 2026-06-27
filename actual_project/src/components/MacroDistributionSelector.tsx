import React from 'react';

interface MacroDistributionSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (selection: string) => void;
  currentSelection: string;
}

// Patch R11 (2026-05-24): Removed "Mediterranean / DASH / Low-Fat" entries
// that pushed mainstream framings violating Sir's single-axis rule (only carb
// is the enemy; saturated fat and dairy are FINE per book). Kept low-carb,
// moderate low-carb, keto, zone — these align with book.
const MACRO_DISTRIBUTIONS = [
    { name: 'Balanced/Default', desc: 'Whole-food eating with a wide variety. Standard macronutrient ratios.', ratios: '45:20:35', values: [45, 20, 35] },
    { name: 'Moderate Low-Carb', desc: 'Reduce refined carbs; emphasize vegetables, protein, and traditional fats.', ratios: '30:30:40', values: [30, 30, 40] },
    { name: 'Low-Carb (Book-Aligned)', desc: 'Replace most refined carbs with quality protein and traditional fats. Sir\'s preferred default.', ratios: '20:40:40', values: [20, 40, 40] },
    { name: 'Keto/Very Low-Carb', desc: 'Minimal carb (5–10%), high fat. Used in MASLD and diabetes reversal protocols.', ratios: '5:20:75', values: [5, 20, 75] },
    { name: 'Zone', desc: 'Specific macronutrient proportions per meal. 40:30:30 baseline.', ratios: '40:30:30', values: [40, 30, 30] },
    { name: 'No Carb/Carnivore', desc: 'Only animal products. Very restrictive — use only under supervision.', ratios: '1:29:70', values: [1, 29, 70] },
];

const PieChart: React.FC<{ values: number[] }> = ({ values }) => {
  const colors = ['#E8F2EB', '#2D5A3D', '#C9963A']; // Carbs (lime), Protein (sky), Fat (violet)
  const total = values.reduce((acc, v) => acc + v, 0);
  let cumulativePercent = 0;

  const getCoordinatesForPercent = (percent: number) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  return (
    <svg viewBox="-1 -1 2 2" className="w-12 h-12 transform -rotate-90">
      {values.map((value, i) => {
        const [startX, startY] = getCoordinatesForPercent(cumulativePercent / total);
        const percent = value / total;
        cumulativePercent += value;
        const [endX, endY] = getCoordinatesForPercent(cumulativePercent / total);
        const largeArcFlag = percent > 0.5 ? 1 : 0;
        const pathData = [
          `M ${startX} ${startY}`,
          `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
          'L 0 0',
        ].join(' ');

        return <path key={i} d={pathData} fill={colors[i]} />;
      })}
    </svg>
  );
};


const MacroDistributionSelector: React.FC<MacroDistributionSelectorProps> = ({ isOpen, onClose, onSelect, currentSelection }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#F7F3EC] w-full max-w-4xl h-[90vh] rounded-[20px] shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
        <header className="p-4" style={{ borderBottom: '1px solid var(--forest-dark)' }}>
          <h2 className="text-xl font-bold text-white">Choose a Macro Distribution</h2>
        </header>
        <main className="flex-1 overflow-y-auto p-6 space-y-2">
            {/* Patch R35 (2026-05-25) — Hardcoded hex dots replaced with
                Tailwind classes (emerald-200/600 + amber-400) to align
                with design system theming. */}
            <div className="flex justify-between text-xs font-bold text-[#7A9A82] px-4">
                <span>Legend:</span>
                <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#E8F2EB]"></span>Carbs</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#2D5A3D]"></span>Protein</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#C9963A]"></span>Fat</span>
                </div>
            </div>
            {MACRO_DISTRIBUTIONS.map(macro => (
                <button
                    key={macro.name}
                    onClick={() => onSelect(macro.name)}
                    className={`w-full flex items-center p-4 rounded-lg text-left border-2 transition-all duration-200 ${currentSelection === macro.name ? 'bg-[#E8F2EB] border-[#3D7A52] ring-2 ring-[#E8F2EB]' : 'bg-[#F7F3EC] border-[#EDE7D9] hover:bg-[#F7F3EC]'}`}
                >
                    <div className="flex-shrink-0 mr-4">
                        <PieChart values={macro.values} />
                    </div>
                    <div className="flex-grow">
                        <h3 className="font-bold text-[#1A3D28]">{macro.name}</h3>
                        <p className="text-sm text-[#2D5A3D]">{macro.desc}</p>
                    </div>
                    <div className="font-mono font-bold text-[#2D5A3D]">{macro.ratios}</div>
                </button>
            ))}
        </main>
        <footer className="p-4 bg-[#F7F3EC] border-t border-[#EDE7D9] flex justify-end">
            <button onClick={onClose} className="px-4 py-2 bg-[#EDE7D9] text-[#2D5A3D] font-semibold rounded-lg hover:bg-[#D5CCB8]">Close</button>
        </footer>
      </div>
    </div>
  );
};

export default MacroDistributionSelector;
