import React, { useState } from 'react';
import { PrePostDatum, SubjectPerformanceDatum } from '../utils/dssEngine';

interface GapDistributionChartProps {
  critical: number;
  support: number;
  stable: number;
}

export const GapDistributionChart: React.FC<GapDistributionChartProps> = ({
  critical,
  support,
  stable,
}) => {
  const [hovered, setHovered] = useState<string | null>(null);
  const total = critical + support + stable;

  const segments = [
    { key: 'critical', label: 'Critical Gap (< 60%)', value: critical, color: '#DC2626' },
    { key: 'support', label: 'Needs Support (60–74%)', value: support, color: '#D97706' },
    { key: 'stable', label: 'Stable / Mastered (≥ 75%)', value: stable, color: '#16A34A' },
  ];

  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  const activeSegment = segments.find((s) => s.key === hovered);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-6 h-full py-2">
      <div className="relative w-48 h-48 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90" role="img" aria-label="Learning-Gap Classification Distribution Donut Chart">
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="22"
          />
          {total > 0 &&
            segments.map((seg) => {
              const fraction = seg.value / total;
              const dashLength = fraction * circumference;
              const offset = -cumulative * circumference;
              cumulative += fraction;
              if (seg.value === 0) return null;
              const isHovered = hovered === seg.key;
              return (
                <circle
                  key={seg.key}
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isHovered ? 26 : 22}
                  strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                  strokeDashoffset={offset}
                  className="transition-all duration-150 cursor-pointer"
                  onMouseEnter={() => setHovered(seg.key)}
                  onMouseLeave={() => setHovered(null)}
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <span className="text-2xl font-bold text-slate-900 tabular-nums font-display">
            {activeSegment ? activeSegment.value : total}
          </span>
          <span className="text-xs text-slate-500 leading-tight mt-0.5">
            {activeSegment ? activeSegment.label.split(' (')[0] : 'Total Classified'}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-3">
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
          return (
            <div
              key={seg.key}
              onMouseEnter={() => setHovered(seg.key)}
              onMouseLeave={() => setHovered(null)}
              className={`flex items-center justify-between px-3 py-2 rounded-lg border transition-colors cursor-default ${
                hovered === seg.key
                  ? 'border-slate-300 bg-slate-50'
                  : 'border-slate-100 bg-white'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="text-xs font-medium text-slate-700 truncate">
                  {seg.label}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 tabular-nums">
                <span className="text-sm font-semibold text-slate-900">{seg.value}</span>
                <span className="text-xs text-slate-400 w-9 text-right">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface SubjectPerformanceChartProps {
  data: SubjectPerformanceDatum[];
}

export const SubjectPerformanceChart: React.FC<SubjectPerformanceChartProps> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-slate-400">
        No subject assessment scores recorded for the active filter.
      </div>
    );
  }

  const width = 460;
  const height = 240;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 20;
  const padBottom = 38;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const yTicks = [0, 25, 50, 75, 100];
  const thresholdY = padTop + chartH - (75 / 100) * chartH;
  const slotW = chartW / Math.max(data.length, 1);
  const barW = Math.min(44, slotW * 0.56);

  const getBarColor = (score: number) => {
    if (score >= 75) return '#16A34A';
    if (score >= 60) return '#D97706';
    return '#DC2626';
  };

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-60 overflow-visible"
        role="img"
        aria-label="Class Average Performance by Subject Bar Chart"
      >
        {yTicks.map((tick) => {
          const y = padTop + chartH - (tick / 100) * chartH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={tick === 75 ? '#16A34A' : '#E2E8F0'}
                strokeDasharray={tick === 75 ? '4 4' : undefined}
                strokeWidth={tick === 75 ? 1.2 : 1}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] tabular-nums"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        <text
          x={width - padRight}
          y={thresholdY - 5}
          textAnchor="end"
          className="fill-emerald-700 text-[10px] font-medium"
        >
          75% Mastery Target
        </text>

        {data.map((d, idx) => {
          const x = padLeft + idx * slotW + (slotW - barW) / 2;
          const barH = (Math.min(100, Math.max(0, d.score)) / 100) * chartH;
          const y = padTop + chartH - barH;
          const color = getBarColor(d.score);
          const isHovered = hoveredIdx === idx;
          const shortLabel = d.label.length > 13 ? d.label.slice(0, 12) + '…' : d.label;

          return (
            <g
              key={d.subjectId}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <rect
                x={x}
                y={y}
                width={barW}
                height={Math.max(barH, 2)}
                rx={4}
                fill={color}
                opacity={isHovered ? 1 : 0.88}
                className="transition-opacity duration-150"
              />
              <text
                x={x + barW / 2}
                y={y - 6}
                textAnchor="middle"
                className="fill-slate-800 text-[11px] font-semibold tabular-nums"
              >
                {d.score > 0 ? `${d.score.toFixed(1)}%` : '—'}
              </text>
              <text
                x={x + barW / 2}
                y={height - 14}
                textAnchor="middle"
                className="fill-slate-600 text-[10px] font-medium"
              >
                {shortLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

interface PrePostComparisonChartProps {
  data: PrePostDatum[];
}

export const PrePostComparisonChart: React.FC<PrePostComparisonChartProps> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-slate-400">
        No completed Pre/Post intervention pairs yet for this filter. Assign an intervention and record a post-score to compare gains.
      </div>
    );
  }

  const width = 760;
  const height = 240;
  const padLeft = 40;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 38;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const yTicks = [0, 25, 50, 75, 100];
  const slotW = chartW / Math.max(data.length, 1);
  const barW = Math.min(28, slotW * 0.24);
  const gap = 8;

  return (
    <div className="w-full">
      <div className="flex items-center justify-end gap-5 mb-2 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-slate-400 inline-block" />
          Pre-Intervention Baseline
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 inline-block" />
          Post-Intervention Mastery
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-60 overflow-visible"
        role="img"
        aria-label="Pre vs Post Intervention Progress Comparison Chart"
      >
        {yTicks.map((tick) => {
          const y = padTop + chartH - (tick / 100) * chartH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={tick === 75 ? '#16A34A' : '#E2E8F0'}
                strokeDasharray={tick === 75 ? '4 4' : undefined}
                strokeWidth={1}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] tabular-nums"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {data.map((d, idx) => {
          const groupCenter = padLeft + idx * slotW + slotW / 2;
          const preX = groupCenter - barW - gap / 2;
          const postX = groupCenter + gap / 2;
          const preH = (d.preScore / 100) * chartH;
          const postH = (d.postScore / 100) * chartH;
          const isHovered = hoveredIdx === idx;

          return (
            <g
              key={d.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={preX}
                y={padTop + chartH - preH}
                width={barW}
                height={Math.max(preH, 2)}
                rx={3}
                fill="#94A3B8"
                opacity={isHovered ? 1 : 0.85}
              />
              <text
                x={preX + barW / 2}
                y={padTop + chartH - preH - 6}
                textAnchor="middle"
                className="fill-slate-500 text-[10px] tabular-nums"
              >
                {d.preScore.toFixed(0)}%
              </text>

              <rect
                x={postX}
                y={padTop + chartH - postH}
                width={barW}
                height={Math.max(postH, 2)}
                rx={3}
                fill="#2563EB"
                opacity={isHovered ? 1 : 0.92}
              />
              <text
                x={postX + barW / 2}
                y={padTop + chartH - postH - 6}
                textAnchor="middle"
                className="fill-blue-700 text-[10px] font-semibold tabular-nums"
              >
                {d.postScore.toFixed(0)}%
              </text>

              <text
                x={groupCenter}
                y={height - 12}
                textAnchor="middle"
                className="fill-slate-700 text-[11px] font-medium"
              >
                {d.label} ({d.gain >= 0 ? `+${d.gain.toFixed(1)}%` : `${d.gain.toFixed(1)}%`})
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
