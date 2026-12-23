import { useEffect, useState } from 'react';
import { X, Server, Download, CheckCircle2, AlertCircle, Play, Loader2 } from 'lucide-react';
import {
  DEFAULT_QISKIT_BACKEND_URL,
  checkQiskitBackendHealth,
  resetBackendUrl,
  runQiskitSimulation,
  saveBackendUrl,
  type BackendConnectionStatus,
  type BackendHealthResponse,
  type BB84SimulationResponse,
} from '../services/qiskitApi';
import { PYTHON_QISKIT_BACKEND_CODE } from '../data/bb84ReferenceData';

interface BackendDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  endpointUrl: string;
  onEndpointChange: (url: string) => void;
  backendHealth: BackendHealthResponse | null;
  backendStatus: BackendConnectionStatus;
  onHealthUpdate: (health: BackendHealthResponse | null) => void;
  onStatusUpdate: (status: BackendConnectionStatus) => void;
  onRunComplete: (run: BB84SimulationResponse) => void;
}

export function BackendDrawer({
  isOpen,
  onClose,
  endpointUrl,
  onEndpointChange,
  backendHealth,
  backendStatus,
  onHealthUpdate,
  onStatusUpdate,
  onRunComplete,
}: BackendDrawerProps) {
  const [urlInput, setUrlInput] = useState(endpointUrl);
  const [checking, setChecking] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [slowWakeup, setSlowWakeup] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const [numQubits, setNumQubits] = useState(32);
  const [eveEnabled, setEveEnabled] = useState(true);
  const [eveRate, setEveRate] = useState(1.0);
  const [noiseRate, setNoiseRate] = useState(0.0);

  useEffect(() => {
    setUrlInput(endpointUrl);
  }, [endpointUrl, isOpen]);

  useEffect(() => {
    const isWaiting = checking || simulating || backendStatus === 'checking';
    if (!isWaiting) {
      setSlowWakeup(false);
      return;
    }
    const timer = window.setTimeout(() => setSlowWakeup(true), 3500);
    return () => window.clearTimeout(timer);
  }, [checking, simulating, backendStatus]);

  if (!isOpen) return null;

  const handleTestConnection = async (targetUrl?: string) => {
    const saved = saveBackendUrl(targetUrl ?? urlInput);
    setUrlInput(saved);
    onEndpointChange(saved);
    setChecking(true);
    onStatusUpdate('checking');
    setFeedback(null);
    const result = await checkQiskitBackendHealth(saved);
    setChecking(false);

    if (result.ok && result.data) {
      onHealthUpdate(result.data);
      onStatusUpdate('connected');
      setFeedback({
        type: 'ok',
        text: `Connected to ${result.data.service} (Qiskit ${result.data.qiskit_version}).`,
      });
    } else {
      onHealthUpdate(null);
      onStatusUpdate('offline');
      setFeedback({
        type: 'error',
        text: result.error ?? 'Backend unavailable.',
      });
    }
  };

  const handleResetDefault = () => {
    const defaultUrl = resetBackendUrl();
    setUrlInput(defaultUrl);
    onEndpointChange(defaultUrl);
    void handleTestConnection(defaultUrl);
  };

  const handleRunBackendSimulation = async () => {
    const saved = saveBackendUrl(urlInput);
    setUrlInput(saved);
    onEndpointChange(saved);
    setSimulating(true);
    setFeedback(null);

    const result = await runQiskitSimulation(saved, {
      num_qubits: numQubits,
      eve_enabled: eveEnabled,
      eve_intercept_rate: eveEnabled ? eveRate : 0,
      channel_noise_rate: noiseRate,
      backend_name: 'aer_simulator',
    });

    setSimulating(false);

    if (result.ok && result.data) {
      onHealthUpdate((backendHealth ?? {
        status: 'ok',
        service: 'QUANTUMSHIELD Qiskit Backend',
        qiskit_version: result.data.qiskit_version,
        simulator: result.data.backend_name,
        ready: true,
      }));
      onStatusUpdate('connected');
      onRunComplete(result.data);
      setFeedback({
        type: 'ok',
        text: `Completed Qiskit run ${result.data.run_id} (${result.data.qber_percent.toFixed(2)}% QBER). Added to Experiment Results.`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: result.error ?? 'Unable to execute simulation.',
      });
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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-[2px]">
      <div
        className="w-full max-w-lg bg-[#0B1120] border-l border-[#1E2C47] h-full flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Python Qiskit Backend Integration"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E2C47]">
          <div className="flex items-center gap-2.5">
            <Server className="w-4 h-4 text-cyan-300" />
            <h2 className="text-base font-semibold text-slate-100">Python Qiskit Backend</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-colors cursor-pointer"
            aria-label="Close backend panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <div className="text-xs text-slate-300 leading-relaxed space-y-2">
            <p>
              QUANTUMSHIELD does not perform JavaScript quantum simulation or invent experimental results. Connect a genuine Python <span className="font-mono text-cyan-300">FastAPI + Qiskit</span> server below to execute real BB84 circuits.
            </p>
            <div className="text-slate-400 font-mono flex items-center gap-2">
              {(checking || backendStatus === 'checking') && (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-300 shrink-0" />
              )}
              <span>
                State:{' '}
                {checking || backendStatus === 'checking'
                  ? 'Connecting to Qiskit backend...'
                  : backendHealth
                    ? `Connected · Qiskit ${backendHealth.qiskit_version}`
                    : 'Disconnected · Viewing textbook reference data'}
              </span>
            </div>
            {slowWakeup && (checking || simulating || backendStatus === 'checking') && (
              <p className="text-[11px] text-amber-300 leading-relaxed">
                The Render free-tier backend may be waking from sleep. First connection can take up to 50 seconds—please keep this tab open.
              </p>
            )}
          </div>

          {/* Endpoint Config */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="qiskit-endpoint" className="block text-xs font-medium text-slate-300">
                Backend Base URL
              </label>
              {urlInput.trim().replace(/\/+$/, '') !== DEFAULT_QISKIT_BACKEND_URL && (
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="text-[11px] text-cyan-300 hover:underline cursor-pointer"
                >
                  Reset to Render default
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <input
                id="qiskit-endpoint"
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder={DEFAULT_QISKIT_BACKEND_URL}
                className="flex-1 px-3 py-2 text-xs font-mono bg-[#070B14] border border-[#1E2C47] rounded-lg text-slate-100 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={() => void handleTestConnection()}
                disabled={checking}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#16233B] border border-[#2B3F63] text-slate-100 hover:bg-[#1D2E4D] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {checking ? 'Connecting...' : 'Test Health'}
              </button>
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-lg p-3.5 text-xs flex items-start gap-2.5 border ${
                feedback.type === 'ok'
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
              }`}
            >
              {feedback.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{feedback.text}</span>
            </div>
          )}

          {/* Live Run Form */}
          <div className="surface-panel rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Execute BB84 Run via API</h3>
              <p className="text-xs text-slate-400 mt-1">
                Sends <span className="font-mono">POST /api/bb84/simulate</span> directly to your Python Qiskit server.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <label htmlFor="num-qubits" className="text-slate-300">Number of Qubits</label>
                  <span className="font-mono tabular-nums text-cyan-300">{numQubits} qubits</span>
                </div>
                <input
                  id="num-qubits"
                  type="range"
                  min={8}
                  max={128}
                  step={8}
                  value={numQubits}
                  onChange={(e) => setNumQubits(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div className="flex items-center justify-between py-1">
                <label htmlFor="eve-toggle" className="text-slate-300">Enable Eve Intercept-Resend</label>
                <input
                  id="eve-toggle"
                  type="checkbox"
                  checked={eveEnabled}
                  onChange={(e) => setEveEnabled(e.target.checked)}
                  className="w-4 h-4 accent-violet-400"
                />
              </div>

              {eveEnabled && (
                <div>
                  <div className="flex justify-between mb-1">
                    <label htmlFor="eve-rate" className="text-slate-300">Eve Interception Rate</label>
                    <span className="font-mono tabular-nums text-violet-300">{Math.round(eveRate * 100)}%</span>
                  </div>
                  <input
                    id="eve-rate"
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.1}
                    value={eveRate}
                    onChange={(e) => setEveRate(Number(e.target.value))}
                    className="w-full accent-violet-400"
                  />
                </div>
              )}

              <div>
                <div className="flex justify-between mb-1">
                  <label htmlFor="noise-rate" className="text-slate-300">Channel Depolarizing Noise</label>
                  <span className="font-mono tabular-nums text-slate-200">{(noiseRate * 100).toFixed(1)}%</span>
                </div>
                <input
                  id="noise-rate"
                  type="range"
                  min={0}
                  max={0.15}
                  step={0.01}
                  value={noiseRate}
                  onChange={(e) => setNoiseRate(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleRunBackendSimulation}
              disabled={simulating}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              {simulating ? 'Executing on Qiskit Backend...' : 'Send Simulation Request'}
            </button>
          </div>

          {/* Starter Python Script Download */}
          <div className="surface-panel rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-100">Ready-to-Run Qiskit Server</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Download the starter FastAPI + Qiskit backend file, install dependencies, and run locally on port 8000.
            </p>
            <pre className="p-3 rounded-lg bg-[#070B14] border border-[#1E2C47] text-[11px] font-mono text-slate-300 overflow-x-auto">
              pip install fastapi uvicorn qiskit qiskit-aer pydantic{'\n'}
              uvicorn bb84_qiskit_backend:app --reload --port 8000
            </pre>
            <button
              type="button"
              onClick={handleDownloadPython}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#16233B] border border-[#2B3F63] text-slate-100 hover:bg-[#1D2E4D] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-cyan-300" />
              Download bb84_qiskit_backend.py
            </button>
          </div>

          {/* API Contract Preview */}
          <div className="space-y-2">
            <h4 className="text-xs font-medium text-slate-300">Expected API Endpoints</h4>
            <div className="rounded-lg bg-[#070B14] border border-[#1E2C47] p-3 text-[11px] font-mono text-slate-400 space-y-1.5">
              <div><span className="text-cyan-300">GET</span> /api/health → status, qiskit_version, simulator</div>
              <div><span className="text-violet-300">POST</span> /api/bb84/simulate → qubits[], qber_percent, security_verdict</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
