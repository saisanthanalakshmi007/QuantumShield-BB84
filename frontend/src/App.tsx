/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Menu, X, Server } from 'lucide-react';
import { ResilientImage } from './components/ResilientImage';
import { AliceSection, BobSection, EveSection } from './components/ActorSections';
import { QuantumCircuitDiagram } from './components/QuantumCircuitDiagram';
import {
  WorkflowSection,
  QberSection,
  ResultsSection,
  ProjectDocsSection,
} from './components/DocumentationSections';
import { BackendDrawer } from './components/BackendDrawer';
import { FUNDAMENTALS_CARDS } from './data/bb84ReferenceData';
import {
  checkQiskitBackendHealth,
  getSavedBackendUrl,
  type BackendConnectionStatus,
  type BackendHealthResponse,
  type Basis,
  type BB84SimulationResponse,
  type BitValue,
} from './services/qiskitApi';

const HERO_IMG = '/src/assets/images/hero_bb84_optics_1797941538972.jpg';

type SectionId =
  | 'overview'
  | 'fundamentals'
  | 'alice'
  | 'bob'
  | 'eve'
  | 'workflow'
  | 'circuit'
  | 'qber'
  | 'results'
  | 'docs';

interface SectionMeta {
  id: SectionId;
  num: string;
  label: string;
  shortLabel: string;
}

