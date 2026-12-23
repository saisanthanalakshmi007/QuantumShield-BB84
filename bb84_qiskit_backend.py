"""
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
