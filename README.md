# QUANTUMSHIELD

## BB84 Quantum Key Distribution Simulator

**Developed by:** Sai Santhana Lakshmi S.
**Institution:** Easwari Engineering College
**Internship:** 1M1B Quantum Computing Virtual Internship

🌐 **Live Application:** [https://quantum-shield-bb-84.vercel.app](https://quantum-shield-bb-84.vercel.app)
💻 **GitHub Repository:** [https://github.com/saisanthanalakshmi007/QuantumShield-BB84](https://github.com/saisanthanalakshmi007/QuantumShield-BB84)
⚙️ **Backend API:** [https://quantumshield-backend-eu1t.onrender.com](https://quantumshield-backend-eu1t.onrender.com)
🩺 **Backend Health Check:** [https://quantumshield-backend-eu1t.onrender.com/api/health](https://quantumshield-backend-eu1t.onrender.com/api/health)

---

## Project Overview

QUANTUMSHIELD is an educational quantum computing application that demonstrates the **BB84 Quantum Key Distribution (QKD) protocol** and explores how quantum measurement disturbances can help detect eavesdropping during secure key exchange.

The project combines an interactive React frontend with a Python FastAPI backend powered by IBM Qiskit and Qiskit Aer. It allows users to explore quantum state preparation, measurement bases, eavesdropping attacks, quantum circuits and Quantum Bit Error Rate (QBER).

The application executes BB84 quantum circuit simulations through a Python Qiskit backend rather than presenting JavaScript-generated results as experimental quantum measurements.

The frontend and backend are independently deployed, making the application accessible through a public website without requiring users to install the development environment.

## Project Objectives

- Understand the BB84 quantum key distribution protocol.
- Demonstrate quantum bit preparation and measurement.
- Explore the effects of Eve's intercept-resend attack.
- Calculate and analyse Quantum Bit Error Rate (QBER).
- Compare theoretical QBER expectations with simulated experimental results.
- Understand how quantum measurement disturbances can reveal potential eavesdropping.

## Technologies Used

### Frontend

- React
- TypeScript
- Tailwind CSS
- Vite

### Backend

- Python
- FastAPI
- Uvicorn
- IBM Qiskit
- Qiskit Aer
- Pydantic

### Development and Deployment

- Google AI Studio Build Mode
- Google Colab
- GitHub
- Vercel – Frontend Hosting
- Render – Backend Hosting

## BB84 Protocol Implementation

QUANTUMSHIELD demonstrates the main stages of the BB84 protocol:

1. **Random Bit and Basis Generation:** Alice generates random classical bits and independently selects measurement bases.
2. **Quantum State Preparation:** Alice prepares quantum states using the rectilinear (Z) and diagonal (X) bases.
3. **Quantum Channel Transmission:** Prepared quantum states are transmitted through the simulated quantum channel.
4. **Independent Basis Measurement:** Bob independently selects measurement bases and measures the received states.
5. **Public Basis Sifting:** Alice and Bob compare their bases and retain positions where their bases match.
6. **QBER Estimation and Security Decision:** They compare selected sifted bits to estimate the error rate and assess possible eavesdropping.

## Eve Intercept-Resend Attack

The application models an intercept-resend attack in which Eve intercepts quantum states, measures them using a randomly selected basis and sends newly prepared states to Bob.

When Eve selects the wrong basis, her measurement can disturb the quantum state and introduce errors.

For an ideal BB84 intercept-resend model, the expected QBER is approximately 25% under full interception.

The theoretical relationship for an ideal noiseless channel is:

**Expected QBER ≈ 0.25 × p_eve**

where `p_eve` represents the fraction of intercepted quantum states.

## Experimental Results

The project includes 25 Qiskit simulation runs across five Eve interception settings, with five independent trials per setting and 256 input qubits per trial.

### Average Experimental QBER

| Eve Interception Rate | Average QBER |
| --------------------- | -----------: |
| 0%                    |       0.000% |
| 25%                   |       6.982% |
| 50%                   |      11.700% |
| 75%                   |      17.696% |
| 100%                  |      23.962% |

The results show an increasing average QBER as Eve's interception rate increases.

The theoretical full-interception expectation is approximately 25%. Small differences between measured and theoretical values occur because quantum measurements are probabilistic and the simulations use finite samples.

### Live Website Demonstrations

Two additional live backend demonstrations were successfully executed through the deployed application:

| Run ID      | Qubits | Eve Interception | Measured QBER |
| ----------- | -----: | ---------------: | ------------: |
| QS-48650482 |     32 |             100% |        14.29% |
| QS-18CFF6FA |     32 |               0% |         0.00% |

These individual demonstrations are separate from the 25-run experiment dataset above.

## Key Features

- Interactive BB84 protocol workflow.
- Quantum computing fundamentals and explanations.
- Alice's quantum state preparation.
- Bob's quantum measurement and basis reconciliation.
- Eve's intercept-resend attack demonstration.
- Interactive quantum circuit visualization.
- Theoretical measurement probability calculations.
- QBER analysis dashboard.
- Python Qiskit backend integration through FastAPI.
- Live simulation execution and experiment history.
- Experimental CSV datasets and QBER visualization.
- Project documentation and Qiskit code reference.
- Automatic backend URL configuration.
- Automatic backend health checking.
- Publicly accessible frontend and backend deployment.

## Project Architecture

The application follows a decoupled frontend-backend architecture.

**1. React Frontend – Vercel**

- Displays educational content, interactive circuit diagrams and QBER visualizations.
- Sends simulation requests to the backend through REST API endpoints.
- Automatically uses the deployed Render backend URL.
- Provides backend connection status and manual URL configuration.

**2. FastAPI Backend – Render**

- Exposes API endpoints for health checks and BB84 simulations.
- Validates incoming requests and returns simulation results.
- Handles simulation requests from the public frontend.

**3. Qiskit Simulation Engine**

- Constructs and executes quantum circuits.
- Models Alice's state preparation, Bob's measurement and Eve's intercept-resend attack.
- Uses Qiskit AerSimulator to execute quantum circuit simulations.

### Deployment Architecture

```text
                 USER / MENTOR
                       |
                       v
             VERCEL FRONTEND
       quantum-shield-bb-84.vercel.app
                       |
                       | REST API Requests
                       v
             RENDER BACKEND
       quantumshield-backend-eu1t
                       |
                       v
             FASTAPI APPLICATION
                       |
                       v
              QISKIT AER
                       |
                       v
              BB84 SIMULATION
                       |
                       v
             SIMULATION RESULTS
                       |
                       v
              FRONTEND DISPLAY
```

## Live Application Access and Evaluation

The application is publicly accessible through the Vercel deployment.

**Steps to evaluate QUANTUMSHIELD:**

1. Open [https://quantum-shield-bb-84.vercel.app](https://quantum-shield-bb-84.vercel.app).
2. Navigate through the available project sections.
3. Open the Backend API section if you want to inspect the connection settings.
4. The deployed Render backend URL is configured as the default.
5. The application automatically performs a backend health check and displays the connection status.
6. Once connected, run a BB84 simulation and explore the resulting measurements and QBER analysis.

No local Python installation, Google Colab session or manual backend URL configuration is required for normal use.

**Note:** The Render free-tier service may sleep after periods of inactivity. Its first request after sleeping can take additional time while the service wakes up.

## Project Structure

```text
QuantumShield-BB84/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── data/
│   │   ├── services/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── package.json
│   ├── index.html
│   └── vite.config.ts
│
├── bb84_qiskit_backend.py
├── requirements.txt
├── quantumshield_all_experiments.csv
├── quantumshield_average_results.csv
├── quantumshield_average_qber.png
└── README.md
```

## Installation and Local Execution

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/saisanthanalakshmi007/QuantumShield-BB84.git

cd QuantumShield-BB84
```

### 2. Set Up the Python Backend

Install the dependencies:

```bash
pip install -r requirements.txt
```

Start the backend server:

```bash
uvicorn bb84_qiskit_backend:app --reload --port 8000
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

Health check:

```text
http://127.0.0.1:8000/api/health
```

### 3. Set Up the Frontend

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

### 4. Connect the Backend

For local development, use the application's Backend API panel to configure the local backend URL and select **Test Health**.

For the deployed application, the Render backend URL is configured as the default.

## Learning Outcomes

Through this project, the following concepts are explored:

- Qubits and quantum superposition.
- Quantum measurement and state collapse.
- Conjugate measurement bases.
- Quantum state preparation and Hadamard gates.
- No-Cloning Theorem.
- Quantum key distribution.
- Intercept-resend eavesdropping.
- Quantum Bit Error Rate analysis.
- Practical use of Qiskit and Qiskit Aer.
- Integration of a quantum simulation backend with a web application.
- Public deployment of frontend and backend services.

## Limitations

- QUANTUMSHIELD is an educational simulator, not a production-ready quantum cryptographic communication system.
- Simulations are executed using Qiskit Aer rather than a physical quantum communication channel.
- The current implementation focuses on the beginner-level BB84 intercept-resend model.
- Theoretical security references do not independently establish the security of a real-world key exchange.
- Advanced security procedures such as privacy amplification, finite-key analysis and comprehensive error correction are outside the current implementation scope.

## Future Scope

- Integration with real quantum hardware.
- Additional quantum noise models.
- Implementation of error correction and privacy amplification concepts.
- Advanced quantum communication protocols.
- Enhanced security analysis and visualization.
- Expanded simulation experiments and performance analysis.

## Academic References

1. Bennett, C. H., & Brassard, G. (1984). *Quantum cryptography: Public key distribution and coin tossing.* Proceedings of IEEE International Conference on Computers, Systems and Signal Processing.

2. Shor, P. W., & Preskill, J. (2000). *Simple proof of security of the BB84 quantum key distribution protocol.* Physical Review Letters, 85(2), 441.

3. Nielsen, M. A., & Chuang, I. L. (2010). *Quantum Computation and Quantum Information.* Cambridge University Press.

4. IBM Quantum Documentation – Qiskit and Qiskit Aer.

---

**Project Author:** Sai Santhana Lakshmi S.
**Institution:** Easwari Engineering College
**Internship:** 1M1B Quantum Computing Virtual Internship

*QUANTUMSHIELD – Exploring Quantum Computing for Secure Communication.*
