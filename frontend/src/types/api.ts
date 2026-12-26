export interface UserProfile {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  age: number;
  annual_income: number;
  dependents_count: number;
  preferred_language: "en" | "ta";
  active_scenario_key: "scenario_a" | "scenario_b" | "scenario_c";
  notification_email: boolean;
  notification_sms: boolean;
  notification_whatsapp: boolean;
  consent_payment_difficulty: boolean;
  consent_updated_at?: string;
}

export interface ProtectionGapInput {
  annual_income: number;
  age: number;
  dependents_count: number;
  income_replacement_years: number;
  outstanding_loans: number;
  education_needs: number;
  existing_coverage: number;
  other_resources: number;
}

export interface ProtectionGapBreakdownItem {
  label: string;
  amount: number;
  category: "need" | "offset";
  description: string;
}

export interface ProtectionGapResult extends ProtectionGapInput {
  id?: number;
  income_replacement_amount: number;
  estimated_protection_need: number;
  estimated_protection_gap: number;
  breakdown: ProtectionGapBreakdownItem[];
  explanation: string;
  disclaimer: string;
  created_at?: string;
}

export interface LearnContent {
  language_label: string;
  disclaimer: string;
  basics: Array<{
    id: string;
    title: string;
    summary: string;
    details: string;
    example: string;
  }>;
  terms: Array<{
    term: string;
    definition: string;
    example: string;
  }>;
  types: Array<{
    name: string;
    focus: string;
    description: string;
    best_for: string;
  }>;
  faqs: Array<{
    question: string;
    answer: string;
  }>;
}

export interface DiscoverRequest {
  estimated_protection_gap: number;
  age: number;
  budget_range: string;
  dependents_count: number;
  primary_goal: string;
  preferred_category: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  category_type: string;
  tagline: string;
  illustrative_purpose: string;
  why_relevant: string;
  affordability_note: string;
  key_features: string[];
  considerations: string[];
  suitability_match: string;
}

export interface DiscoverResponse {
  categories: ProductCategory[];
  disclaimer: string;
}

export interface PolicyPayment {
  id: number;
  due_date: string;
  paid_date?: string | null;
  amount: number;
  status: string;
}

export interface RiskSignal {
  code: string;
  label: string;
  points: number;
  severity: "low" | "medium" | "high";
  explanation: string;
}

export interface PolicyRiskAssessment {
  policy_id: number;
  policy_ref: string;
  risk_category: "Healthy / On Track" | "Needs Attention" | "High Continuity Risk" | string;
  risk_score: number;
  max_score: number;
  signals: RiskSignal[];
  plain_language_explanation: string;
  suggested_next_steps: string[];
  consequence_awareness: string;
  coverage_at_risk: number;
  prototype_notice: string;
}

export interface Policy {
  id: number;
  scenario_key: "scenario_a" | "scenario_b" | "scenario_c";
  scenario_label: string;
  policy_ref: string;
  policy_category: string;
  coverage_amount: number;
  premium_amount: number;
  payment_frequency: string;
  status: string;
  next_due_date: string;
  days_until_due: number;
  grace_period_days: number;
  days_past_due: number;
  missed_payments_count: number;
  delayed_payments_count: number;
  customer_difficulty_flagged: boolean;
  policy_term_years: number;
  premium_payment_term_years: number;
  summary: string;
  payments: PolicyPayment[];
}

export interface PolicyDetailWithRisk {
  policy: Policy;
  risk: PolicyRiskAssessment;
}

export interface AssistanceRequest {
  id: number;
  policy_id: number;
  request_type: string;
  notes?: string | null;
  status: string;
  created_at: string;
}

export interface ActivityLog {
  id: number;
  title: string;
  description: string;
  category: string;
  created_at: string;
}

export interface DashboardSummary {
  user: UserProfile;
  latest_assessment?: ProtectionGapResult | null;
  active_policy?: Policy | null;
  active_policy_risk?: PolicyRiskAssessment | null;
  total_policies_count: number;
  recent_activities: ActivityLog[];
  demo_banner: string;
}
