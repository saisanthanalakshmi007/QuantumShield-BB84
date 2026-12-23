import { useState } from 'react';
import { BB84_STATES, type BB84StateSpec } from '../data/bb84ReferenceData';

export function PolarizationExplorer() {
  const [selectedId, setSelectedId] = useState<string>('z0');
  const activeState: BB84StateSpec = BB84_STATES.find((s) => s.id === selectedId) ?? BB84_STATES[0];

  // Analytical angle lines for the 4 states
  const center = 110;
  const radius = 78;

  const angleToCoords = (deg: number, r = radius) => {
    const rad = (-deg * Math.PI) / 180;
    return {
      x1: center - Math.cos(rad) * r,
      y1: center - Math.sin(rad) * r,
      x2: center + Math.cos(rad) * r,
      y2: center + Math.sin(rad) * r,
    };
  };

  const activeLine = angleToCoords(activeState.angleDeg, radius - 6);

  return (
    <div className="surface-panel rounded-xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
      {/* SVG Polarization Disc */}
      <div className="md:col-span-5 flex flex-col items-center">
        <svg
          viewBox="0 0 220 220"
          className="w-52 h-52"
          role="img"
          aria-label={`Photon polarization diagram highlighting ${activeState.ket} at ${activeState.angleDeg} degrees`}
        >
          <circle cx={center} cy={center} r={radius + 14} fill="#070B14" stroke="#1E2C47" strokeWidth="1" />
          <circle cx={center} cy={center} r={radius} fill="none" stroke="#1E2C47" strokeDasharray="3 4" />

          {/* Subtle reference axes */}
          <line x1={center - radius} y1={center} x2={center + radius} y2={center} stroke="#23324E" strokeWidth="1" />
          <line x1={center} y1={center - radius} x2={center} y2={center + radius} stroke="#23324E" strokeWidth="1" />
          <line x1={center - 55} y1={center - 55} x2={center + 55} y2={center + 55} stroke="#23324E" strokeWidth="1" strokeDasharray="2 3" />
          <line x1={center - 55} y1={center + 55} x2={center + 55} y2={center - 55} stroke="#23324E" strokeWidth="1" strokeDasharray="2 3" />

          {/* Active polarization vector */}
          <line
            x1={activeLine.x1}
            y1={activeLine.y1}
            x2={activeLine.x2}
            y2={activeLine.y2}
            stroke={activeState.basis === 'Z' ? '#22D3EE' : '#A78BFA'}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle
            cx={activeLine.x2}
            cy={activeLine.y2}
            r="5"
            fill={activeState.basis === 'Z' ? '#22D3EE' : '#A78BFA'}
          />
          <circle
            cx={activeLine.x1}
            cy={activeLine.y1}
            r="5"
            fill={activeState.basis === 'Z' ? '#22D3EE' : '#A78BFA'}
          />
          <circle cx={center} cy={center} r="4" fill="#F1F5F9" />

          {/* Cardinal labels */}
          <text x={center + radius + 20} y={center + 4} textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="IBM Plex Mono">
            0°
          </text>
          <text x={center} y={center - radius - 20} textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="IBM Plex Mono">
            90°
          </text>
          <text x={center + 69} y={center - 62} textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="IBM Plex Mono">
            45°
          </text>
          <text x={center - 71} y={center - 62} textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="IBM Plex Mono">
            135°
          </text>
        </svg>
        <div className="mt-2 text-xs font-mono text-slate-400">
          {activeState.ket} · {activeState.polarizationLabel}
        </div>
      </div>

      {/* Selector & Details */}
      <div className="md:col-span-7 space-y-5">
        <div className="flex flex-wrap gap-2">
          {BB84_STATES.map((state) => {
            const isSelected = state.id === activeState.id;
            return (
              <button
                key={state.id}
                type="button"
                onClick={() => setSelectedId(state.id)}
                className={`px-3.5 py-2 text-xs font-mono rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  isSelected
                    ? state.basis === 'Z'
                      ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200'
                      : 'bg-violet-500/15 border-violet-400/50 text-violet-200'
                    : 'bg-[#070B14] border-[#1E2C47] text-slate-400 hover:text-slate-200'
                }`}
              >
                {state.basis} · Bit {state.bit} · {state.ket}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>{activeState.basisName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">Gates: {activeState.qiskitGates.join(' → ')}</span>
          </div>
          <h4 className="text-lg font-semibold text-slate-100">
            State {activeState.ket} — {activeState.polarizationLabel}
          </h4>
          <p className="text-sm text-slate-300 leading-relaxed">{activeState.description}</p>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#1E2C47] text-xs font-mono">
          <div>
            <div className="text-slate-500 mb-1">Bloch (x, y, z)</div>
            <div className="text-slate-200 tabular-nums">
              ({activeState.blochVector.x}, {activeState.blochVector.y}, {activeState.blochVector.z})
            </div>
          </div>
          <div>
            <div className="text-slate-500 mb-1">Z-basis Readout</div>
            <div className="text-cyan-300 tabular-nums">
              {activeState.basis === 'Z' ? `100% → ${activeState.bit}` : '50% → 0 / 50% → 1'}
            </div>
          </div>
          <div>
            <div className="text-slate-500 mb-1">X-basis Readout</div>
            <div className="text-violet-300 tabular-nums">
              {activeState.basis === 'X' ? `100% → ${activeState.bit}` : '50% → 0 / 50% → 1'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
