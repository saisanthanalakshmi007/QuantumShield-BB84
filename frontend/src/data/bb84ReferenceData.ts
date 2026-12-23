import type { Basis, BitValue } from '../services/qiskitApi';

export interface BB84StateSpec {
  id: string;
  basis: Basis;
  basisName: 'Rectilinear (+)' | 'Diagonal (×)';
  bit: BitValue;
  ket: '|0⟩' | '|1⟩' | '|+⟩' | '|−⟩';
  polarizationLabel: string;
  angleDeg: number;
  qiskitGates: string[];
  blochVector: { x: number; y: number; z: number };
  description: string;
}

export const BB84_STATES: BB84StateSpec[] = [
  {
    id: 'z0',
    basis: 'Z',
    basisName: 'Rectilinear (+)',
    bit: 0,
    ket: '|0⟩',
    polarizationLabel: 'Horizontal (0°)',
    angleDeg: 0,
    qiskitGates: ['I (No gate)'],
    blochVector: { x: 0, y: 0, z: 1 },
    description: 'Default initialized qubit state in Qiskit; 100% probability of measuring 0 in the Z-basis.',
  },
  {
    id: 'z1',
    basis: 'Z',
    basisName: 'Rectilinear (+)',
    bit: 1,
    ket: '|1⟩',
    polarizationLabel: 'Vertical (90°)',
    angleDeg: 90,
    qiskitGates: ['X'],
    blochVector: { x: 0, y: 0, z: -1 },
    description: 'Pauli-X flips |0⟩ to |1⟩; 100% probability of measuring 1 in the Z-basis.',
  },
  {
    id: 'x0',
    basis: 'X',
    basisName: 'Diagonal (×)',
    bit: 0,
    ket: '|+⟩',
    polarizationLabel: 'Diagonal (+45°)',
    angleDeg: 45,
    qiskitGates: ['H'],
    blochVector: { x: 1, y: 0, z: 0 },
    description: 'Hadamard creates equal superposition (|0⟩ + |1⟩)/√2; deterministic 0 when measured in X-basis.',
  },
  {
    id: 'x1',
    basis: 'X',
    basisName: 'Diagonal (×)',
    bit: 1,
    ket: '|−⟩',
    polarizationLabel: 'Anti-Diagonal (135°)',
    angleDeg: 135,
    qiskitGates: ['X', 'H'],
    blochVector: { x: -1, y: 0, z: 0 },
    description: 'Pauli-X then Hadamard creates (|0⟩ − |1⟩)/√2; deterministic 1 when measured in X-basis.',
  },
];

export interface IllustrativeWalkthroughQubit {
  index: number;
  aliceBit: BitValue;
  aliceBasis: Basis;
  aliceState: '|0⟩' | '|1⟩' | '|+⟩' | '|−⟩';
  eveBasis: Basis;
  eveOutcomeText: string;
  bobBasis: Basis;
  basesMatch: boolean;
  disturbanceNoteNoEve: string;
  disturbanceNoteWithEve: string;
  theoreticalErrorProbNoEve: number;
  theoreticalErrorProbWithEve: number;
}

/**
 * Deterministic textbook worked example (NOT executed via Qiskit or JS RNG).
 * Used strictly for educational illustration of basis matching and intercept-resend disturbance.
 */
