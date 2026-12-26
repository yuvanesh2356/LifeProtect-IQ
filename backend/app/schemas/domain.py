from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field


class UserProfileOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: str
    age: int
    annual_income: float
    dependents_count: int
    preferred_language: str
    active_scenario_key: str
    notification_email: bool
    notification_sms: bool
    notification_whatsapp: bool
    consent_payment_difficulty: bool
    consent_updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    phone: Optional[str] = Field(default=None, min_length=7, max_length=30)
    age: Optional[int] = Field(default=None, ge=18, le=85)
    annual_income: Optional[float] = Field(default=None, ge=0)
    dependents_count: Optional[int] = Field(default=None, ge=0, le=20)
    preferred_language: Optional[str] = Field(default=None, pattern="^(en|ta)$")
    notification_email: Optional[bool] = None
    notification_sms: Optional[bool] = None
    notification_whatsapp: Optional[bool] = None


class ConsentUpdate(BaseModel):
    consent_payment_difficulty: bool
    customer_difficulty_flagged: Optional[bool] = None


class ScenarioSwitchRequest(BaseModel):
    scenario_key: str = Field(..., pattern="^(scenario_a|scenario_b|scenario_c)$")


class ProtectionGapInput(BaseModel):
    annual_income: float = Field(..., ge=0, le=100_000_000)
    age: int = Field(..., ge=18, le=80)
    dependents_count: int = Field(..., ge=0, le=20)
    income_replacement_years: int = Field(..., ge=1, le=40)
    outstanding_loans: float = Field(default=0.0, ge=0)
    education_needs: float = Field(default=0.0, ge=0)
    existing_coverage: float = Field(default=0.0, ge=0)
    other_resources: float = Field(default=0.0, ge=0)


class ProtectionGapBreakdownItem(BaseModel):
    label: str
    amount: float
    category: str
    description: str


class ProtectionGapResult(BaseModel):
    id: Optional[int] = None
    annual_income: float
    age: int
    dependents_count: int
    income_replacement_years: int
    outstanding_loans: float
    education_needs: float
    existing_coverage: float
    other_resources: float
    income_replacement_amount: float
    estimated_protection_need: float
    estimated_protection_gap: float
    breakdown: List[ProtectionGapBreakdownItem]
    explanation: str
    disclaimer: str
    created_at: Optional[datetime] = None


class DiscoverRequest(BaseModel):
    estimated_protection_gap: float = Field(..., ge=0)
    age: int = Field(..., ge=18, le=80)
    budget_range: str = Field(..., min_length=1)
    dependents_count: int = Field(..., ge=0, le=20)
    primary_goal: str = Field(..., min_length=1)
    preferred_category: str = Field(default="all")


class ProductCategoryOut(BaseModel):
    id: str
    name: str
    category_type: str
    tagline: str
    illustrative_purpose: str
    why_relevant: str
    affordability_note: str
    key_features: List[str]
    considerations: List[str]
    suitability_match: str


class DiscoverResponse(BaseModel):
    categories: List[ProductCategoryOut]
    disclaimer: str


class PolicyPaymentOut(BaseModel):
    id: int
    due_date: str
    paid_date: Optional[str] = None
    amount: float
    status: str

    model_config = {"from_attributes": True}


class RiskSignal(BaseModel):
    code: str
    label: str
    points: int
    severity: str
    explanation: str


class PolicyRiskAssessment(BaseModel):
    policy_id: int
    policy_ref: str
    risk_category: str
    risk_score: int
    max_score: int
    signals: List[RiskSignal]
    plain_language_explanation: str
    suggested_next_steps: List[str]
    consequence_awareness: str
    coverage_at_risk: float
    prototype_notice: str


class PolicyOut(BaseModel):
    id: int
    scenario_key: str
    scenario_label: str
    policy_ref: str
    policy_category: str
    coverage_amount: float
    premium_amount: float
    payment_frequency: str
    status: str
    next_due_date: str
    days_until_due: int
    grace_period_days: int
    days_past_due: int
    missed_payments_count: int
    delayed_payments_count: int
    customer_difficulty_flagged: bool
    policy_term_years: int
    premium_payment_term_years: int
    summary: str
    payments: List[PolicyPaymentOut] = []

    model_config = {"from_attributes": True}


class PolicyDetailWithRisk(BaseModel):
    policy: PolicyOut
    risk: PolicyRiskAssessment


class AssistanceRequestCreate(BaseModel):
    policy_id: int
    request_type: str = Field(..., min_length=2, max_length=80)
    notes: Optional[str] = Field(default=None, max_length=500)


class AssistanceRequestOut(BaseModel):
    id: int
    policy_id: int
    request_type: str
    notes: Optional[str] = None
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ActivityLogOut(BaseModel):
    id: int
    title: str
    description: str
    category: str
    created_at: datetime

    model_config = {"from_attributes": True}


class DashboardSummaryOut(BaseModel):
    user: UserProfileOut
    latest_assessment: Optional[ProtectionGapResult] = None
    active_policy: Optional[PolicyOut] = None
    active_policy_risk: Optional[PolicyRiskAssessment] = None
    total_policies_count: int
    recent_activities: List[ActivityLogOut]
    demo_banner: str
