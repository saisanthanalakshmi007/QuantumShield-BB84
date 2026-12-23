/**
 * Dedicated Python + Qiskit Backend API Client Contract
 *
 * QUANTUMSHIELD strictly separates quantum simulation from the React frontend.
 * This module does NOT perform JavaScript quantum simulation or generate
 * fabricated experimental data. All real quantum circuit execution must be
 * served by an external Python backend running Qiskit and qiskit-aer.
 */

export type Basis = 'Z' | 'X';
export type BitValue = 0 | 1;

export interface BB84SimulationRequest {
  num_qubits: number;
  eve_enabled: boolean;
  eve_intercept_rate: number; // 0.0 to 1.0
  channel_noise_rate?: number; // optional depolarizing noise 0.0 to 0.2
  shots?: number; // defaults to 1 per photon transmission
  backend_name?: string; // e.g., "aer_simulator"
}

export interface BB84QubitRecord {
  index: number;
  alice_bit: BitValue;
  alice_basis: Basis;
  eve_basis: Basis | null;
  eve_measured_bit: BitValue | null;
  bob_basis: Basis;
  bob_measured_bit: BitValue;
  bases_matched: boolean;
  bit_error: boolean;
  qiskit_state_label: '|0⟩' | '|1⟩' | '|+⟩' | '|−⟩';
}

export interface BB84SimulationResponse {
  run_id: string;
  timestamp: string;
  provenance: 'live-qiskit-backend';
  backend_name: string;
  qiskit_version: string;
  num_qubits: number;
  eve_enabled: boolean;
  eve_intercept_rate: number;
  channel_noise_rate: number;
  raw_key_length: number;
  sifted_key_length: number;
  error_count: number;
  qber: number; // 0.0 to 1.0
  qber_percent: number; // 0.0 to 100.0
  security_verdict: 'SECURE' | 'COMPROMISED';
  threshold_percent: number; // 11.0% Shor-Preskill asymptotic bound
  alice_sifted_key: string;
  bob_sifted_key: string;
  qubits: BB84QubitRecord[];
  openqasm_sample?: string;
}

export interface BackendHealthResponse {
  status: 'ok';
  service: string;
  qiskit_version: string;
  simulator: string;
  ready: boolean;
}

export interface ApiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  httpStatus?: number;
}

export type BackendConnectionStatus = 'checking' | 'connected' | 'offline';

export const DEFAULT_QISKIT_BACKEND_URL = 'https://quantumshield-backend-eu1t.onrender.com';
const STORAGE_KEY = 'quantumshield_qiskit_endpoint';

export function getSavedBackendUrl(): string {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved && saved.trim().length > 0
      ? saved.trim().replace(/\/+$/, '')
      : DEFAULT_QISKIT_BACKEND_URL;
  } catch {
    return DEFAULT_QISKIT_BACKEND_URL;
  }
}

export function saveBackendUrl(url: string): string {
  const normalized = url.trim().replace(/\/+$/, '');
  try {
    if (!normalized) {
      window.localStorage.removeItem(STORAGE_KEY);
      return DEFAULT_QISKIT_BACKEND_URL;
    }
    window.localStorage.setItem(STORAGE_KEY, normalized);
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
  return normalized;
}

export function resetBackendUrl(): string {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
  return DEFAULT_QISKIT_BACKEND_URL;
}

export async function checkQiskitBackendHealth(
  baseUrl: string,
  timeoutMs = 60000
): Promise<ApiResult<BackendHealthResponse>> {
  const normalized = baseUrl.trim().replace(/\/+$/, '');
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${normalized}/api/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!response.ok) {
      return {
        ok: false,
        httpStatus: response.status,
        error: `Backend responded with HTTP ${response.status}. Expected 200 OK from /api/health.`,
      };
    }

    const payload = (await response.json()) as BackendHealthResponse;
    return { ok: true, data: payload, httpStatus: response.status };
  } catch (err) {
    window.clearTimeout(timer);
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        ok: false,
        error: `Connection timed out after ${Math.round(timeoutMs / 1000)}s reaching ${normalized}/api/health. The Render service may still be waking up—please retry shortly.`,
      };
    }
    return {
      ok: false,
      error: `Unable to reach Python Qiskit backend at ${normalized}. If hosted on a free Render instance, wait a moment for it to wake up or verify CORS settings.`,
    };
  }
}

export async function runQiskitSimulation(
  baseUrl: string,
  request: BB84SimulationRequest,
  timeoutMs = 60000
): Promise<ApiResult<BB84SimulationResponse>> {
  const normalized = baseUrl.trim().replace(/\/+$/, '');
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${normalized}/api/bb84/simulate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(request),
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!response.ok) {
      return {
        ok: false,
        httpStatus: response.status,
        error: `Simulation request rejected with HTTP ${response.status}. Check server logs for Qiskit execution details.`,
      };
    }

    const payload = (await response.json()) as BB84SimulationResponse;
    return {
      ok: true,
      data: {
        ...payload,
        provenance: 'live-qiskit-backend',
      },
      httpStatus: response.status,
    };
  } catch (err) {
    window.clearTimeout(timer);
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        ok: false,
        error: `Qiskit backend request timed out after ${Math.round(timeoutMs / 1000)}s. If the Render service was asleep, retry now that it is waking up.`,
      };
    }
    return {
      ok: false,
      error: `No Python Qiskit backend reachable at ${normalized}. Frontend will not simulate qubits in JavaScript.`,
    };
  }
}
