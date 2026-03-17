"use client";

interface GaugeChartProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  unit?: string;
  color?: string;
  size?: number;
}

export function GaugeChart({
  value, min = 0, max = 100, label, unit = "%",
  color = "#22c55e", size = 120,
}: GaugeChartProps) {
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const r = (size / 2) - 12;
  const cx = size / 2;
  const cy = size / 2;
  const startAngle = -210;
  const totalAngle = 240;
  const currentAngle = startAngle + totalAngle * pct;

  const polarToXY = (angle: number, radius: number) => {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
  };

  const describeArc = (from: number, to: number, radius: number) => {
    const start = polarToXY(from, radius);
    const end = polarToXY(to, radius);
    const large = Math.abs(to - from) > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${large} 1 ${end.x} ${end.y}`;
  };

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size * 0.85} viewBox={`0 0 ${size} ${size}`} style={{ overflow: "visible" }}>
        {/* Background arc */}
        <path
          d={describeArc(startAngle, startAngle + totalAngle, r)}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Value arc */}
        {pct > 0 && (
          <path
            d={describeArc(startAngle, currentAngle, r)}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        )}
        {/* Value text */}
        <text x={cx} y={cy + 6} textAnchor="middle" fill="white" fontSize="18" fontWeight="700">
          {typeof value === "number" ? value.toFixed(1) : value}
        </text>
        <text x={cx} y={cy + 22} textAnchor="middle" fill="rgba(148,163,184,0.8)" fontSize="11">
          {unit}
        </text>
      </svg>
      {label && <p className="text-xs text-slate-400 mt-1 text-center">{label}</p>}
    </div>
  );
}
