import type {
  AssistanceRequest,
  DashboardSummary,
  DiscoverRequest,
  DiscoverResponse,
  LearnContent,
  PolicyDetailWithRisk,
  ProtectionGapInput,
  ProtectionGapResult,
  UserProfile,
} from "../types/api";

const rawApiBase =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "http://localhost:8000/api" : "");

if (!rawApiBase && import.meta.env.PROD) {
  console.error(
    "VITE_API_BASE_URL is not configured for production. Set it in Vercel Environment Variables."
  );
}

const API_BASE = rawApiBase.replace(/\/+$/, "");

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errBody = await response.json();
      if (typeof errBody?.detail === "string") {
        message = errBody.detail;
      } else if (Array.isArray(errBody?.detail) && errBody.detail[0]?.msg) {
        message = errBody.detail[0].msg;
      }
    } catch {
      // ignore JSON parse failure
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const api = {
  getDashboard: () => request<DashboardSummary>("/dashboard"),
  getProfile: () => request<UserProfile>("/profile"),
  updateProfile: (payload: Partial<UserProfile>) =>
    request<UserProfile>("/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  getLearnContent: (lang: "en" | "ta") => request<LearnContent>(`/learn?lang=${lang}`),
  getLatestAssessment: () => request<ProtectionGapResult | null>("/assess/latest"),
  calculateProtectionGap: (payload: ProtectionGapInput) =>
    request<ProtectionGapResult>("/assess/calculate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  discoverCategories: (payload: DiscoverRequest) =>
    request<DiscoverResponse>("/discover", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getPolicies: () => request<PolicyDetailWithRisk[]>("/policies"),
  getPolicyDetail: (policyId: number) => request<PolicyDetailWithRisk>(`/policies/${policyId}`),
  switchScenario: (scenario_key: "scenario_a" | "scenario_b" | "scenario_c") =>
    request<UserProfile>("/demo/scenario", {
      method: "POST",
      body: JSON.stringify({ scenario_key }),
    }),
  getActivePolicyPulse: () => request<PolicyDetailWithRisk>("/policypulse/active"),
  updateConsent: (consent_payment_difficulty: boolean, customer_difficulty_flagged?: boolean) =>
    request<PolicyDetailWithRisk>("/policypulse/consent", {
      method: "PUT",
      body: JSON.stringify({ consent_payment_difficulty, customer_difficulty_flagged }),
    }),
  listAssistanceRequests: () => request<AssistanceRequest[]>("/policypulse/assistance"),
  createAssistanceRequest: (payload: { policy_id: number; request_type: string; notes?: string }) =>
    request<AssistanceRequest>("/policypulse/assistance", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
