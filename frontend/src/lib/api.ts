// OWNER: Kishan Sah
// GitHub: https://github.com/Kishan-shah12
// ────────────────────────────────────────────────────────────
//  FraudFlare AI  ·  Live API Client
//  POST /api/v1/scan  →  ScanResponse
//  No silent mock fallback on backend failure.
// ────────────────────────────────────────────────────────────

import type { ScanRequest, ScanResponse, RiskTier, UiTreatment, AuditLogEntry } from './types';

// ── Runtime datasets (bundled inside frontend/src/data) ───────
import highRiskPayloads from '../data/payloads_high_risk.json';
import safePayloads     from '../data/payloads_safe.json';

export { highRiskPayloads, safePayloads };

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/+$/, '') ||
  (import.meta.env.DEV ? 'http://localhost:8000' : '');

// ── Health Check ──────────────────────────────────────────────

export interface BackendHealthStatus {
  online: boolean;
  service?: string;
  error?: string;
}

export async function checkBackendHealth(): Promise<BackendHealthStatus> {
  if (!API_BASE_URL) {
    return {
      online: false,
      error: 'VITE_API_BASE_URL is not configured for production.',
    };
  }
  try {
    const res = await fetch(`${API_BASE_URL}/health`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      return { online: false, error: `Health check returned HTTP ${res.status}` };
    }
    const data = await res.json().catch(() => ({}));
    return { online: true, service: data?.service ?? 'FraudFlare AI API' };
  } catch (err) {
    return {
      online: false,
      error: err instanceof Error ? err.message : 'Unable to reach backend',
    };
  }
}

// ── Core Live API Call ────────────────────────────────────────

/**
 * Sends a message to the live FraudFlare AI multi-agent scan pipeline.
 * Never silently replaces a failed backend response with mock data.
 */
export async function scanMessage(req: ScanRequest): Promise<ScanResponse> {
  if (!API_BASE_URL) {
    throw new Error(
      'Backend API URL is not configured (VITE_API_BASE_URL). Please configure the backend URL or use the explicit Simulated Demo mode.'
    );
  }

  const body: ScanRequest = {
    ...req,
    channel: req.channel ?? 'sms',
    metadata: {
      client_timestamp: new Date().toISOString(),
      device_platform: 'web',
      ...req.metadata,
    },
  };

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Network error';
    throw new Error(`Unable to reach FraudFlare AI backend at ${API_BASE_URL}: ${detail}`);
  }

  if (!response.ok) {
    const errorBody = await response.text().catch(() => 'Unknown server error');
    throw new Error(`FraudFlare AI API error (${response.status}): ${errorBody}`);
  }

  return (await response.json()) as ScanResponse;
}

/**
 * Uploads an image screenshot or PDF document to `POST /api/v1/scan/upload`.
 */
export async function scanUploadedFile(
  file: File,
  options?: { content?: string; sender?: string; channel?: string }
): Promise<ScanResponse> {
  if (!API_BASE_URL) {
    throw new Error('Backend API URL is not configured (VITE_API_BASE_URL).');
  }

  const form = new FormData();
  form.append('file', file);
  if (options?.content?.trim()) form.append('content', options.content.trim());
  if (options?.sender?.trim()) form.append('sender', options.sender.trim());
  form.append('channel', options?.channel ?? 'unknown');

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/scan/upload`, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(15000),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Network error';
    throw new Error(`Unable to reach FraudFlare AI backend at ${API_BASE_URL}: ${detail}`);
  }

  if (!response.ok) {
    const errorBody = await response.text().catch(() => 'Unknown server error');
    throw new Error(`FraudFlare AI Upload API error (${response.status}): ${errorBody}`);
  }

  return (await response.json()) as ScanResponse;
}

/**
 * Uploads a voice call recording to `POST /api/v1/scan/audio` (or scans live transcript).
 */
export async function scanAudioRecording(
  file: File | null,
  options?: { sender?: string; transcript?: string }
): Promise<ScanResponse> {
  const transcript = options?.transcript?.trim();
  if (!file && transcript) {
    return scanMessage({
      content: transcript,
      sender: options?.sender?.trim() || undefined,
      channel: 'unknown',
      metadata: { device_platform: 'web_voice_call' },
    });
  }

  if (!API_BASE_URL) {
    throw new Error('Backend API URL is not configured (VITE_API_BASE_URL).');
  }
  if (!file) {
    throw new Error('Please record a call or upload an audio file first.');
  }

  const form = new FormData();
  form.append('file', file);
  if (options?.sender?.trim()) form.append('sender', options.sender.trim());
  if (transcript) form.append('transcript_hint', transcript);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/scan/audio`, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(20000),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Network error';
    throw new Error(`Unable to reach FraudFlare AI backend at ${API_BASE_URL}: ${detail}`);
  }

  if (!response.ok) {
    const errorBody = await response.text().catch(() => 'Unknown server error');
    throw new Error(`FraudFlare AI Audio API error (${response.status}): ${errorBody}`);
  }

  return (await response.json()) as ScanResponse;
}