export const ILLUSTRATIVE_WALKTHROUGH_8Q: IllustrativeWalkthroughQubit[] = [
  {
    index: 1,
    aliceBit: 0,
    aliceBasis: 'Z',
    aliceState: '|0⟩',
    eveBasis: 'Z',
    eveOutcomeText: '0 (deterministic)',
    bobBasis: 'Z',
    basesMatch: true,
    disturbanceNoteNoEve: 'Kept: deterministic match (0).',
    disturbanceNoteWithEve: 'Kept: Eve matched Z-basis; no disturbance introduced.',
    theoreticalErrorProbNoEve: 0,
    theoreticalErrorProbWithEve: 0,
  },
  {
    index: 2,
    aliceBit: 1,
    aliceBasis: 'Z',
    aliceState: '|1⟩',
    eveBasis: 'X',
    eveOutcomeText: '0 or 1 (50/50)',
    bobBasis: 'Z',
    basesMatch: true,
    disturbanceNoteNoEve: 'Kept: deterministic match (1).',
    disturbanceNoteWithEve: 'Kept: Eve guessed wrong basis (X); resends |+⟩ or |−⟩ → 50% bit error risk at Bob.',
    theoreticalErrorProbNoEve: 0,
    theoreticalErrorProbWithEve: 0.5,
  },
  {
    index: 3,
    aliceBit: 0,
    aliceBasis: 'X',
    aliceState: '|+⟩',
    eveBasis: 'Z',
    eveOutcomeText: '0 or 1 (50/50)',
    bobBasis: 'Z',
    basesMatch: false,
    disturbanceNoteNoEve: 'Discarded during basis sifting.',
    disturbanceNoteWithEve: 'Discarded during basis sifting (Eve disturbance unseen).',
    theoreticalErrorProbNoEve: 0,
    theoreticalErrorProbWithEve: 0,
  },
  {
    index: 4,
    aliceBit: 1,
    aliceBasis: 'X',
    aliceState: '|−⟩',
    eveBasis: 'X',
    eveOutcomeText: '1 (deterministic)',
    bobBasis: 'X',
    basesMatch: true,
    disturbanceNoteNoEve: 'Kept: deterministic match (1).',
    disturbanceNoteWithEve: 'Kept: Eve matched X-basis; state preserved cleanly.',
    theoreticalErrorProbNoEve: 0,
    theoreticalErrorProbWithEve: 0,
  },
  {
    index: 5,
    aliceBit: 1,
    aliceBasis: 'Z',
    aliceState: '|1⟩',
    eveBasis: 'Z',
    eveOutcomeText: '1 (deterministic)',
    bobBasis: 'X',
    basesMatch: false,
    disturbanceNoteNoEve: 'Discarded during basis sifting.',
    disturbanceNoteWithEve: 'Discarded during basis sifting.',
    theoreticalErrorProbNoEve: 0,
    theoreticalErrorProbWithEve: 0,
  },
  {
    index: 6,
    aliceBit: 0,
    aliceBasis: 'X',
    aliceState: '|+⟩',
    eveBasis: 'Z',
    eveOutcomeText: '0 or 1 (50/50)',
    bobBasis: 'X',
    basesMatch: true,
    disturbanceNoteNoEve: 'Kept: deterministic match (0).',
    disturbanceNoteWithEve: 'Kept: Eve collapsed |+⟩ into Z-basis → 50% bit error risk when Bob applies H & measures.',
    theoreticalErrorProbNoEve: 0,
    theoreticalErrorProbWithEve: 0.5,
  },
  {
    index: 7,
    aliceBit: 0,
    aliceBasis: 'Z',
    aliceState: '|0⟩',
    eveBasis: 'X',
    eveOutcomeText: '0 or 1 (50/50)',
    bobBasis: 'X',
    basesMatch: false,
    disturbanceNoteNoEve: 'Discarded during basis sifting.',
    disturbanceNoteWithEve: 'Discarded during basis sifting.',
    theoreticalErrorProbNoEve: 0,
    theoreticalErrorProbWithEve: 0,
  },
  {
    index: 8,
    aliceBit: 1,
    aliceBasis: 'X',
    aliceState: '|−⟩',
    eveBasis: 'X',
    eveOutcomeText: '1 (deterministic)',
    bobBasis: 'X',
    basesMatch: true,
    disturbanceNoteNoEve: 'Kept: deterministic match (1).',
    disturbanceNoteWithEve: 'Kept: Eve matched X-basis; bit preserved.',
    theoreticalErrorProbNoEve: 0,
    theoreticalErrorProbWithEve: 0,
  },
];

export interface TheoreticalQberPoint {
  interceptRate: number; // 0 to 100 %
  idealNoNoise: number; // 25% * p_eve
  withTwoPercentNoise: number; // e + (1 - 2e) * 0.25 * p_eve
  shorPreskillBound: number; // 11%
}

/**
 * Exact analytical curve points for BB84 intercept-resend attack.
 * Derived mathematically: QBER(p) = p_noise + (1 - 2 * p_noise) * (0.25 * p_eve)
 */
export const THEORETICAL_QBER_CURVE: TheoreticalQberPoint[] = [0, 10, 20, 30, 40, 44, 50, 60, 70, 80, 90, 100].map(
  (pct) => {
    const p = pct / 100;
    const e = 0.02; // 2% illustrative optical channel noise
    return {
      interceptRate: pct,
      idealNoNoise: Number((25 * p).toFixed(2)),
      withTwoPercentNoise: Number(((e + (1 - 2 * e) * 0.25 * p) * 100).toFixed(2)),
      shorPreskillBound: 11,
    };
  }
);

