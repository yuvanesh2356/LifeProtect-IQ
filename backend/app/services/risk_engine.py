from typing import List
from app.models.entities import Policy
from app.schemas.domain import PolicyRiskAssessment, RiskSignal

# Configurable rules-based prototype thresholds
RISK_RULES_CONFIG = {
    "missed_payment_points": 25,
    "missed_payment_cap": 50,
    "delayed_payment_points": 10,
    "delayed_payment_cap": 20,
    "past_due_points": 20,
    "upcoming_due_soon_days": 10,
    "upcoming_due_soon_points": 10,
    "customer_difficulty_points": 20,
    "high_risk_threshold": 55,
    "attention_threshold": 25,
}

PROTOTYPE_NOTICE = (
    "Illustrative prototype rules-based continuity score using synthetic data. "
    "Not a production insurer predictive model or an official policy status determination."
)


def evaluate_policy_risk(policy: Policy, consent_enabled: bool) -> PolicyRiskAssessment:
    """
    Transparent, explainable rules-based prototype continuity risk engine.
    Every point in the score is directly attributable to a visible signal.
    """
    signals: List[RiskSignal] = []
    score = 0

    if policy.missed_payments_count > 0:
        pts = min(
            policy.missed_payments_count * RISK_RULES_CONFIG["missed_payment_points"],
            RISK_RULES_CONFIG["missed_payment_cap"],
        )
        score += pts
        signals.append(
            RiskSignal(
                code="MISSED_PREMIUMS",
                label=f"{policy.missed_payments_count} missed premium payment(s)",
                points=pts,
                severity="high" if policy.missed_payments_count >= 2 else "medium",
                explanation=(
                    f"Synthetic payment history shows {policy.missed_payments_count} missed installment(s), "
                    "which increases the likelihood of entering or exhausting the grace period."
                ),
            )
        )

    if policy.days_past_due > 0:
        pts = RISK_RULES_CONFIG["past_due_points"]
        score += pts
        signals.append(
            RiskSignal(
                code="DAYS_PAST_DUE",
                label=f"{policy.days_past_due} days past due date (within {policy.grace_period_days}-day grace window)",
                points=pts,
                severity="high" if policy.days_past_due >= 15 else "medium",
                explanation=(
                    f"The latest premium is {policy.days_past_due} days past its scheduled due date. "
                    f"Illustrative grace period is {policy.grace_period_days} days."
                ),
            )
        )
    elif 0 <= policy.days_until_due <= RISK_RULES_CONFIG["upcoming_due_soon_days"]:
        pts = RISK_RULES_CONFIG["upcoming_due_soon_points"]
        score += pts
        signals.append(
            RiskSignal(
                code="UPCOMING_DUE_SOON",
                label=f"Upcoming premium due in {policy.days_until_due} day(s)",
                points=pts,
                severity="low",
                explanation=(
                    f"Your next synthetic premium of ₹{policy.premium_amount:,.0f} is due on {policy.next_due_date}."
                ),
            )
        )

    if policy.delayed_payments_count > 0:
        pts = min(
            policy.delayed_payments_count * RISK_RULES_CONFIG["delayed_payment_points"],
            RISK_RULES_CONFIG["delayed_payment_cap"],
        )
        score += pts
        signals.append(
            RiskSignal(
                code="DELAYED_PATTERN",
                label=f"{policy.delayed_payments_count} delayed payment(s) in recent history",
                points=pts,
                severity="medium",
                explanation=(
                    "Repeated payments made after the due date indicate potential cash-flow timing friction."
                ),
            )
        )

    if consent_enabled and policy.customer_difficulty_flagged:
        pts = RISK_RULES_CONFIG["customer_difficulty_points"]
        score += pts
        signals.append(
            RiskSignal(
                code="CUSTOMER_DIFFICULTY_SIGNAL",
                label="Voluntary payment-difficulty signal shared (Consent ON)",
                points=pts,
                severity="medium",
                explanation=(
                    "You opted in to share that you are experiencing temporary payment difficulty, "
                    "allowing PolicyPulse to prioritize servicing and assistance options."
                ),
            )
        )

    score = min(100, score)

    if score >= RISK_RULES_CONFIG["high_risk_threshold"]:
        risk_category = "High Continuity Risk"
        plain_explanation = (
            "Multiple continuity signals are active on this synthetic policy, including missed or overdue "
            "premiums. Without timely action within applicable policy terms, the policy could be at risk of lapsing."
        )
        next_steps = [
            "Review the grace period timeline and policy terms immediately.",
            "Explore available servicing or payment flexibility options (subject to policy terms and insurer approval).",
            "Request a callback from an authorised advisor for personalised continuity guidance.",
        ]
    elif score >= RISK_RULES_CONFIG["attention_threshold"]:
        risk_category = "Needs Attention"
        plain_explanation = (
            "One or more early continuity signals were detected (such as a missed or delayed payment pattern). "
            "Taking proactive steps now helps keep your family's protection uninterrupted."
        )
        next_steps = [
            "Set a timely premium payment reminder before the next due date.",
            "Review your payment frequency options in policy servicing guidance.",
            "Optional: Share payment-difficulty context via Consent Controls if you need tailored support.",
        ]
    else:
        risk_category = "Healthy / On Track"
        plain_explanation = (
            "Your synthetic premium payments are up to date with no concerning continuity signals. "
            "Your policy protection remains on track."
        )
        next_steps = [
            "Keep your contact details updated for timely renewal reminders.",
            "Review your coverage annually in the Assess module as life milestones evolve.",
        ]

    if not signals:
        signals.append(
            RiskSignal(
                code="ON_TRACK",
                label="Consistent on-time payment history",
                points=0,
                severity="low",
                explanation="All recent synthetic installments were paid on or before the due date.",
            )
        )

    coverage_lakhs = policy.coverage_amount / 100_000
    consequence_awareness = (
        f"If this policy lapses, the family may lose the protection associated with its "
        f"₹{coverage_lakhs:,.1f} lakh cover (₹{policy.coverage_amount:,.0f}), subject to the policy's terms and conditions."
    )

    return PolicyRiskAssessment(
        policy_id=policy.id,
        policy_ref=policy.policy_ref,
        risk_category=risk_category,
        risk_score=score,
        max_score=100,
        signals=signals,
        plain_language_explanation=plain_explanation,
        suggested_next_steps=next_steps,
        consequence_awareness=consequence_awareness,
        coverage_at_risk=policy.coverage_amount,
        prototype_notice=PROTOTYPE_NOTICE,
    )