export interface ScamReportPayload {
  target: string;
  type: string;
  details: string;
}

export interface ScamReportResponse {
  status: string;
  message: string;
  report_id: string;
  target: string;
  timestamp: string;
}

/**
 * Submits a scam complaint/report directly to `POST /api/v1/report`.
 */
export async function submitScamReport(payload: ScamReportPayload): Promise<ScamReportResponse> {
  if (!API_BASE_URL) {
    throw new Error('Backend API URL is not configured (VITE_API_BASE_URL).');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target: payload.target.trim(),
        type: payload.type,
        details: payload.details.trim(),
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Network error';
    throw new Error(`Unable to reach FraudFlare AI backend: ${detail}`);
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const detail = data?.detail || `HTTP ${response.status}`;
    throw new Error(detail);
  }

  return (await response.json()) as ScamReportResponse;
}

// ── Explicit Judge Demo Mode (never called automatically on error) ──

const SIMULATED_DEMO_RESPONSES: Record<string, ScanResponse> = {
  sbi_kyc: {
    scan_id: 'demo-sbi-kyc-001',
    timestamp: new Date().toISOString(),
    overall_risk_score: 92,
    risk_tier: 'CRITICAL',
    verdict: 'Confirmed Impersonation & Credential Harvesting Attack',
    verdict_hi: 'पुष्टि: प्रतिरूपण एवं क्रेडेंशियल हार्वेस्टिंग हमला',
    recommendation:
      'STOP. This message impersonates State Bank of India using an unverified sender and a suspicious .top domain. Never enter OTP or KYC credentials on third-party links.',
    recommendation_hi:
      'रुकें। यह संदेश असत्यापित प्रेषक और संदिग्ध .top डोमेन से SBI की नकल कर रहा है। कभी भी तृतीय-पक्ष लिंक पर OTP या KYC दर्ज न करें।',
    action_required: 'BLOCK_TRANSACTION',
    audit_trail: {
      url_analysis: {
        status: 'SUCCESS',
        url_analyzed: 'https://sbi-kyc-verify.top',
        risk_score: 95,
        domain_age_days: null,
        is_typosquatting: true,
        target_brand: 'State Bank of India (SBI)',
        tld_reputation: 'HIGH_RISK',
        flags: ['TYPOSQUATTING_DETECTED', 'HIGH_RISK_TLD (.top)'],
        details: 'Simulated demo: Domain mimics official SBI domain structure using a high-risk TLD.',
        latency_ms: 12,
      },
      sender_analysis: {
        status: 'SUCCESS',
        sender_analyzed: '+919876543210',
        risk_score: 88,
        is_spoofed_header: false,
        sender_category: 'PERSONAL_GSM',
        brand_claimed: 'State Bank of India (SBI)',
        flags: ['COMMERCIAL_BANK_CLAIMED_ON_PERSONAL_GSM', 'MISSING_TRAI_OFFICIAL_HEADER'],
        details: 'Simulated demo: Personal 10-digit mobile number claiming to be SBI.',
        latency_ms: 8,
      },
      intent_analysis: {
        status: 'SUCCESS',
        risk_score: 90,
        detected_intent: 'KYC_VERIFICATION',
        manipulation_tactics: ['Artificial Urgency', 'Fear Manipulation', 'Credential Harvesting'],
        confidence: 0.94,
        flags: ['PSYCHOLOGICAL_URGENCY_TRIGGER', 'UNVERIFIED_KYC_SOLICITATION'],
        reasoning: 'Simulated demo: Threatens immediate account suspension to coerce OTP sharing.',
        details: 'Simulated demo intent analysis.',
        latency_ms: 15,
      },
      synthesis_breakdown: {
        weights_applied: { url_weight: 0.4, sender_weight: 0.3, intent_weight: 0.3 },
        heuristics_triggered: ['CRITICAL_ESCALATION: High-risk URL + Bank impersonation + OTP harvest'],
        summary_explanation: 'Simulated demo output for offline preview.',
      },
    },
    scam_dna: {
      summary: 'Detected 4 social-engineering tactics: Authority Impersonation, Fear Manipulation, Artificial Urgency, Credential Harvesting.',
      attack_sequence: {
        attack_claim: 'Claims to be State Bank of India (SBI)',
        psychological_pressure: 'Fear Manipulation, Artificial Urgency',
        requested_action: 'Open link (https://sbi-kyc-verify.top) / Share OTP / KYC',
        potential_victim_loss: 'Account takeover & identity theft',
      },
      detected_tactics: [
        {
          id: 'authority_impersonation',
          tactic: 'Authority Impersonation',
          supporting_text: 'Your SBI account will be suspended today.',
          why_suspicious: 'Claims to be SBI without a verified official sender or official bank domain.',
          what_to_do_instead: 'Check your account status only inside the official YONO SBI app or onlinesbi.sbi.',
        },
        {
          id: 'fear_manipulation',
          tactic: 'Fear Manipulation',
          supporting_text: 'Your SBI account will be suspended today.',
          why_suspicious: 'Threatens sudden account suspension to trigger panic.',
          what_to_do_instead: 'Pause and verify independently before clicking any link.',
        },
        {
          id: 'artificial_urgency',
          tactic: 'Artificial Urgency',
          supporting_text: 'Complete your KYC immediately.',
          why_suspicious: 'Creates artificial time pressure so you act without verifying.',
          what_to_do_instead: 'Ignore urgent deadlines in unverified messages.',
        },
        {
          id: 'credential_harvesting',
          tactic: 'Credential Harvesting',
          supporting_text: 'Share the OTP at https://sbi-kyc-verify.top.',
          why_suspicious: 'Banks never ask you to share OTPs on third-party links.',
          what_to_do_instead: 'Never share OTPs, PINs, or passwords with anyone.',
        },
      ],
    },
    processing_time_ms: 35,
  },
};