export interface TheoreticalScenarioRow {
  scenario: string;
  interceptRatePct: number;
  noisePct: number;
  expectedSiftPct: number;
  expectedQberPct: number;
  expectedVerdict: 'SECURE' | 'BORDERLINE' | 'COMPROMISED';
  formulaNote: string;
}

export const THEORETICAL_BASELINE_TABLE: TheoreticalScenarioRow[] = [
  {
    scenario: 'Ideal Noiseless Channel (No Eve)',
    interceptRatePct: 0,
    noisePct: 0,
    expectedSiftPct: 50.0,
    expectedQberPct: 0.0,
    expectedVerdict: 'SECURE',
    formulaNote: '0.25 × 0 = 0.00%',
  },
  {
    scenario: 'Low Optical Noise (No Eve)',
    interceptRatePct: 0,
    noisePct: 2.0,
    expectedSiftPct: 50.0,
    expectedQberPct: 2.0,
    expectedVerdict: 'SECURE',
    formulaNote: 'Baseline depolarizing error e = 2%',
  },
  {
    scenario: 'Partial Eavesdropping (25% Tap)',
    interceptRatePct: 25,
    noisePct: 0,
    expectedSiftPct: 50.0,
    expectedQberPct: 6.25,
    expectedVerdict: 'SECURE',
    formulaNote: '0.25 × 0.25 = 6.25% (below 11% bound)',
  },
  {
    scenario: 'Detection Threshold Crossover (44% Tap)',
    interceptRatePct: 44,
    noisePct: 0,
    expectedSiftPct: 50.0,
    expectedQberPct: 11.0,
    expectedVerdict: 'BORDERLINE',
    formulaNote: '0.25 × 0.44 = 11.00% (Shor-Preskill limit)',
  },
  {
    scenario: 'Heavy Intercept-Resend (75% Tap)',
    interceptRatePct: 75,
    noisePct: 0,
    expectedSiftPct: 50.0,
    expectedQberPct: 18.75,
    expectedVerdict: 'COMPROMISED',
    formulaNote: '0.25 × 0.75 = 18.75% (Abort key)',
  },
  {
    scenario: 'Full Intercept-Resend (100% Tap)',
    interceptRatePct: 100,
    noisePct: 0,
    expectedSiftPct: 50.0,
    expectedQberPct: 25.0,
    expectedVerdict: 'COMPROMISED',
    formulaNote: '0.25 × 1.00 = 25.00% (Classic BB84 signature)',
  },
];

export const BB84_WORKFLOW_STEPS = [
  {
    step: 1,
    title: 'Random Bit & Basis Generation',
    actor: 'Alice',
    channel: 'Local (Private)',
    summary:
      'Alice generates a sequence of n random classical bits (0 or 1) and independently selects a random encoding basis—Rectilinear (Z / +) or Diagonal (X / ×)—for each bit.',
    quantumDetail: 'Classical randomness selects one of four non-orthogonal quantum states: |0⟩, |1⟩, |+⟩, or |−⟩.',
  },
  {
    step: 2,
    title: 'Quantum State Preparation',
    actor: 'Alice',
    channel: 'Local (Private)',
    summary:
      'Each classical bit is encoded onto a single qubit (or polarized photon) using Pauli-X (for bit 1) and Hadamard H (for the X-basis).',
    quantumDetail: 'Circuit gates: bit=0,Z → I; bit=1,Z → X; bit=0,X → H; bit=1,X → X followed by H.',
  },
  {
    step: 3,
    title: 'Quantum Channel Transmission',
    actor: 'Alice → Bob',
    channel: 'Quantum Channel',
    summary:
      'Prepared qubits travel across the optical fiber or free-space channel toward Bob. An eavesdropper (Eve) can intercept qubits here, but the No-Cloning Theorem prevents copying unknown states.',
    quantumDetail: 'If Eve performs an intercept-resend attack in the wrong basis, she projects the qubit onto a new state.',
  },
  {
    step: 4,
    title: 'Independent Basis Measurement',
    actor: 'Bob',
    channel: 'Local (Private)',
    summary:
      'Bob independently chooses a random measurement basis (Z or X) for every arriving qubit. For X-basis measurements, Bob applies a Hadamard gate prior to standard Z-basis readout.',
    quantumDetail: 'When Bob’s basis matches Alice’s (and no disturbance occurred), his outcome matches deterministically.',
  },
  {
    step: 5,
    title: 'Public Basis Sifting',
    actor: 'Alice & Bob',
    channel: 'Authenticated Classical',
    summary:
      'Alice and Bob announce only their chosen bases (never the bit values) over a public classical channel. Positions where bases differed (~50%) are discarded.',
    quantumDetail: 'Remaining bits form the sifted key. Even Eve cannot learn these bits from bases alone.',
  },
  {
    step: 6,
    title: 'QBER Estimation & Security Decision',
    actor: 'Alice & Bob',
    channel: 'Authenticated Classical',
    summary:
      'A random sample of the sifted key is compared publicly to calculate the Quantum Bit Error Rate (QBER). If QBER exceeds the 11% threshold, eavesdropping is suspected and the key is aborted.',
    quantumDetail: 'Full intercept-resend yields ~25% theoretical QBER; ideal noiseless channel yields 0%.',
  },
];

