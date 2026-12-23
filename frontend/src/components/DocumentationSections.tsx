import { useState } from 'react';
import { Copy, Check, Download, Server, ArrowRight } from 'lucide-react';
import {
  BB84_WORKFLOW_STEPS,
  ILLUSTRATIVE_WALKTHROUGH_8Q,
  PYTHON_QISKIT_BACKEND_CODE,
  THEORETICAL_BASELINE_TABLE,
} from '../data/bb84ReferenceData';
import type { BB84SimulationResponse } from '../services/qiskitApi';
import { QberCharts } from './QberCharts';

export function WorkflowSection() {
  const [activeStep, setActiveStep] = useState(1);
  const [showEveInTable, setShowEveInTable] = useState(true);
  const currentStep = BB84_WORKFLOW_STEPS.find((s) => s.step === activeStep) ?? BB84_WORKFLOW_STEPS[0];

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="text-xs text-slate-400">Section 06 · End-to-End Sequence</div>
        <h2 className="text-3xl font-semibold tracking-tight text-slate-100">
          BB84 Protocol Workflow
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed max-w-[68ch]">
          Proposed by Charles Bennett and Gilles Brassard in 1984, BB84 combines one-way quantum transmission with public authenticated classical reconciliation. Step through each stage below to trace how a shared secret key emerges—or gets aborted when eavesdropping is detected.
        </p>
      </div>

      {/* Interactive 6-Step Stepper */}
      <div className="surface-panel rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {BB84_WORKFLOW_STEPS.map((step) => {
            const isActive = step.step === activeStep;
            return (
              <button
                key={step.step}
                type="button"
                onClick={() => setActiveStep(step.step)}
                className={`text-left px-3 py-3 rounded-lg border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-cyan-500/15 border-cyan-400/50 text-slate-100'
                    : 'bg-[#070B14] border-[#1E2C47] text-slate-400 hover:text-slate-200 hover:border-[#2B3F63]'
                }`}
              >
                <div className="text-[11px] font-mono text-cyan-300/90 tabular-nums">
                  0{step.step}
                </div>
                <div className="text-xs font-medium mt-1 line-clamp-2 leading-snug">
                  {step.title}
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-5 border-t border-[#1E2C47] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono text-cyan-300">Stage 0{currentStep.step} of 06</span>
              <span aria-hidden="true">·</span>
              <span>Actor: {currentStep.actor}</span>
              <span aria-hidden="true">·</span>
              <span>Channel: {currentStep.channel}</span>
            </div>
            <h3 className="text-xl font-semibold text-slate-100">{currentStep.title}</h3>
            <p className="text-sm text-slate-300 leading-relaxed max-w-[65ch]">{currentStep.summary}</p>
            <div className="pt-2 text-xs text-violet-200/90 font-mono">
              Quantum mechanics detail: {currentStep.quantumDetail}
            </div>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end items-center gap-2 pt-2 lg:pt-0">
            <button
              type="button"
              onClick={() => setActiveStep((prev) => Math.max(1, prev - 1))}
              disabled={activeStep === 1}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#070B14] border border-[#1E2C47] text-slate-200 hover:bg-[#121B30] disabled:opacity-40 transition-colors cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setActiveStep((prev) => Math.min(6, prev + 1))}
              disabled={activeStep === 6}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400 disabled:opacity-40 transition-colors cursor-pointer"
            >
              Next Stage <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Deterministic 8-Qubit Illustrative Textbook Table */}
      <div className="surface-panel rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Illustrative 8-Qubit Textbook Walkthrough
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Static deterministic textbook example illustrating basis sifting and error risk. Not executed via Qiskit or JavaScript simulation.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#070B14] border border-[#1E2C47] rounded-lg">
            <button
              type="button"
              onClick={() => setShowEveInTable(false)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !showEveInTable ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              No Eve
            </button>
            <button
              type="button"
              onClick={() => setShowEveInTable(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showEveInTable ? 'bg-violet-500/20 text-violet-200' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              With Eve (Illustrative)
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#1E2C47] text-slate-400">
                <th className="py-2.5 pr-3 font-medium">#</th>
                <th className="py-2.5 pr-3 font-medium">Alice Bit</th>
                <th className="py-2.5 pr-3 font-medium">Alice Basis</th>
                <th className="py-2.5 pr-3 font-medium">State Sent</th>
                {showEveInTable && <th className="py-2.5 pr-3 font-medium">Eve Basis</th>}
                {showEveInTable && <th className="py-2.5 pr-3 font-medium">Eve Outcome</th>}
                <th className="py-2.5 pr-3 font-medium">Bob Basis</th>
                <th className="py-2.5 pr-3 font-medium">Sifting</th>
                <th className="py-2.5 font-medium">Error Risk Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#172238]">
              {ILLUSTRATIVE_WALKTHROUGH_8Q.map((row) => (
                <tr key={row.index} className="text-slate-200">
                  <td className="py-2.5 pr-3 font-mono tabular-nums text-slate-400">{row.index}</td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">{row.aliceBit}</td>
                  <td className="py-2.5 pr-3 font-mono">{row.aliceBasis}</td>
                  <td className={`py-2.5 pr-3 font-mono font-medium ${row.aliceBasis === 'Z' ? 'text-cyan-300' : 'text-violet-300'}`}>
                    {row.aliceState}
                  </td>
                  {showEveInTable && <td className="py-2.5 pr-3 font-mono text-violet-300">{row.eveBasis}</td>}
                  {showEveInTable && <td className="py-2.5 pr-3 font-mono text-slate-300">{row.eveOutcomeText}</td>}
                  <td className="py-2.5 pr-3 font-mono">{row.bobBasis}</td>
                  <td className="py-2.5 pr-3 font-mono">
                    {row.basesMatch ? (
                      <span className="text-emerald-300">Keep</span>
                    ) : (
                      <span className="text-slate-500">Discard</span>
                    )}
                  </td>
                  <td className="py-2.5 text-slate-300">
                    {showEveInTable ? row.disturbanceNoteWithEve : row.disturbanceNoteNoEve}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface QberSectionProps {
  liveRuns: BB84SimulationResponse[];
  onOpenBackendDrawer: () => void;
}

export function QberSection({ liveRuns, onOpenBackendDrawer }: QberSectionProps) {
  const latestRun = liveRuns[0] ?? null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <div className="text-xs text-slate-400">Section 08 · Security Analytics</div>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-100">
            QBER Analysis Dashboard
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed max-w-[68ch]">
            Quantum Bit Error Rate (QBER) is the ratio of mismatched bits to total bits compared in the sifted key. It serves as the primary physical indicator for detecting eavesdropping or excessive channel noise.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenBackendDrawer}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#121B30] border border-[#2B3F63] text-slate-100 hover:bg-[#192642] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Server className="w-3.5 h-3.5 text-cyan-300" />
          Connect Qiskit Backend
        </button>
      </div>

      {/* 4 Summary Metrics Strip (Strictly Theoretical vs Live Label) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-panel rounded-xl p-5">
          <div className="text-xs text-slate-400">Ideal Baseline (No Eve)</div>
          <div className="text-2xl font-mono font-semibold tabular-nums text-emerald-300 mt-1.5">
            0.00%
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Theoretical · Noiseless</div>
        </div>
        <div className="surface-panel rounded-xl p-5">
          <div className="text-xs text-slate-400">Shor-Preskill Limit</div>
          <div className="text-2xl font-mono font-semibold tabular-nums text-amber-300 mt-1.5">
            11.00%
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Asymptotic abort bound</div>
        </div>
        <div className="surface-panel rounded-xl p-5">
          <div className="text-xs text-slate-400">Full Intercept-Resend</div>
          <div className="text-2xl font-mono font-semibold tabular-nums text-violet-300 mt-1.5">
            25.00%
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Theoretical · p_eve = 1.0</div>
        </div>
        <div className="surface-panel rounded-xl p-5">
          <div className="text-xs text-slate-400">Latest Live Qiskit Run</div>
          <div className="text-2xl font-mono font-semibold tabular-nums text-slate-100 mt-1.5">
            {latestRun ? `${latestRun.qber_percent.toFixed(2)}%` : 'Awaiting API'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {latestRun ? `${latestRun.run_id} · ${latestRun.security_verdict}` : 'No Python run executed yet'}
          </div>
        </div>
      </div>

      <QberCharts liveRuns={liveRuns} />

      <div className="surface-panel rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm font-semibold text-slate-100">Core QBER Equation</div>
          <div className="text-xs text-slate-400">
            Used by Alice and Bob after comparing a random subset of their sifted key bits over the public channel.
          </div>
        </div>
        <div className="font-mono text-sm text-cyan-200 bg-[#070B14] border border-[#1E2C47] rounded-lg px-4 py-3 tabular-nums">
          QBER = (Error Bits ÷ Compared Sifted Bits) × 100%
        </div>
      </div>
    </div>
  );
}

interface ResultsSectionProps {
  liveRuns: BB84SimulationResponse[];
  onOpenBackendDrawer: () => void;
}

export function ResultsSection({ liveRuns, onOpenBackendDrawer }: ResultsSectionProps) {
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const selectedRun = liveRuns.find((r) => r.run_id === selectedRunId) ?? liveRuns[0] ?? null;

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="text-xs text-slate-400">Section 09 · Empirical & Reference Tables</div>
        <h2 className="text-3xl font-semibold tracking-tight text-slate-100">
          Experiment Results
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed max-w-[68ch]">
          Experimental outputs are strictly separated from theoretical reference expectations. Genuine Qiskit runs populate the top ledger only after connecting and executing against a Python backend.
        </p>
      </div>

      {/* Live Qiskit Results Panel */}
      <div className="surface-panel rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Live Python Qiskit Simulation Runs
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Provenance: <span className="font-mono text-cyan-300">qiskit_aer.AerSimulator</span> via FastAPI backend.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {liveRuns.length} recorded run{liveRuns.length === 1 ? '' : 's'}
          </span>
        </div>

        {liveRuns.length === 0 ? (
          <div className="rounded-lg bg-[#070B14] border border-dashed border-[#2B3F63] p-8 text-center space-y-3">
            <Server className="w-6 h-6 text-slate-400 mx-auto" />
            <div className="text-sm font-medium text-slate-200">
              No Qiskit Backend Runs Recorded Yet
            </div>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              This frontend intentionally omits fabricated experimental data and JavaScript qubit simulation. Start the included Python FastAPI + Qiskit server to record genuine simulation runs here.
            </p>
            <button
              type="button"
              onClick={onOpenBackendDrawer}
              className="mt-1 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
            >
              Configure Python Qiskit Backend
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#1E2C47] text-slate-400">
                    <th className="py-2.5 pr-3 font-medium">Run ID</th>
                    <th className="py-2.5 pr-3 font-medium">Qubits</th>
                    <th className="py-2.5 pr-3 font-medium">Eve Rate</th>
                    <th className="py-2.5 pr-3 font-medium">Sifted Bits</th>
                    <th className="py-2.5 pr-3 font-medium">Errors</th>
                    <th className="py-2.5 pr-3 font-medium">Measured QBER</th>
                    <th className="py-2.5 pr-3 font-medium">Verdict</th>
                    <th className="py-2.5 font-medium">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#172238] font-mono tabular-nums">
                  {liveRuns.map((run) => (
                    <tr key={run.run_id} className="text-slate-200">
                      <td className="py-2.5 pr-3 text-cyan-300">{run.run_id}</td>
                      <td className="py-2.5 pr-3">{run.num_qubits}</td>
                      <td className="py-2.5 pr-3">
                        {run.eve_enabled ? `${Math.round(run.eve_intercept_rate * 100)}%` : 'Off'}
                      </td>
                      <td className="py-2.5 pr-3">{run.sifted_key_length}</td>
                      <td className="py-2.5 pr-3">{run.error_count}</td>
                      <td className="py-2.5 pr-3 font-semibold">{run.qber_percent.toFixed(2)}%</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={
                            run.security_verdict === 'COMPROMISED' ? 'text-rose-300' : 'text-emerald-300'
                          }
                        >
                          {run.security_verdict === 'COMPROMISED' ? '✖ COMPROMISED' : '● SECURE'}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedRunId(run.run_id)}
                          className="text-cyan-300 hover:underline font-sans cursor-pointer"
                        >
                          View Qubits
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedRun && (
              <div className="pt-4 border-t border-[#1E2C47] space-y-3">
                <div className="text-xs font-mono text-slate-300">
                  Selected Run: <span className="text-cyan-300">{selectedRun.run_id}</span> · Alice sifted key: <span className="text-slate-100">{selectedRun.alice_sifted_key || '—'}</span> · Bob sifted key: <span className="text-slate-100">{selectedRun.bob_sifted_key || '—'}</span>
                </div>
                {selectedRun.openqasm_sample && (
                  <pre className="p-3 rounded-lg bg-[#070B14] border border-[#1E2C47] text-[11px] font-mono text-slate-300 overflow-x-auto">
                    {selectedRun.openqasm_sample}
                  </pre>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Clearly Labeled Theoretical Baseline Reference */}
      <div className="surface-panel rounded-xl p-6 space-y-4 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Theoretical Baseline Expectations (Reference Only)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Closed-form mathematical expectations — NOT experimental trial results. Use these benchmarks to validate your Python Qiskit runs once connected.
            </p>
          </div>
          <span className="text-xs font-mono text-amber-300">Illustrative Theoretical Reference</span>
        </div>

        <table className="w-full text-left text-xs border-collapse min-w-[660px]">
          <thead>
            <tr className="border-b border-[#1E2C47] text-slate-400">
              <th className="py-2.5 pr-4 font-medium">Scenario</th>
              <th className="py-2.5 pr-4 font-medium">Eve Rate</th>
              <th className="py-2.5 pr-4 font-medium">Expected Sift</th>
              <th className="py-2.5 pr-4 font-medium">Expected QBER</th>
              <th className="py-2.5 pr-4 font-medium">Verdict</th>
              <th className="py-2.5 font-medium">Formula Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#172238] tabular-nums">
            {THEORETICAL_BASELINE_TABLE.map((row) => (
              <tr key={row.scenario} className="text-slate-200">
                <td className="py-2.5 pr-4 font-medium">{row.scenario}</td>
                <td className="py-2.5 pr-4 font-mono">{row.interceptRatePct}%</td>
                <td className="py-2.5 pr-4 font-mono">{row.expectedSiftPct.toFixed(1)}%</td>
                <td className="py-2.5 pr-4 font-mono text-cyan-300 font-semibold">
                  {row.expectedQberPct.toFixed(2)}%
                </td>
                <td className="py-2.5 pr-4 font-mono">
                  {row.expectedVerdict === 'SECURE' && <span className="text-emerald-300">● SECURE</span>}
                  {row.expectedVerdict === 'BORDERLINE' && <span className="text-amber-300">▲ BORDERLINE</span>}
                  {row.expectedVerdict === 'COMPROMISED' && <span className="text-rose-300">✖ COMPROMISED</span>}
                </td>
                <td className="py-2.5 text-slate-400">{row.formulaNote}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ProjectDocsSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(PYTHON_QISKIT_BACKEND_CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadPython = () => {
    const blob = new Blob([PYTHON_QISKIT_BACKEND_CODE], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'bb84_qiskit_backend.py';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="text-xs text-slate-400">Section 10 · Architecture & Internship Submission</div>
        <h2 className="text-3xl font-semibold tracking-tight text-slate-100">
          Project Documentation
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed max-w-[68ch]">
          Complete system architecture, Python + Qiskit backend integration instructions, academic scope notes, and foundational references for the QUANTUMSHIELD 1M1B Quantum Computing internship project.
        </p>
      </div>

      {/* Author & Project Metadata */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-panel rounded-xl p-5">
          <div className="text-xs text-slate-400">Project Author</div>
          <div className="text-sm font-semibold text-slate-100 mt-1">Sai Santhana Lakshmi S.</div>
        </div>
        <div className="surface-panel rounded-xl p-5">
          <div className="text-xs text-slate-400">Internship Program</div>
          <div className="text-sm font-semibold text-slate-100 mt-1">1M1B Quantum Computing</div>
        </div>
        <div className="surface-panel rounded-xl p-5">
          <div className="text-xs text-slate-400">Frontend Layer</div>
          <div className="text-sm font-semibold text-slate-100 mt-1">React · TypeScript · Tailwind</div>
        </div>
        <div className="surface-panel rounded-xl p-5">
          <div className="text-xs text-slate-400">Quantum Simulation Engine</div>
          <div className="text-sm font-semibold text-cyan-300 mt-1">Python · Qiskit · AerSimulator</div>
        </div>
      </div>

      {/* Decoupled Architecture SVG */}
      <div className="surface-panel rounded-xl p-6 space-y-4 overflow-x-auto">
        <h3 className="text-base font-semibold text-slate-100">
          Decoupled Frontend-to-Qiskit Architecture
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center text-xs">
          <div className="rounded-lg bg-[#070B14] border border-[#1E2C47] p-4 space-y-1.5">
            <div className="font-mono text-cyan-300">1. React Frontend</div>
            <div className="text-sm font-medium text-slate-100">QUANTUMSHIELD UI</div>
            <p className="text-slate-400 leading-relaxed">
              Presents concepts, diagrams, circuits, and QBER analytics. Sends JSON simulation requests without running fake JS qubits.
            </p>
          </div>
          <div className="rounded-lg bg-[#070B14] border border-[#2B3F63] p-4 space-y-1.5">
            <div className="font-mono text-violet-300">2. REST API Boundary</div>
            <div className="text-sm font-medium text-slate-100">FastAPI Service Contract</div>
            <p className="text-slate-400 leading-relaxed">
              Exposes <span className="font-mono">GET /api/health</span> and <span className="font-mono">POST /api/bb84/simulate</span> over HTTP with typed request/response validation.
            </p>
          </div>
          <div className="rounded-lg bg-[#070B14] border border-[#1E2C47] p-4 space-y-1.5">
            <div className="font-mono text-emerald-300">3. Quantum Backend</div>
            <div className="text-sm font-medium text-slate-100">Python + Qiskit Aer</div>
            <p className="text-slate-400 leading-relaxed">
              Constructs genuine <span className="font-mono">QuantumCircuit</span> objects for Alice, Eve, and Bob, executes shots on <span className="font-mono">AerSimulator</span>, and returns real counts.
            </p>
          </div>
        </div>
      </div>

      {/* Downloadable Qiskit Code */}
      <div className="surface-panel rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Starter Python Qiskit Backend (`bb84_qiskit_backend.py`)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Save and run locally to connect genuine Qiskit BB84 circuit simulations to this web interface.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#070B14] border border-[#1E2C47] text-slate-200 hover:bg-[#121B30] transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Code'}
            </button>
            <button
              type="button"
              onClick={handleDownloadPython}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download .py
            </button>
          </div>
        </div>

        <pre className="max-h-[420px] overflow-auto rounded-lg bg-[#070B14] border border-[#1E2C47] p-4 text-[11px] font-mono text-slate-300 leading-relaxed">
          {PYTHON_QISKIT_BACKEND_CODE}
        </pre>
      </div>

      {/* References & Scope */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-panel rounded-xl p-6 space-y-3">
          <h3 className="text-base font-semibold text-slate-100">Learning Objectives & Limitations</h3>
          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc list-inside">
            <li>Demonstrate quantum superposition, conjugate measurement bases, and the No-Cloning Theorem in a real cryptographic protocol.</li>
            <li>Compare ideal noiseless transmission (0% expected QBER) against intercept-resend eavesdropping (25% expected QBER).</li>
            <li>Keep frontend educational explanations decoupled from real Python Qiskit simulation execution.</li>
            <li>Beginner scope focuses on single-qubit intercept-resend attacks; advanced topics such as photon-number-splitting (PNS), privacy amplification, and finite-key error correction are identified for future study.</li>
          </ul>
        </div>

        <div className="surface-panel rounded-xl p-6 space-y-3">
          <h3 className="text-base font-semibold text-slate-100">Key Academic References</h3>
          <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
            <li>
              <span className="text-slate-100 font-medium">Bennett, C. H., & Brassard, G. (1984).</span> Quantum cryptography: Public key distribution and coin tossing. <span className="text-slate-400">Proceedings of IEEE International Conference on Computers, Systems and Signal Processing.</span>
            </li>
            <li>
              <span className="text-slate-100 font-medium">Shor, P. W., & Preskill, J. (2000).</span> Simple proof of security of the BB84 quantum key distribution protocol. <span className="text-slate-400">Physical Review Letters, 85(2), 441.</span>
            </li>
            <li>
              <span className="text-slate-100 font-medium">Nielsen, M. A., & Chuang, I. L. (2010).</span> Quantum Computation and Quantum Information. <span className="text-slate-400">Cambridge University Press.</span>
            </li>
            <li>
              <span className="text-slate-100 font-medium">IBM Quantum / Qiskit Documentation.</span> QuantumCircuit, AerSimulator, and NoiseModel API references.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
