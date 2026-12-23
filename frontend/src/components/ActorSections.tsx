import { useState } from 'react';
import { ResilientImage } from './ResilientImage';
import { PolarizationExplorer } from './PolarizationExplorer';
import { BB84_STATES } from '../data/bb84ReferenceData';

const ALICE_IMG = '/src/assets/images/alice_photon_emitter_1797941539773.jpg';
const BOB_IMG = '/src/assets/images/bob_polarizing_receiver_1797941541404.jpg';
const EVE_IMG = '/src/assets/images/eve_interception_node_1797941539157.jpg';

export function AliceSection() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 surface-panel rounded-xl p-7 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="text-xs text-slate-400">Section 03 · Transmitter Module</div>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-100">
              Alice — Quantum State Preparation
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-[65ch]">
              Alice initiates the BB84 protocol by generating two independent classical random sequences: secret data bits (0 or 1) and encoding bases (Rectilinear Z / + or Diagonal X / ×). Each pair maps uniquely to one of four non-orthogonal single-photon polarization states prepared on a quantum circuit before entering the transmission channel.
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-[#1E2C47] overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[440px]">
              <thead>
                <tr className="border-b border-[#1E2C47] text-slate-400">
                  <th className="py-2.5 pr-4 font-medium">Basis</th>
                  <th className="py-2.5 pr-4 font-medium">Bit</th>
                  <th className="py-2.5 pr-4 font-medium">State</th>
                  <th className="py-2.5 pr-4 font-medium">Polarization</th>
                  <th className="py-2.5 font-medium">Qiskit Gate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#172238] font-mono tabular-nums">
                {BB84_STATES.map((s) => (
                  <tr key={s.id} className="text-slate-200">
                    <td className="py-2.5 pr-4">{s.basis} ({s.basis === 'Z' ? '+' : '×'})</td>
                    <td className="py-2.5 pr-4">{s.bit}</td>
                    <td className={`py-2.5 pr-4 font-semibold ${s.basis === 'Z' ? 'text-cyan-300' : 'text-violet-300'}`}>
                      {s.ket}
                    </td>
                    <td className="py-2.5 pr-4 font-sans text-slate-300">{s.polarizationLabel}</td>
                    <td className="py-2.5 text-slate-300">{s.qiskitGates.join(' → ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 surface-panel rounded-xl overflow-hidden relative min-h-[280px]">
          <ResilientImage
            src={ALICE_IMG}
            alt="Scientific isometric illustration of Alice's single-photon polarization emitter"
            fallbackLabel="Alice Photon Emitter Optical Assembly"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070B14]/95 via-[#070B14]/55 to-transparent p-5">
            <div className="text-xs text-cyan-300 font-mono">Optical Analog</div>
            <div className="text-sm font-medium text-slate-100 mt-0.5">
              Single-photon source with half-wave plate polarization modulator
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-slate-100">Interactive Polarization State Explorer</h3>
        <p className="text-xs text-slate-400">
          Select any BB84 state below to inspect its polarization angle, Bloch coordinates, Qiskit preparation gates, and exact theoretical readout probabilities.
        </p>
        <PolarizationExplorer />
      </div>
    </div>
  );
}

export function BobSection() {
  const [aliceBasis, setAliceBasis] = useState<'Z' | 'X'>('Z');
  const [aliceBit, setAliceBit] = useState<0 | 1>(0);
  const [bobBasis, setBobBasis] = useState<'Z' | 'X'>('Z');

  const basisMatch = aliceBasis === bobBasis;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 surface-panel rounded-xl overflow-hidden relative min-h-[280px]">
          <ResilientImage
            src={BOB_IMG}
            alt="Scientific isometric illustration of Bob's polarizing beam splitter and twin photon detectors"
            fallbackLabel="Bob Polarizing Beam Splitter Receiver"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070B14]/95 via-[#070B14]/55 to-transparent p-5">
            <div className="text-xs text-cyan-300 font-mono">Detection Stage</div>
            <div className="text-sm font-medium text-slate-100 mt-0.5">
              Polarizing beam splitter routing photons to dual single-photon detectors
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 surface-panel rounded-xl p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="text-xs text-slate-400">Section 04 · Receiver Module</div>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-100">
              Bob — Quantum Receiver
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-[65ch]">
              Because Bob does not know which basis Alice selected before each photon arrives, he independently picks a random measurement basis (Z or X) for every qubit. When measuring in the X-basis, Qiskit applies a Hadamard gate immediately before standard computational-basis readout to rotate |+⟩ → |0⟩ and |−⟩ → |1⟩.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-[#1E2C47]">
            <div className="space-y-1.5">
              <div className="text-sm font-semibold text-cyan-300">Matched Bases (~50%)</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                When Alice and Bob pick the same basis (both Z or both X), Bob measures Alice’s exact encoded bit with 100% probability in an ideal noiseless channel. These bits survive basis sifting.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="text-sm font-semibold text-violet-300">Mismatched Bases (~50%)</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                When Alice and Bob choose conjugate bases, superposition forces a uniform 50/50 random outcome. Both parties discard these positions during public classical reconciliation.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Receiver Outcome Calculator (pure Born rule, no RNG) */}
      <div className="surface-panel rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-100">Basis Reconciliation Outcome Check</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Deterministic Born-rule comparison showing whether Bob keeps or discards the qubit during sifting.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">No eavesdropper · ideal channel</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <span className="block text-xs text-slate-400">Alice Sent State</span>
            <div className="grid grid-cols-2 gap-1.5">
              {([
                { basis: 'Z', bit: 0, label: 'Z · 0 |0⟩' },
                { basis: 'Z', bit: 1, label: 'Z · 1 |1⟩' },
                { basis: 'X', bit: 0, label: 'X · 0 |+⟩' },
                { basis: 'X', bit: 1, label: 'X · 1 |−⟩' },
              ] as const).map((item) => {
                const active = aliceBasis === item.basis && aliceBit === item.bit;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setAliceBasis(item.basis);
                      setAliceBit(item.bit);
                    }}
                    className={`py-2 px-2 text-xs font-mono rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                        : 'bg-[#070B14] border-[#1E2C47] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs text-slate-400">Bob Measurement Basis</span>
            <div className="flex gap-2">
              {(['Z', 'X'] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBobBasis(b)}
                  className={`flex-1 py-2.5 text-xs font-mono rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    bobBasis === b
                      ? 'bg-violet-500/20 border-violet-400/50 text-violet-200'
                      : 'bg-[#070B14] border-[#1E2C47] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {b === 'Z' ? 'Z-Basis (+)' : 'X-Basis (×)'}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-[#070B14] border border-[#1E2C47] p-4 flex flex-col justify-center">
            <div className="text-xs font-mono mb-1">
              {basisMatch ? (
                <span className="text-emerald-300">● KEEP · Bases Matched</span>
              ) : (
                <span className="text-amber-300">▲ DISCARD · Mismatched Bases</span>
              )}
            </div>
            <div className="text-sm font-medium text-slate-100">
              {basisMatch
                ? `Deterministic readout: Bit ${aliceBit} (100% fidelity)`
                : 'Random readout: 50% bit 0 / 50% bit 1'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EveSection() {
  const [interceptPct, setInterceptPct] = useState(100);
  const expectedQber = Number((0.25 * interceptPct).toFixed(2));
  const exceedsBound = expectedQber > 11;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 surface-panel rounded-xl p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="text-xs text-slate-400">Section 05 · Security Threat Model</div>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-100">
              Eve — Intercept-Resend Eavesdropping Attack
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-[65ch]">
              In the classic intercept-resend attack, eavesdropper Eve taps the quantum channel between Alice and Bob. Because the No-Cloning Theorem forbids duplicating an unknown photon state, Eve must measure each intercepted qubit in a guessed basis (Z or X) and forward a newly prepared photon to Bob.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-[#1E2C47]">
            <div>
              <div className="text-2xl font-mono font-semibold tabular-nums text-slate-100">50%</div>
              <div className="text-xs text-slate-400 mt-1">Probability Eve picks the wrong measurement basis</div>
            </div>
            <div>
              <div className="text-2xl font-mono font-semibold tabular-nums text-slate-100">50%</div>
              <div className="text-xs text-slate-400 mt-1">Error chance at Bob when Eve guessed wrong</div>
            </div>
            <div>
              <div className="text-2xl font-mono font-semibold tabular-nums text-violet-300">25%</div>
              <div className="text-xs text-slate-400 mt-1">Resulting QBER at full interception (0.5 × 0.5)</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 surface-panel rounded-xl overflow-hidden relative min-h-[280px]">
          <ResilientImage
            src={EVE_IMG}
            alt="Scientific illustration of an optical fiber tapping prism introducing disturbance"
            fallbackLabel="Eve Optical Interception Prism"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070B14]/95 via-[#070B14]/55 to-transparent p-5">
            <div className="text-xs text-violet-300 font-mono">Quantum Disturbance</div>
            <div className="text-sm font-medium text-slate-100 mt-0.5">
              Measuring a photon in a conjugate basis collapses its state irreversibly
            </div>
          </div>
        </div>
      </div>

      {/* Analytical Attack Probability Calculator */}
      <div className="surface-panel rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Analytical Interception Impact Calculator
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Computes exact theoretical QBER expectation using QBER = 0.25 × p_eve (noiseless channel).
            </p>
          </div>
          <span className="text-xs font-mono text-amber-300">Formula Only · Not Simulated Data</span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="eve-slider" className="text-slate-300 font-medium">
              Fraction of Photons Intercepted by Eve (p_eve)
            </label>
            <span className="font-mono tabular-nums text-violet-300 font-semibold">{interceptPct}%</span>
          </div>
          <input
            id="eve-slider"
            type="range"
            min={0}
            max={100}
            step={2}
            value={interceptPct}
            onChange={(e) => setInterceptPct(Number(e.target.value))}
            className="w-full accent-violet-400"
          />
          <div className="flex justify-between text-[11px] font-mono text-slate-500">
            <span>0% (No Eve)</span>
            <span>44% (11% Threshold)</span>
            <span>100% (Full Intercept)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#1E2C47]">
          <div className="rounded-lg bg-[#070B14] border border-[#1E2C47] p-4">
            <div className="text-xs text-slate-400">Expected QBER</div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-slate-100 mt-1">
              {expectedQber.toFixed(2)}%
            </div>
          </div>
          <div className="rounded-lg bg-[#070B14] border border-[#1E2C47] p-4">
            <div className="text-xs text-slate-400">Shor-Preskill Limit</div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-amber-300 mt-1">
              11.00%
            </div>
          </div>
          <div className="rounded-lg bg-[#070B14] border border-[#1E2C47] p-4">
            <div className="text-xs text-slate-400">Theoretical Verdict</div>
            <div
              className={`text-sm font-mono font-semibold mt-2 ${
                exceedsBound ? 'text-rose-300' : expectedQber === 11 ? 'text-amber-300' : 'text-emerald-300'
              }`}
            >
              {exceedsBound
                ? '✖ ABORT · Eve Detectable'
                : expectedQber === 11
                ? '▲ BORDERLINE · Limit Reached'
                : '● BELOW BOUND · Needs More Samples'}
            </div>
          </div>
        </div>
      </div>

      {/* Exact 4-case Probability Tree Table */}
      <div className="surface-panel rounded-xl p-6 overflow-x-auto">
        <h3 className="text-base font-semibold text-slate-100 mb-3">
          Conditional Probability Breakdown (When Alice & Bob Match Bases)
        </h3>
        <table className="w-full text-left text-xs border-collapse min-w-[540px]">
          <thead>
            <tr className="border-b border-[#1E2C47] text-slate-400">
              <th className="py-2.5 pr-4 font-medium">Case</th>
              <th className="py-2.5 pr-4 font-medium">Eve Basis vs Alice</th>
              <th className="py-2.5 pr-4 font-medium">Case Probability</th>
              <th className="py-2.5 pr-4 font-medium">Bob Bit Error Prob.</th>
              <th className="py-2.5 font-medium">Contribution to QBER</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#172238] tabular-nums">
            <tr>
              <td className="py-2.5 pr-4 text-slate-200">Correct Eve Guess</td>
              <td className="py-2.5 pr-4 font-mono text-cyan-300">Match (Z=Z or X=X)</td>
              <td className="py-2.5 pr-4 font-mono">0.50</td>
              <td className="py-2.5 pr-4 font-mono">0.00</td>
              <td className="py-2.5 font-mono text-slate-300">0.00</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-4 text-slate-200">Wrong Eve Guess</td>
              <td className="py-2.5 pr-4 font-mono text-violet-300">Mismatch (Z≠X)</td>
              <td className="py-2.5 pr-4 font-mono">0.50</td>
              <td className="py-2.5 pr-4 font-mono">0.50</td>
              <td className="py-2.5 font-mono text-violet-300 font-semibold">0.25 (25%)</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