export const FUNDAMENTALS_CARDS = [
  {
    id: 'qubit',
    title: 'Qubits & Superposition',
    symbol: '|ψ⟩ = α|0⟩ + β|1⟩',
    summary:
      'Unlike a classical bit confined to 0 or 1, a qubit exists in a complex linear combination of basis states with normalization |α|² + |β|² = 1.',
    bb84Role:
      'BB84 exploits superposition through the |+⟩ and |−⟩ states so bits encoded in the diagonal basis behave unpredictably if measured rectilinearly.',
  },
  {
    id: 'bases',
    title: 'Conjugate Measurement Bases',
    symbol: 'Z = {|0⟩, |1⟩} · X = {|+⟩, |−⟩}',
    summary:
      'A pair of orthonormal bases is conjugate when measuring a state from one basis in the other produces a completely uniform 50/50 random outcome.',
    bb84Role:
      'Using two non-orthogonal bases ensures neither Eve nor Bob can extract a deterministic bit without first knowing which basis Alice prepared.',
  },
  {
    id: 'collapse',
    title: 'Measurement Collapse',
    symbol: 'P(m) = |⟨m|ψ⟩|²',
    summary:
      'Observing a quantum state irreversibly projects it onto one eigenstate of the measurement operator, destroying the prior superposition.',
    bb84Role:
      'When Eve intercepts a photon and guesses the wrong basis, her measurement permanently alters the state sent onward to Bob.',
  },
  {
    id: 'nocloning',
    title: 'No-Cloning Theorem',
    symbol: '∄ U : U|ψ⟩|0⟩ = |ψ⟩|ψ⟩',
    summary:
      'Linearity of unitary quantum evolution forbids creating an identical copy of an arbitrary unknown quantum state.',
    bb84Role:
      'Prevents Eve from keeping a pristine copy of Alice’s photon to measure later after Alice and Bob announce their bases publicly.',
  },
];

