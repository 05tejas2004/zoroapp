import React from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// TrendChart — Pure SVG line / bar chart for time-series data.
//
// No external dependencies · zero API · works offline.
// Used in CoachDashboard for HbA1c · Weight · Mood · Adherence trends.
//
// Variants:
//   • line: smooth polyline + dots + optional target band
//   • bar: vertical bars for daily values
//   • mini: compact 60×24 sparkline for inline use
// ─────────────────────────────────────────────────────────────────────────────

export interface TrendPoint {
  label: string;   // 'YYYY-MM-DD' or 'Mon' etc.
  value: number;
  color?: string;  // override per-point (e.g. red if out of target band)
}

interface TrendChartProps {
  data: TrendPoint[];
  variant?: 'line' | 'bar' | 'mini';
  color?: string;
  height?: number;
  showAxes?: boolean;
  yMin?: number;
  yMax?: number;
  targetBand?: { from: number; to: number; label?: string };
  unit?: string;
  emptyMessage?: string;
}

const TrendChart: React.FC<TrendChartProps> = ({
  data,
  variant = 'line',
  color = '#2D5A3D',
  height = 100,
  showAxes = true,
  yMin,
  yMax,
  targetBand,
  unit = '',
  emptyMessage = 'No data yet — log a few days to see your trend',
}) => {
  if (data.length === 0) {
    return (
      <div className="rounded-lg bg-[#F7F3EC] border border-[#EDE7D9] p-4 text-center" style={{ minHeight: height }}>
        <p className="text-xs text-[#7A7A7A] italic">{emptyMessage}</p>
      </div>
    );
  }

  // Auto-scale
  const values = data.map((d) => d.value);
  const dataMin = Math.min(...values);
  const dataMax = Math.max(...values);
  const lo = yMin ?? (dataMin - (dataMax - dataMin) * 0.1);
  const hi = yMax ?? (dataMax + (dataMax - dataMin) * 0.1 || dataMax + 1);
  const span = hi - lo || 1;

  // SVG layout
  const W = 320;
  const H = height;
  const padL = showAxes ? 30 : 5;
  const padR = 8;
  const padT = 8;
  const padB = showAxes ? 18 : 4;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const xOf = (i: number) => padL + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const yOf = (v: number) => padT + innerH - ((v - lo) / span) * innerH;

  // Target band Y-range
  const bandY1 = targetBand ? yOf(targetBand.to) : 0;
  const bandY2 = targetBand ? yOf(targetBand.from) : 0;

  // Line path
  const linePath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(d.value).toFixed(1)}`).join(' ');
  // Filled-area path under line
  const areaPath = data.length > 1
    ? `${linePath} L ${xOf(data.length - 1).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${xOf(0).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
    : '';

  if (variant === 'mini') {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="xMidYMid meet">
        <path d={linePath} stroke={color} strokeWidth={2} fill="none" />
      </svg>
    );
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="xMidYMid meet">
      {/* Target band */}
      {targetBand && (
        <>
          <rect x={padL} y={Math.min(bandY1, bandY2)} width={innerW} height={Math.abs(bandY2 - bandY1)} fill="#2D5A3D" opacity="0.08" />
          <line x1={padL} y1={bandY1} x2={padL + innerW} y2={bandY1} stroke="#2D5A3D" strokeDasharray="2 3" strokeWidth={1} opacity="0.6" />
          <line x1={padL} y1={bandY2} x2={padL + innerW} y2={bandY2} stroke="#2D5A3D" strokeDasharray="2 3" strokeWidth={1} opacity="0.6" />
          {targetBand.label && (
            <text x={padL + innerW - 4} y={bandY1 + 10} fontSize="8" fill="#2D5A3D" textAnchor="end" fontWeight="600">
              {targetBand.label}
            </text>
          )}
        </>
      )}

      {/* Y-axis */}
      {showAxes && (
        <>
          <line x1={padL} y1={padT} x2={padL} y2={padT + innerH} stroke="#EDE7D9" strokeWidth={1} />
          <text x={padL - 4} y={padT + 8} fontSize="8" fill="#7A7A7A" textAnchor="end">{hi.toFixed(1)}</text>
          <text x={padL - 4} y={padT + innerH} fontSize="8" fill="#7A7A7A" textAnchor="end">{lo.toFixed(1)}</text>
        </>
      )}

      {/* Bar variant */}
      {variant === 'bar' && data.map((d, i) => {
        const barW = Math.max(4, innerW / data.length * 0.7);
        const cx = xOf(i);
        const barH = padT + innerH - yOf(d.value);
        return (
          <rect
            key={i}
            x={cx - barW / 2}
            y={yOf(d.value)}
            width={barW}
            height={barH}
            fill={d.color ?? color}
            rx={2}
          />
        );
      })}

      {/* Line variant */}
      {variant === 'line' && (
        <>
          {data.length > 1 && (
            <path d={areaPath} fill={color} opacity="0.1" />
          )}
          <path d={linePath} stroke={color} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {data.map((d, i) => (
            <circle key={i} cx={xOf(i)} cy={yOf(d.value)} r={3} fill={d.color ?? color} stroke="#fff" strokeWidth={1.5} />
          ))}
        </>
      )}

      {/* X-axis labels (first, last, middle) */}
      {showAxes && data.length > 0 && (
        <>
          <text x={xOf(0)} y={H - 4} fontSize="8" fill="#7A7A7A" textAnchor="start">{data[0].label}</text>
          {data.length > 2 && (
            <text x={xOf(Math.floor(data.length / 2))} y={H - 4} fontSize="8" fill="#7A7A7A" textAnchor="middle">
              {data[Math.floor(data.length / 2)].label}
            </text>
          )}
          {data.length > 1 && (
            <text x={xOf(data.length - 1)} y={H - 4} fontSize="8" fill="#7A7A7A" textAnchor="end">
              {data[data.length - 1].label}
            </text>
          )}
        </>
      )}

      {/* Latest value label */}
      {data.length > 0 && (
        <text
          x={xOf(data.length - 1)}
          y={Math.max(yOf(data[data.length - 1].value) - 6, padT + 8)}
          fontSize="10"
          fill={color}
          textAnchor="end"
          fontWeight="700"
        >
          {data[data.length - 1].value.toFixed(1)}{unit}
        </text>
      )}
    </svg>
  );
};

export default TrendChart;