export function getSimulatedDemoResponse(key: keyof typeof SIMULATED_DEMO_RESPONSES = 'sbi_kyc'): ScanResponse {
  const base = SIMULATED_DEMO_RESPONSES[key] ?? SIMULATED_DEMO_RESPONSES.sbi_kyc;
  return {
    ...base,
    timestamp: new Date().toISOString(),
  };
}

// ── UI Treatment Helper ───────────────────────────────────────

export function getUiTreatment(tier: RiskTier, action_required?: string): UiTreatment {
  const showModal = action_required === 'BLOCK_TRANSACTION';
  switch (tier) {
    case 'SAFE':
      return { showModal: false, accentColor: '#10B981', label: 'NO STRONG WARNING DETECTED' };
    case 'CAUTION':
      return { showModal: false, accentColor: '#F59E0B', label: 'VERIFY FIRST' };
    case 'HIGH_RISK':
      return { showModal, accentColor: '#F97316', label: 'STOP — HIGH RISK' };
    case 'CRITICAL':
      return { showModal, accentColor: '#F43F5E', label: 'STOP — CRITICAL' };
  }
}

// ── Live Audit Feed ───────────────────────────────────────────

export async function fetchRecentAuditLogs(limit: number = 10): Promise<AuditLogEntry[]> {
  if (!API_BASE_URL) {
    throw new Error('Backend API URL is not configured.');
  }
  const response = await fetch(`${API_BASE_URL}/api/v1/audit/recent?limit=${limit}`, {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    throw new Error(`Audit API returned HTTP ${response.status}`);
  }
  return (await response.json()) as AuditLogEntry[];
}
