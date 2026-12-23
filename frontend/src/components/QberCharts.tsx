import { useState } from 'react';
import { THEORETICAL_QBER_CURVE } from '../data/bb84ReferenceData';
import type { BB84SimulationResponse } from '../services/qiskitApi';

interface QberChartsProps {
  liveRuns: BB84SimulationResponse[];
}

export function QberCharts({ liveRuns }: QberChartsProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Chart dimensions
  const width = 680;
  const height = 290;
  const pad = { top: 24, right: 28, bottom: 48, left: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xScale = (pct: number) => pad.left + (pct / 100) * plotW;
  const yScale = (qber: number) => pad.top + plotH - (qber / 30) * plotH;

  const idealPath = THEORETICAL_QBER_CURVE.map(
    (d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(d.interceptRate).toFixed(1)} ${yScale(d.idealNoNoise).toFixed(1)}`
  ).join(' ');

  const noisyPath = THEORETICAL_QBER_CURVE.map(
    (d, i) =>
      `${i === 0 ? 'M' : 'L'} ${xScale(d.interceptRate).toFixed(1)} ${yScale(d.withTwoPercentNoise).toFixed(1)}`
  ).join(' ');

  const activePoint = hoveredIdx !== null ? THEORETICAL_QBER_CURVE[hoveredIdx] : null;

  const scenarioBars = [
    { label: 'No Eve (0%)', qber: 0, note: 'Ideal noiseless', color: '#10B981' },
    { label: '2% Noise', qber: 2.0, note: 'Optical fiber loss', color: '#22D3EE' },
    { label: '25% Tap', qber: 6.25, note: 'Below threshold', color: '#38BDF8' },
    { label: '44% Tap', qber: 11.0, note: 'Abort bound', color: '#F59E0B' },
    { label: '100% Tap', qber: 25.0, note: 'Full intercept', color: '#A78BFA' },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
      {/* Left: Theoretical QBER Curve */}
      <div className="xl:col-span-7 surface-panel rounded-xl p-6 flex flex-col">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Theoretical QBER vs. Eve Interception Rate
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Analytical formula: QBER = e + (1 − 2e) × 0.25 × p_eve · Shor-Preskill abort limit at 11%
            </p>
          </div>
          <span className="text-xs font-mono text-amber-300">
            Theoretical Curve{liveRuns.length > 0 ? ` + ${liveRuns.length} Qiskit Run${liveRuns.length > 1 ? 's' : ''}` : ''}
          </span>
        </div>

        <div className="relative flex-1 min-h-[260px]">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto"
            role="img"
            aria-label="Line chart of theoretical QBER percentage versus Eve intercept-resend probability"
          >
            {/* Horizontal grid lines */}
            {[0, 5, 10, 15, 20, 25, 30].map((tick) => {
              const y = yScale(tick);
              return (
                <g key={tick}>
                  <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="#19253C" strokeWidth="1" />
                  <text
                    x={pad.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    fill="#64748B"
                    fontSize="11"
                    fontFamily="IBM Plex Mono"
                  >
                    {tick}%
                  </text>
                </g>
              );
            })}

            {/* Vertical grid lines */}
            {[0, 20, 40, 60, 80, 100].map((tick) => {
              const x = xScale(tick);
              return (
                <g key={tick}>
                  <line x1={x} y1={pad.top} x2={x} y2={height - pad.bottom} stroke="#131E33" strokeWidth="1" />
                  <text
                    x={x}
                    y={height - pad.bottom + 18}
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="11"
                    fontFamily="IBM Plex Mono"
                  >
                    {tick}%
                  </text>
                </g>
              );
            })}

            {/* Axis labels */}
            <text
              x={pad.left + plotW / 2}
              y={height - 10}
              textAnchor="middle"
              fill="#94A3B8"
              fontSize="11"
              fontFamily="Plus Jakarta Sans"
            >
              Eve Intercept-Resend Probability (p_eve)
            </text>
            <text
              x={16}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              fill="#94A3B8"
              fontSize="11"
              fontFamily="Plus Jakarta Sans"
              transform={`rotate(-90 16 ${pad.top + plotH / 2})`}
            >
              Expected QBER (%)
            </text>

            {/* 11% Abort Threshold Line */}
            <line
              x1={pad.left}
              y1={yScale(11)}
              x2={width - pad.right}
              y2={yScale(11)}
              stroke="#F59E0B"
              strokeWidth="1.5"
              strokeDasharray="6 5"
            />
            <text
              x={width - pad.right - 6}
              y={yScale(11) - 6}
              textAnchor="end"
              fill="#FBBF24"
              fontSize="10"
              fontFamily="IBM Plex Mono"
            >
              11% Shor-Preskill Threshold
            </text>

            {/* 2% noise theoretical curve */}
            <path d={noisyPath} fill="none" stroke="#A78BFA" strokeWidth="2" strokeDasharray="4 4" />

            {/* Ideal noiseless theoretical curve */}
            <path d={idealPath} fill="none" stroke="#22D3EE" strokeWidth="2.5" />

            {/* Interactive hover points */}
            {THEORETICAL_QBER_CURVE.map((pt, idx) => {
              const cx = xScale(pt.interceptRate);
              const cy = yScale(pt.idealNoNoise);
              const isHovered = hoveredIdx === idx;
              return (
                <g
                  key={pt.interceptRate}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-crosshair"
                >
                  <rect x={cx - 18} y={pad.top} width={36} height={plotH} fill="transparent" />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 6 : 3.5}
                    fill={isHovered ? '#67E8F9' : '#22D3EE'}
                    stroke="#070B14"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}

            {/* Plot genuine live Qiskit runs if connected and executed */}
            {liveRuns.map((run) => {
              const pct = run.eve_enabled ? run.eve_intercept_rate * 100 : 0;
              const cx = xScale(pct);
              const cy = yScale(Math.min(30, run.qber_percent));
              return (
                <g key={run.run_id}>
                  <polygon
                    points={`${cx},${cy - 7} ${cx + 7},${cy} ${cx},${cy + 7} ${cx - 7},${cy}`}
                    fill="#10B981"
                    stroke="#070B14"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}

            {/* Crosshair tooltip */}
            {activePoint && (
              <g pointerEvents="none">
                <line
                  x1={xScale(activePoint.interceptRate)}
                  y1={pad.top}
                  x2={xScale(activePoint.interceptRate)}
                  y2={height - pad.bottom}
                  stroke="#38BDF8"
                  strokeOpacity="0.4"
                  strokeDasharray="3 3"
                />
              </g>
            )}
          </svg>

          {/* Compact Tooltip Readout */}
          <div className="mt-3 pt-3 border-t border-[#1E2C47] flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
            <div className="flex flex-wrap items-center gap-4 text-slate-400">
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-0.5 bg-cyan-400 inline-block" /> Ideal (0% noise)
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-0.5 bg-violet-400 inline-block border-t border-dashed border-violet-400" /> 2% fiber noise
              </span>
              {liveRuns.length > 0 && (
                <span className="inline-flex items-center gap-2 text-emerald-300">
                  ◆ Live Qiskit Run
                </span>
              )}
            </div>
            <div className="text-slate-200 tabular-nums">
              {activePoint
                ? `p_eve=${activePoint.interceptRate}% · Ideal=${activePoint.idealNoNoise.toFixed(2)}% · Noise(2%)=${activePoint.withTwoPercentNoise.toFixed(2)}%`
                : 'Hover curve to inspect exact theoretical values'}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Theoretical Scenario Bar Comparison */}
      <div className="xl:col-span-5 surface-panel rounded-xl p-6 flex flex-col">
        <div className="mb-5">
          <h3 className="text-base font-semibold text-slate-100">
            Expected QBER by Channel Scenario
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Illustrative analytical benchmarks derived from BB84 intercept-resend mathematics.
          </p>
        </div>

        <div className="flex-1 flex flex-col justify-center space-y-4">
          {scenarioBars.map((bar) => (
            <div key={bar.label} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="text-slate-200 font-medium">{bar.label}</span>
                <span className="font-mono tabular-nums text-slate-300">
                  {bar.qber.toFixed(2)}% <span className="text-slate-500">· {bar.note}</span>
                </span>
              </div>
              <div className="relative h-3 w-full rounded bg-[#070B14] border border-[#1E2C47] overflow-hidden">
                {/* 11% threshold marker */}
                <div
                  className="absolute top-0 bottom-0 w-px bg-amber-400/80 z-10"
                  style={{ left: `${(11 / 30) * 100}%` }}
                  aria-hidden="true"
                />
                <div
                  className="h-full rounded-r transition-transform origin-left duration-200"
                  style={{
                    width: `${Math.max(bar.qber === 0 ? 1.5 : 0, (bar.qber / 30) * 100)}%`,
                    backgroundColor: bar.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-[#1E2C47] flex items-center justify-between text-xs text-slate-400">
          <span>Amber marker = 11% abort threshold</span>
          <span className="font-mono tabular-nums">Max axis: 30%</span>
        </div>
      </div>
    </div>
  );
}