export const PYTHON_QISKIT_BACKEND_CODE = `"""
QUANTUMSHIELD — Reference Python + Qiskit + FastAPI Backend
Author: Sai Santhana Lakshmi S. (1M1B Quantum Computing Internship)

Install dependencies:
  pip install fastapi uvicorn qiskit qiskit-aer pydantic

Run server:
  uvicorn bb84_qiskit_backend:app --reload --port 8000
"""

from datetime import datetime, timezone
import secrets
import uuid
from typing import Literal, Optional

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import qiskit
from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, depolarizing_error

app = FastAPI(title="QUANTUMSHIELD Qiskit API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict to your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SIMULATOR = AerSimulator()
QBER_ABORT_THRESHOLD = 11.0  # Shor-Preskill asymptotic bound (%)


class SimulationRequest(BaseModel):
    num_qubits: int = Field(default=32, ge=4, le=256)
    eve_enabled: bool = False
    eve_intercept_rate: float = Field(default=1.0, ge=0.0, le=1.0)
    channel_noise_rate: float = Field(default=0.0, ge=0.0, le=0.2)
    backend_name: str = "aer_simulator"


def state_label(bit: int, basis: str) -> str:
    if basis == "Z":
        return "|0⟩" if bit == 0 else "|1⟩"
    return "|+⟩" if bit == 0 else "|−⟩"


def prepare_and_measure_qubit(
    alice_bit: int,
    alice_basis: str,
    bob_basis: str,
    eve_basis: Optional[str],
    noise_rate: float,
) -> tuple[Optional[int], int, str]:
    qc = QuantumCircuit(1, 2)

    # Alice prepares the state
    if alice_bit == 1:
        qc.x(0)
    if alice_basis == "X":
        qc.h(0)
    qc.barrier()

    # Optional Eve intercept-resend
    if eve_basis is not None:
        if eve_basis == "X":
            qc.h(0)
        qc.measure(0, 0)
        if eve_basis == "X":
            qc.h(0)
        qc.barrier()

    # Bob measures in his chosen basis
    if bob_basis == "X":
        qc.h(0)
    qc.measure(0, 1)

    noise_model = None
    if noise_rate > 0:
        noise_model = NoiseModel()
        noise_model.add_all_qubit_quantum_error(
            depolarizing_error(noise_rate, 1), ["x", "h"]
        )

    result = SIMULATOR.run(
        qc, shots=1, noise_model=noise_model
    ).result()
    counts = result.get_counts()
    bitstring = next(iter(counts.keys()))  # format: "c1 c0" or "c1c0"
    cleaned = bitstring.replace(" ", "")
    bob_bit = int(cleaned[0])
    eve_bit = int(cleaned[1]) if eve_basis is not None else None
    return eve_bit, bob_bit, qc.draw(output="text").single_string()


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "QUANTUMSHIELD Qiskit Backend",
        "qiskit_version": qiskit.__version__,
        "simulator": "qiskit_aer.AerSimulator",
        "ready": True,
    }


@app.post("/api/bb84/simulate")
def simulate_bb84(req: SimulationRequest):
    records = []
    alice_sifted = []
    bob_sifted = []
    error_count = 0
    sample_circuit = ""

    for idx in range(req.num_qubits):
        alice_bit = secrets.randbelow(2)
        alice_basis: Literal["Z", "X"] = "Z" if secrets.randbelow(2) == 0 else "X"
        bob_basis: Literal["Z", "X"] = "Z" if secrets.randbelow(2) == 0 else "X"

        eve_attacks = req.eve_enabled and (
            secrets.randbelow(1000) / 1000.0 < req.eve_intercept_rate
        )
        eve_basis: Optional[str] = (
            ("Z" if secrets.randbelow(2) == 0 else "X") if eve_attacks else None
        )

        eve_bit, bob_bit, circuit_text = prepare_and_measure_qubit(
            alice_bit, alice_basis, bob_basis, eve_basis, req.channel_noise_rate
        )
        if idx == 0:
            sample_circuit = circuit_text

        matched = alice_basis == bob_basis
        is_error = matched and (alice_bit != bob_bit)

        if matched:
            alice_sifted.append(str(alice_bit))
            bob_sifted.append(str(bob_bit))
            if is_error:
                error_count += 1

        records.append(
            {
                "index": idx + 1,
                "alice_bit": alice_bit,
                "alice_basis": alice_basis,
                "eve_basis": eve_basis,
                "eve_measured_bit": eve_bit,
                "bob_basis": bob_basis,
                "bob_measured_bit": bob_bit,
                "bases_matched": matched,
                "bit_error": is_error,
                "qiskit_state_label": state_label(alice_bit, alice_basis),
            }
        )

    sifted_len = len(alice_sifted)
    qber = (error_count / sifted_len) if sifted_len > 0 else 0.0
    qber_pct = round(qber * 100.0, 2)

    return {
        "run_id": f"QS-{uuid.uuid4().hex[:8].upper()}",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "provenance": "live-qiskit-backend",
        "backend_name": "qiskit_aer.AerSimulator",
        "qiskit_version": qiskit.__version__,
        "num_qubits": req.num_qubits,
        "eve_enabled": req.eve_enabled,
        "eve_intercept_rate": req.eve_intercept_rate,
        "channel_noise_rate": req.channel_noise_rate,
        "raw_key_length": req.num_qubits,
        "sifted_key_length": sifted_len,
        "error_count": error_count,
        "qber": round(qber, 4),
        "qber_percent": qber_pct,
        "security_verdict": "COMPROMISED" if qber_pct > QBER_ABORT_THRESHOLD else "SECURE",
        "threshold_percent": QBER_ABORT_THRESHOLD,
        "alice_sifted_key": "".join(alice_sifted),
        "bob_sifted_key": "".join(bob_sifted),
        "qubits": records,
        "openqasm_sample": sample_circuit,
    }
`;
