import { useMemo } from 'react';
import type { Basis, BitValue } from '../services/qiskitApi';

interface QuantumCircuitDiagramProps {
  aliceBit: BitValue;
  aliceBasis: Basis;
  eveMode: 'off' | Basis;
  bobBasis: Basis;
  onChangeAliceBit: (bit: BitValue) => void;
  onChangeAliceBasis: (basis: Basis) => void;
  onChangeEveMode: (mode: 'off' | Basis) => void;
  onChangeBobBasis: (basis: Basis) => void;
}

export function QuantumCircuitDiagram({
  aliceBit,
  aliceBasis,
  eveMode,
  bobBasis,
  onChangeAliceBit,
  onChangeAliceBasis,
  onChangeEveMode,
  onChangeBobBasis,
}: QuantumCircuitDiagramProps) {
  const analysis = useMemo(() => {
    const stateLabel =
      aliceBasis === 'Z' ? (aliceBit === 0 ? '|0⟩' : '|1⟩') : aliceBit === 0 ? '|+⟩' : '|−⟩';

    let pBobZero = 0;
    let pBobOne = 0;
    let outcomeSummary = '';
    let disturbanceNote = '';

    if (eveMode === 'off') {
      if (aliceBasis === bobBasis) {
        pBobZero = aliceBit === 0 ? 100 : 0;
        pBobOne = aliceBit === 1 ? 100 : 0;
        outcomeSummary = `Deterministic ${aliceBit} (bases match, no Eve)`;
        disturbanceNote = 'Zero disturbance. Sifted bit matches Alice with 100% theoretical fidelity.';
      } else {
        pBobZero = 50;
        pBobOne = 50;
        outcomeSummary = 'Uniform 50/50 superposition readout (mismatched bases)';
        disturbanceNote = 'Alice and Bob chose conjugate bases; this position is discarded during sifting.';
      }
    } else {
      const eveMatchesAlice = eveMode === aliceBasis;
      const bobMatchesAlice = bobBasis === aliceBasis;

      if (eveMatchesAlice && bobMatchesAlice) {
        pBobZero = aliceBit === 0 ? 100 : 0;
        pBobOne = aliceBit === 1 ? 100 : 0;
        outcomeSummary = `Deterministic ${aliceBit} (Eve guessed correctly)`;
        disturbanceNote = 'Eve matched Alice’s basis, so her measurement did not disturb the photon state.';
      } else if (!eveMatchesAlice && bobMatchesAlice) {
        pBobZero = 50;
        pBobOne = 50;
        outcomeSummary = '50% chance of 0, 50% chance of 1 (Eve caused disturbance)';
        disturbanceNote =
          'Eve projected the state onto the wrong basis and resent a collapsed eigenstate. Bob now sees a 50% bit-error probability.';
      } else {
        pBobZero = 50;
        pBobOne = 50;
        outcomeSummary = '50/50 random outcome (Alice & Bob mismatched bases)';
        disturbanceNote = 'Discarded during public basis sifting regardless of Eve’s action.';
      }
    }

    const qiskitLines = [
      'from qiskit import QuantumCircuit',
      '',
      'qc = QuantumCircuit(1, 2)',
      '# Alice: state preparation',
      ...(aliceBit === 1 ? ['qc.x(0)'] : []),
      ...(aliceBasis === 'X' ? ['qc.h(0)'] : []),
      ...(aliceBit === 0 && aliceBasis === 'Z' ? ['# Identity (qubit starts in |0⟩)'] : []),
      'qc.barrier()',
      ...(eveMode !== 'off'
        ? [
            `# Eve: intercept-resend in ${eveMode}-basis`,
            ...(eveMode === 'X' ? ['qc.h(0)'] : []),
            'qc.measure(0, 0)',
            ...(eveMode === 'X' ? ['qc.h(0)'] : []),
            'qc.barrier()',
          ]
        : ['# Eve inactive on this channel']),
      `# Bob: measurement in ${bobBasis}-basis`,
      ...(bobBasis === 'X' ? ['qc.h(0)'] : []),
      'qc.measure(0, 1)',
    ];

    return {
      stateLabel,
      pBobZero,
      pBobOne,
      outcomeSummary,
      disturbanceNote,
      qiskitCode: qiskitLines.join('\n'),
    };
  }, [aliceBit, aliceBasis, eveMode, bobBasis]);

  // SVG horizontal gate coordinates
  const wireY = 92;
  const cWireY = 178;

  return (
    <div className="space-y-6">
      {/* Control Toolbar */}
      <div className="surface-panel rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div>
          <span className="block text-xs text-slate-400 mb-2">Alice Bit</span>
          <div className="flex items-center gap-1 p-1 bg-[#070B14] border border-[#1E2C47] rounded-lg">
            {([0, 1] as BitValue[]).map((bit) => (
              <button
                key={bit}
                type="button"
                onClick={() => onChangeAliceBit(bit)}
                className={`flex-1 py-2 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  aliceBit === bit
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                Bit {bit}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs text-slate-400 mb-2">Alice Basis</span>
          <div className="flex items-center gap-1 p-1 bg-[#070B14] border border-[#1E2C47] rounded-lg">
            {(['Z', 'X'] as Basis[]).map((basis) => (
              <button
                key={basis}
                type="button"
                onClick={() => onChangeAliceBasis(basis)}
                className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  aliceBasis === basis
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {basis === 'Z' ? 'Z (+)' : 'X (×)'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs text-slate-400 mb-2">Eve Intercept-Resend</span>
          <div className="flex items-center gap-1 p-1 bg-[#070B14] border border-[#1E2C47] rounded-lg">
            {(['off', 'Z', 'X'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChangeEveMode(mode)}
                className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  eveMode === mode
                    ? mode === 'off'
                      ? 'bg-slate-700/60 text-slate-100 border border-slate-600'
                      : 'bg-violet-500/20 text-violet-200 border border-violet-500/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {mode === 'off' ? 'Off' : mode}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs text-slate-400 mb-2">Bob Basis</span>
          <div className="flex items-center gap-1 p-1 bg-[#070B14] border border-[#1E2C47] rounded-lg">
            {(['Z', 'X'] as Basis[]).map((basis) => (
              <button
                key={basis}
                type="button"
                onClick={() => onChangeBobBasis(basis)}
                className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  bobBasis === basis
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {basis === 'Z' ? 'Z (+)' : 'X (×)'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Circuit SVG Canvas */}
      <div className="surface-panel rounded-xl p-5 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[#1E2C47]">
          <div className="text-sm font-medium text-slate-200">
            Single-Qubit BB84 Circuit Blueprint
          </div>
          <div className="text-xs text-slate-400 font-mono">
            Prepared state: <span className="text-cyan-300">{analysis.stateLabel}</span>
            <span className="mx-2 text-slate-600">·</span>
            Analytical Born-rule preview
          </div>
        </div>

        <svg
          viewBox="0 0 860 230"
          className="w-full min-w-[680px] h-auto"
          role="img"
          aria-label={`BB84 quantum circuit diagram for Alice bit ${aliceBit} in ${aliceBasis} basis, Eve ${eveMode}, Bob ${bobBasis} basis`}
        >
          {/* Stage Region Shading */}
          <rect x="108" y="24" width="166" height="190" rx="8" fill="#0B1628" stroke="#1E2C47" />
          <text x="191" y="44" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="Plus Jakarta Sans">
            Alice · Prepare
          </text>

          <rect
            x="312"
            y="24"
            width="244"
            height="190"
            rx="8"
            fill={eveMode === 'off' ? '#090F1D' : '#16112B'}
            stroke={eveMode === 'off' ? '#1E2C47' : '#5B41A8'}
            strokeDasharray={eveMode === 'off' ? '4 4' : undefined}
          />
          <text
            x="434"
            y="44"
            textAnchor="middle"
            fill={eveMode === 'off' ? '#64748B' : '#C4B5FD'}
            fontSize="11"
            fontFamily="Plus Jakarta Sans"
          >
            {eveMode === 'off' ? 'Quantum Channel · Unintercepted' : `Eve · Intercept (${eveMode}-basis)`}
          </text>

          <rect x="594" y="24" width="194" height="190" rx="8" fill="#0B1628" stroke="#1E2C47" />
          <text x="691" y="44" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="Plus Jakarta Sans">
            Bob · Measure
          </text>

          {/* Wire Labels */}
          <text x="20" y={wireY + 4} fill="#E2E8F0" fontSize="13" fontFamily="IBM Plex Mono">
            q[0] |0⟩
          </text>
          <text x="20" y={cWireY + 4} fill="#94A3B8" fontSize="12" fontFamily="IBM Plex Mono">
            c[0..1]
          </text>

          {/* Quantum Wire */}
          <line x1="94" y1={wireY} x2="824" y2={wireY} stroke="#334155" strokeWidth="2" />

          {/* Classical Double Wire */}
          <line x1="94" y1={cWireY - 2} x2="824" y2={cWireY - 2} stroke="#475569" strokeWidth="1.2" />
          <line x1="94" y1={cWireY + 2} x2="824" y2={cWireY + 2} stroke="#475569" strokeWidth="1.2" />

          {/* Barrier 1 */}
          <line x1="293" y1="62" x2="293" y2="196" stroke="#334155" strokeWidth="1.5" strokeDasharray="5 5" />

          {/* Barrier 2 */}
          <line x1="575" y1="62" x2="575" y2="196" stroke="#334155" strokeWidth="1.5" strokeDasharray="5 5" />

          {/* Alice X Gate */}
          {aliceBit === 1 ? (
            <g transform="translate(132, 70)">
              <rect width="44" height="44" rx="6" fill="#0E2A3A" stroke="#22D3EE" strokeWidth="1.5" />
              <text x="22" y="27" textAnchor="middle" fill="#67E8F9" fontSize="16" fontFamily="IBM Plex Mono" fontWeight="600">
                X
              </text>
            </g>
          ) : (
            <g transform="translate(132, 70)">
              <rect width="44" height="44" rx="6" fill="#0D1424" stroke="#253554" strokeDasharray="3 3" />
              <text x="22" y="26" textAnchor="middle" fill="#64748B" fontSize="13" fontFamily="IBM Plex Mono">
                I
              </text>
            </g>
          )}

          {/* Alice H Gate */}
          {aliceBasis === 'X' ? (
            <g transform="translate(204, 70)">
              <rect width="44" height="44" rx="6" fill="#1F193B" stroke="#A78BFA" strokeWidth="1.5" />
              <text x="22" y="27" textAnchor="middle" fill="#DDD6FE" fontSize="16" fontFamily="IBM Plex Mono" fontWeight="600">
                H
              </text>
            </g>
          ) : (
            <g transform="translate(204, 70)">
              <rect width="44" height="44" rx="6" fill="#0D1424" stroke="#253554" strokeDasharray="3 3" />
              <text x="22" y="26" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="IBM Plex Mono">
                Z-id
              </text>
            </g>
          )}

          {/* State Tag between Alice and Eve */}
          <text x="293" y="218" textAnchor="middle" fill="#22D3EE" fontSize="11" fontFamily="IBM Plex Mono">
            {analysis.stateLabel}
          </text>

          {/* Eve Section */}
          {eveMode === 'off' ? (
            <text x="434" y={wireY - 12} textAnchor="middle" fill="#64748B" fontSize="12" fontFamily="Plus Jakarta Sans">
              Direct fiber transmission
            </text>
          ) : (
            <>
              {eveMode === 'X' && (
                <g transform="translate(332, 70)">
                  <rect width="44" height="44" rx="6" fill="#241942" stroke="#A78BFA" strokeWidth="1.5" />
                  <text x="22" y="27" textAnchor="middle" fill="#E9D5FF" fontSize="16" fontFamily="IBM Plex Mono" fontWeight="600">
                    H
                  </text>
                </g>
              )}

              {/* Eve Measurement */}
              <g transform="translate(412, 70)">
                <rect width="44" height="44" rx="6" fill="#2E1B47" stroke="#C084FC" strokeWidth="1.5" />
                <path d="M10 30 A12 12 0 0 1 34 30" fill="none" stroke="#E9D5FF" strokeWidth="1.5" />
                <line x1="22" y1="30" x2="31" y2="15" stroke="#E9D5FF" strokeWidth="1.5" />
                <text x="22" y="40" textAnchor="middle" fill="#C4B5FD" fontSize="8" fontFamily="IBM Plex Mono">
                  M
                </text>
              </g>
              {/* Measurement line to classical c[0] */}
              <line x1="434" y1="114" x2="434" y2={cWireY - 2} stroke="#A78BFA" strokeWidth="1.3" />
              <polygon points="434,176 429,167 439,167" fill="#A78BFA" />
              <text x="444" y="152" fill="#C4B5FD" fontSize="10" fontFamily="IBM Plex Mono">
                c[0]
              </text>

              {eveMode === 'X' && (
                <g transform="translate(492, 70)">
                  <rect width="44" height="44" rx="6" fill="#241942" stroke="#A78BFA" strokeWidth="1.5" />
                  <text x="22" y="27" textAnchor="middle" fill="#E9D5FF" fontSize="16" fontFamily="IBM Plex Mono" fontWeight="600">
                    H
                  </text>
                </g>
              )}
            </>
          )}

          {/* Bob H Gate */}
          {bobBasis === 'X' ? (
            <g transform="translate(618, 70)">
              <rect width="44" height="44" rx="6" fill="#1F193B" stroke="#A78BFA" strokeWidth="1.5" />
              <text x="22" y="27" textAnchor="middle" fill="#DDD6FE" fontSize="16" fontFamily="IBM Plex Mono" fontWeight="600">
                H
              </text>
            </g>
          ) : (
            <g transform="translate(618, 70)">
              <rect width="44" height="44" rx="6" fill="#0D1424" stroke="#253554" strokeDasharray="3 3" />
              <text x="22" y="26" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="IBM Plex Mono">
                Z-id
              </text>
            </g>
          )}

          {/* Bob Measurement */}
          <g transform="translate(702, 70)">
            <rect width="44" height="44" rx="6" fill="#0E2A3A" stroke="#22D3EE" strokeWidth="1.5" />
            <path d="M10 30 A12 12 0 0 1 34 30" fill="none" stroke="#67E8F9" strokeWidth="1.5" />
            <line x1="22" y1="30" x2="31" y2="15" stroke="#67E8F9" strokeWidth="1.5" />
            <text x="22" y="40" textAnchor="middle" fill="#67E8F9" fontSize="8" fontFamily="IBM Plex Mono">
              M
            </text>
          </g>
          <line x1="724" y1="114" x2="724" y2={cWireY - 2} stroke="#22D3EE" strokeWidth="1.3" />
          <polygon points="724,176 719,167 729,167" fill="#22D3EE" />
          <text x="734" y="152" fill="#67E8F9" fontSize="10" fontFamily="IBM Plex Mono">
            c[1]
          </text>
        </svg>
      </div>

      {/* Analytical Outcome & Qiskit Code Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="surface-panel rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h4 className="text-base font-semibold text-slate-100 mb-1">
              Theoretical Measurement Probabilities
            </h4>
            <p className="text-xs text-slate-400 mb-5">
              Calculated directly from Born’s rule P(m) = |⟨m|ψ⟩|² (analytical formula, not a random simulation).
            </p>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-mono text-slate-300">P(Bob measures 0)</span>
                  <span className="font-mono tabular-nums text-cyan-300 font-semibold">
                    {analysis.pBobZero}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded bg-[#070B14] border border-[#1E2C47] overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 transition-transform origin-left duration-200"
                    style={{ transform: `scaleX(${analysis.pBobZero / 100})` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-mono text-slate-300">P(Bob measures 1)</span>
                  <span className="font-mono tabular-nums text-violet-300 font-semibold">
                    {analysis.pBobOne}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded bg-[#070B14] border border-[#1E2C47] overflow-hidden">
                  <div
                    className="h-full bg-violet-400 transition-transform origin-left duration-200"
                    style={{ transform: `scaleX(${analysis.pBobOne / 100})` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#1E2C47] space-y-1.5">
            <div className="text-sm font-medium text-slate-100">{analysis.outcomeSummary}</div>
            <p className="text-xs text-slate-400 leading-relaxed">{analysis.disturbanceNote}</p>
          </div>
        </div>

        <div className="surface-panel rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-base font-semibold text-slate-100">Corresponding Qiskit Python Code</h4>
            <span className="text-xs text-slate-400 font-mono">1 qubit · 2 clbits</span>
          </div>
          <pre className="flex-1 rounded-lg bg-[#070B14] border border-[#1E2C47] p-4 text-xs font-mono text-slate-200 leading-relaxed overflow-x-auto">
            {analysis.qiskitCode}
          </pre>
        </div>
      </div>
    </div>
  );
}