const SECTIONS: SectionMeta[] = [
  { id: 'overview', num: '01', label: 'Project Overview', shortLabel: 'Overview' },
  { id: 'fundamentals', num: '02', label: 'Quantum Fundamentals', shortLabel: 'Fundamentals' },
  { id: 'alice', num: '03', label: 'Alice – State Preparation', shortLabel: 'Alice' },
  { id: 'bob', num: '04', label: 'Bob – Quantum Receiver', shortLabel: 'Bob' },
  { id: 'eve', num: '05', label: 'Eve – Eavesdropping Attack', shortLabel: 'Eve' },
  { id: 'workflow', num: '06', label: 'BB84 Protocol Workflow', shortLabel: 'Workflow' },
  { id: 'circuit', num: '07', label: 'Quantum Circuit Visualization', shortLabel: 'Circuit' },
  { id: 'qber', num: '08', label: 'QBER Analysis Dashboard', shortLabel: 'QBER' },
  { id: 'results', num: '09', label: 'Experiment Results', shortLabel: 'Results' },
  { id: 'docs', num: '10', label: 'Project Documentation', shortLabel: 'Documentation' },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Interactive Circuit Blueprint state (analytical preview only — no fake JS RNG)
  const [aliceBit, setAliceBit] = useState<BitValue>(1);
  const [aliceBasis, setAliceBasis] = useState<Basis>('X');
  const [eveMode, setEveMode] = useState<'off' | Basis>('Z');
  const [bobBasis, setBobBasis] = useState<Basis>('X');

  // External Python Qiskit backend integration state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [endpointUrl, setEndpointUrl] = useState<string>(() => getSavedBackendUrl());
  const [backendHealth, setBackendHealth] = useState<BackendHealthResponse | null>(null);
  const [backendStatus, setBackendStatus] = useState<BackendConnectionStatus>('checking');
  const [liveRuns, setLiveRuns] = useState<BB84SimulationResponse[]>([]);

  useEffect(() => {
    let cancelled = false;
    setBackendStatus('checking');

    void checkQiskitBackendHealth(getSavedBackendUrl()).then((result) => {
      if (cancelled) return;
      if (result.ok && result.data) {
        setBackendHealth(result.data);
        setBackendStatus('connected');
      } else {
        setBackendHealth(null);
        setBackendStatus('offline');
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const currentIdx = SECTIONS.findIndex((s) => s.id === activeSection);
  const prevSection = currentIdx > 0 ? SECTIONS[currentIdx - 1] : null;
  const nextSection = currentIdx < SECTIONS.length - 1 ? SECTIONS[currentIdx + 1] : null;

  const navigateTo = (id: SectionId) => {
    setActiveSection(id);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRunComplete = (run: BB84SimulationResponse) => {
    setLiveRuns((prev) => [run, ...prev]);
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-[#F1F5F9] flex flex-col">
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 h-16 bg-[#070B14]/95 backdrop-blur-sm border-b border-[#1E2C47] px-5 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => navigateTo('overview')}
          className="font-display text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          QUANTUMSHIELD
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          {[
            { id: 'overview' as SectionId, label: 'Overview' },
            { id: 'workflow' as SectionId, label: 'Protocol' },
            { id: 'circuit' as SectionId, label: 'Circuits' },
            { id: 'qber' as SectionId, label: 'QBER' },
            { id: 'docs' as SectionId, label: 'Docs' },
          ].map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => navigateTo(link.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-cyan-300 border-cyan-400'
                    : 'text-slate-400 border-transparent hover:text-slate-100 hover:border-slate-600'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-[#121B30] transition-colors cursor-pointer"
            aria-label="Toggle section menu"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Backend API
          </button>
        </div>
      </header>

      {/* Main Layout: Left 10-Section Chapter Rail + Active Viewport */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col lg:flex-row">
        {/* Desktop Chapter Sidebar */}
        <aside className="hidden lg:block w-68 shrink-0 border-r border-[#1E2C47] bg-[#090E1B] px-4 py-6">
          <div className="text-xs font-medium text-slate-500 px-3 mb-3">
            Internship Chapters
          </div>
          <nav className="space-y-1" aria-label="Project sections">
            {SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => navigateTo(sec.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/12 text-cyan-200 border border-cyan-500/30 font-medium'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#0D1424] border border-transparent'
                  }`}
                >
                  <span className="font-mono tabular-nums text-[11px] text-slate-500">
                    {sec.num}
                  </span>
                  <span className="truncate">{sec.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-8 mx-2 pt-5 border-t border-[#1E2C47] space-y-2 text-[11px] text-slate-400">
            <div className="font-medium text-slate-300">Sai Santhana Lakshmi S.</div>
            <div>1M1B Quantum Computing Internship</div>
            <div className="pt-2 font-mono text-slate-500">
              {backendStatus === 'checking'
                ? 'Connecting Qiskit Backend...'
                : backendHealth
                  ? `Qiskit ${backendHealth.qiskit_version} Connected`
                  : 'Qiskit Backend Offline'}
            </div>
          </div>
        </aside>

        {/* Mobile Chapter Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden border-b border-[#1E2C47] bg-[#090E1B] px-4 py-4">
            <nav className="grid grid-cols-1 sm:grid-cols-2 gap-1.5" aria-label="Mobile section selector">
              {SECTIONS.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => navigateTo(sec.id)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/30'
                        : 'text-slate-400 hover:text-slate-200 bg-[#0D1424] border border-[#1E2C47]'
                    }`}
                  >
                    <span className="font-mono tabular-nums text-[11px] text-slate-500">{sec.num}</span>
                    <span className="truncate">{sec.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {/* Active Content Stage */}
        <main className="flex-1 min-w-0 px-5 sm:px-8 lg:px-10 py-8 lg:py-10 space-y-10">
          {activeSection === 'overview' && (
            <div className="space-y-8">
              {/* Hero Split */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
                <div className="xl:col-span-6 surface-panel optical-grid-bg rounded-xl p-7 sm:p-9 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span>1M1B Quantum Computing Internship</span>
                      <span aria-hidden="true">·</span>
                      <span>Sai Santhana Lakshmi S.</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.12] text-slate-100">
                      BB84 Quantum Key Distribution Simulator
                    </h1>
                    <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-[58ch]">
                      An educational cybersecurity interface explaining how quantum mechanics protects cryptographic key exchange against eavesdropping—engineered to connect directly to a genuine Python and Qiskit backend.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => navigateTo('workflow')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Explore Protocol <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#121B30] border border-[#2B3F63] text-slate-100 hover:bg-[#192642] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Server className="w-4 h-4 text-violet-300" />
                      Connect Qiskit API
                    </button>
                  </div>
                </div>

                <div className="xl:col-span-6 surface-panel rounded-xl overflow-hidden relative min-h-[300px]">
                  <ResilientImage
                    src={HERO_IMG}
                    alt="Quantum optics bench illustrating single-photon polarization beams passing through polarizing prisms"
                    fallbackLabel="BB84 Quantum Optics Bench"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070B14]/95 via-[#070B14]/50 to-transparent p-6">
                    <div className="text-xs font-mono text-cyan-300">Bennett & Brassard (1984)</div>
                    <div className="text-sm text-slate-100 font-medium mt-1">
                      Four non-orthogonal photon polarization states across rectilinear and diagonal bases
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-Column Project Facts Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="surface-panel rounded-xl p-5">
                  <div className="text-xs text-slate-400">Quantum Simulation Engine</div>
                  <div className="text-lg font-semibold text-cyan-300 mt-1.5">Python + Qiskit</div>
                  <div className="text-xs text-slate-500 mt-1">Zero JavaScript qubit faking</div>
                </div>
                <div className="surface-panel rounded-xl p-5">
                  <div className="text-xs text-slate-400">Protocol Coverage</div>
                  <div className="text-lg font-semibold text-slate-100 mt-1.5">Alice, Bob & Eve</div>
                  <div className="text-xs text-slate-500 mt-1">Intercept-resend attack model</div>
                </div>
                <div className="surface-panel rounded-xl p-5">
                  <div className="text-xs text-slate-400">Security Bound</div>
                  <div className="text-lg font-mono font-semibold tabular-nums text-amber-300 mt-1.5">11.0% QBER</div>
                  <div className="text-xs text-slate-500 mt-1">Shor-Preskill theoretical limit</div>
                </div>
                <div className="surface-panel rounded-xl p-5">
                  <div className="text-xs text-slate-400">Current Data Mode</div>
                  <div className="text-lg font-semibold text-violet-300 mt-1.5">
                    {liveRuns.length > 0 ? `${liveRuns.length} Live Run${liveRuns.length > 1 ? 's' : ''}` : 'Textbook Reference'}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {backendStatus === 'checking'
                      ? 'Connecting to Qiskit backend...'
                      : backendHealth
                        ? 'Connected to FastAPI backend'
                        : 'Connect Python server for live runs'}
                  </div>
                </div>
              </div>

              {/* Quick Section Index */}
              <div className="surface-panel rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-slate-100">Presentation Roadmap</h2>
                  <span className="text-xs text-slate-400">Select any module to jump directly</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {SECTIONS.filter((s) => s.id !== 'overview').map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => navigateTo(sec.id)}
                      className="text-left p-3.5 rounded-lg bg-[#070B14] border border-[#1E2C47] hover:border-cyan-400/50 transition-colors cursor-pointer"
                    >
                      <div className="font-mono text-[11px] text-cyan-300 tabular-nums">{sec.num}</div>
                      <div className="text-xs font-medium text-slate-200 mt-1">{sec.shortLabel}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'fundamentals' && (
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="text-xs text-slate-400">Section 02 · Theoretical Foundation</div>
                <h2 className="text-3xl font-semibold tracking-tight text-slate-100">
                  Quantum Computing Fundamentals
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed max-w-[68ch]">
                  Classical encryption like RSA depends on computational hardness assumptions that future quantum algorithms (such as Shor’s algorithm) threaten. Quantum Key Distribution instead relies on four foundational laws of quantum physics.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                {FUNDAMENTALS_CARDS.map((card) => (
                  <div key={card.id} className="surface-panel rounded-xl p-6 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="font-mono text-xs text-cyan-300">{card.symbol}</div>
                      <h3 className="text-lg font-semibold text-slate-100">{card.title}</h3>
                      <p className="text-sm text-slate-300 leading-relaxed">{card.summary}</p>
                    </div>
                    <div className="pt-4 border-t border-[#1E2C47] text-xs text-slate-400 leading-relaxed">
                      <span className="text-violet-300 font-medium">Role in BB84:</span> {card.bb84Role}
                    </div>
                  </div>
                ))}
              </div>

              <div className="surface-panel rounded-xl p-6 overflow-x-auto">
                <h3 className="text-base font-semibold text-slate-100 mb-3">
                  Classical Cryptography vs. Quantum Key Distribution
                </h3>
                <table className="w-full text-left text-xs border-collapse min-w-[540px]">
                  <thead>
                    <tr className="border-b border-[#1E2C47] text-slate-400">
                      <th className="py-2.5 pr-4 font-medium">Property</th>
                      <th className="py-2.5 pr-4 font-medium">Classical Public-Key (RSA / ECC)</th>
                      <th className="py-2.5 font-medium">BB84 Quantum Key Distribution</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#172238] text-slate-300">
                    <tr>
                      <td className="py-2.5 pr-4 text-slate-100 font-medium">Basis of Security</td>
                      <td className="py-2.5 pr-4">Mathematical factoring / discrete log difficulty</td>
                      <td className="py-2.5 text-cyan-200">Laws of physics (No-Cloning & collapse)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-slate-100 font-medium">Eavesdropper Detection</td>
                      <td className="py-2.5 pr-4">Passive copying leaves no physical trace</td>
                      <td className="py-2.5 text-cyan-200">Measurable QBER disturbance reveals Eve</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-slate-100 font-medium">Quantum Computer Risk</td>
                      <td className="py-2.5 pr-4">Vulnerable to Shor’s algorithm</td>
                      <td className="py-2.5 text-cyan-200">Information-theoretically secure key exchange</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSection === 'alice' && <AliceSection />}
          {activeSection === 'bob' && <BobSection />}
          {activeSection === 'eve' && <EveSection />}
          {activeSection === 'workflow' && <WorkflowSection />}

          {activeSection === 'circuit' && (
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="text-xs text-slate-400">Section 07 · Gate-Level Representation</div>
                <h2 className="text-3xl font-semibold tracking-tight text-slate-100">
                  Quantum Circuit Visualization
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed max-w-[68ch]">
                  Configure Alice’s bit and basis, optional Eve intercept-resend gate sequence, and Bob’s measurement basis. The SVG circuit diagram, analytical Born-rule probabilities, and Qiskit Python code update instantly.
                </p>
              </div>
              <QuantumCircuitDiagram
                aliceBit={aliceBit}
                aliceBasis={aliceBasis}
                eveMode={eveMode}
                bobBasis={bobBasis}
                onChangeAliceBit={setAliceBit}
                onChangeAliceBasis={setAliceBasis}
                onChangeEveMode={setEveMode}
                onChangeBobBasis={setBobBasis}
              />
            </div>
          )}

          {activeSection === 'qber' && (
            <QberSection liveRuns={liveRuns} onOpenBackendDrawer={() => setDrawerOpen(true)} />
          )}

          {activeSection === 'results' && (
            <ResultsSection liveRuns={liveRuns} onOpenBackendDrawer={() => setDrawerOpen(true)} />
          )}

          {activeSection === 'docs' && <ProjectDocsSection />}

          {/* Previous / Next Presentation Step Footer */}
          <div className="pt-8 border-t border-[#1E2C47] flex flex-wrap items-center justify-between gap-4">
            {prevSection ? (
              <button
                type="button"
                onClick={() => navigateTo(prevSection.id)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#0D1424] border border-[#1E2C47] text-slate-200 hover:border-[#2B3F63] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {prevSection.num}. {prevSection.label}
              </button>
            ) : (
              <span />
            )}

            {nextSection ? (
              <button
                type="button"
                onClick={() => navigateTo(nextSection.id)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#121B30] border border-cyan-500/40 text-cyan-200 hover:bg-cyan-500/15 transition-colors cursor-pointer"
              >
                {nextSection.num}. {nextSection.label}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo('overview')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#121B30] border border-[#2B3F63] text-slate-200 hover:bg-[#192642] transition-colors cursor-pointer"
              >
                Back to Overview
              </button>
            )}
          </div>
        </main>
      </div>

      {/* Quiet Academic Footer */}
      <footer className="border-t border-[#1E2C47] bg-[#070B14] px-6 py-5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            QUANTUMSHIELD · BB84 Quantum Key Distribution Educational Frontend · Author: Sai Santhana Lakshmi S.
          </div>
          <div>
            1M1B Quantum Computing Internship · Python & Qiskit backend integration ready
          </div>
        </div>
      </footer>

      <BackendDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        endpointUrl={endpointUrl}
        onEndpointChange={setEndpointUrl}
        backendHealth={backendHealth}
        backendStatus={backendStatus}
        onHealthUpdate={setBackendHealth}
        onStatusUpdate={setBackendStatus}
        onRunComplete={handleRunComplete}
      />
    </div>
  );
}
