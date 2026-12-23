# QUANTUMSHIELD
## BB84 Quantum Key Distribution Simulator

**Developed by:** Sai Santhana Lakshmi S.

### Project Overview
QuantumShield is an educational quantum computing application that demonstrates the BB84 Quantum Key Distribution protocol and explains how quantum measurement can help detect eavesdropping during key exchange.

The project combines an interactive frontend with a Python FastAPI backend powered by IBM Qiskit and Qiskit Aer.

### Objectives
- Understand the BB84 quantum key distribution protocol.
- Demonstrate quantum bit preparation and measurement.
- Explore the effects of Eve's intercept-resend attack.
- Measure Quantum Bit Error Rate (QBER).
- Study the relationship between interception rate and QBER.

### Technologies Used
- Python
- IBM Qiskit
- Qiskit Aer
- FastAPI
- Uvicorn
- HTML, CSS and JavaScript-based frontend

### BB84 Simulation
The simulation explores five Eve interception rates:

| Eve interception | Average QBER |
|---|---:|
| 0% | 0.000% |
| 25% | 6.982% |
| 50% | 11.700% |
| 75% | 17.696% |
| 100% | 23.962% |

Each interception setting was evaluated across five independent simulation runs using 256 input qubits per run.

The full-interception theoretical QBER expectation is approximately 25%. Actual simulated results vary because quantum measurements are probabilistic.

### Project Structure
- `bb84_qiskit_backend.py` – Python Qiskit backend
- Frontend ZIP – Application source archive
- `quantumshield_all_experiments.csv` – Individual experiment results
- `quantumshield_average_results.csv` – Aggregated results
- `quantumshield_average_qber.png` – Experimental QBER graph

### Running the Backend

Install dependencies:

```bash
pip install fastapi uvicorn qiskit qiskit-aer pydantic
```

Start the backend:

```bash
uvicorn bb84_qiskit_backend:app --reload --port 8000
```

### Results and Impact
QuantumShield illustrates how quantum measurement disturbances can reveal potential eavesdropping. It provides an interactive learning environment for understanding quantum communication and cybersecurity.

### Limitations
This is an educational simulator, not a production-ready quantum cryptographic communication system. Its results are based on simulated quantum circuits.

### Future Scope
- Integration with real quantum hardware.
- Additional quantum noise models.
- Advanced quantum communication protocols.
- Enhanced security analysis and visualization.

---
**Project Author:** Sai Santhana Lakshmi S.  
**Internship:** 1M1B Quantum Computing Virtual Internship
