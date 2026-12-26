from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.models.entities import (
    ActivityLog,
    Policy,
    PolicyPayment,
    ProtectionAssessment,
    UserProfile,
)
from app.schemas.domain import ProtectionGapInput
from app.services.calculator import calculate_protection_gap


def seed_database(db: Session) -> None:
    """Idempotently populate synthetic demo data for LifeProtect IQ."""
    existing_user = db.query(UserProfile).first()
    if existing_user:
        return

    user = UserProfile(
        full_name="Yuvanesh",
        email="yuvanesh.demo@lifeprotectiq.in",
        phone="+91 98400 00000",
        age=32,
        annual_income=1_200_000.0,
        dependents_count=2,
        preferred_language="en",
        active_scenario_key="scenario_b",
        notification_email=True,
        notification_sms=True,
        notification_whatsapp=False,
        consent_payment_difficulty=True,
    )
    db.add(user)
    db.flush()

    # Seed initial illustrative protection assessment
    initial_input = ProtectionGapInput(
        annual_income=1_200_000.0,
        age=32,
        dependents_count=2,
        income_replacement_years=12,
        outstanding_loans=1_500_000.0,
        education_needs=1_000_000.0,
        existing_coverage=3_500_000.0,
        other_resources=500_000.0,
    )
    calc = calculate_protection_gap(initial_input)
    assessment = ProtectionAssessment(
        user_id=user.id,
        annual_income=calc.annual_income,
        age=calc.age,
        dependents_count=calc.dependents_count,
        income_replacement_years=calc.income_replacement_years,
        outstanding_loans=calc.outstanding_loans,
        education_needs=calc.education_needs,
        existing_coverage=calc.existing_coverage,
        other_resources=calc.other_resources,
        income_replacement_amount=calc.income_replacement_amount,
        estimated_protection_need=calc.estimated_protection_need,
        estimated_protection_gap=calc.estimated_protection_gap,
    )
    db.add(assessment)

    # Scenario A: Healthy Policy
    policy_a = Policy(
        user_id=user.id,
        scenario_key="scenario_a",
        scenario_label="Scenario A – Healthy Policy",
        policy_ref="SYN-LPIQ-2026-A101",
        policy_category="Pure Term Protection Category (Illustrative)",
        coverage_amount=5_000_000.0,
        premium_amount=14_500.0,
        payment_frequency="Annual",
        status="Active – On Track",
        next_due_date="2027-01-24",
        days_until_due=29,
        grace_period_days=30,
        days_past_due=0,
        missed_payments_count=0,
        delayed_payments_count=0,
        customer_difficulty_flagged=False,
        policy_term_years=25,
        premium_payment_term_years=20,
        summary="Synthetic Scenario A: All recent premiums paid on time with healthy continuity.",
    )
    db.add(policy_a)
    db.flush()
    db.add_all(
        [
            PolicyPayment(policy_id=policy_a.id, due_date="2024-01-24", paid_date="2024-01-20", amount=14_500.0, status="Paid On Time"),
            PolicyPayment(policy_id=policy_a.id, due_date="2025-01-24", paid_date="2025-01-21", amount=14_500.0, status="Paid On Time"),
            PolicyPayment(policy_id=policy_a.id, due_date="2026-01-24", paid_date="2026-01-22", amount=14_500.0, status="Paid On Time"),
            PolicyPayment(policy_id=policy_a.id, due_date="2027-01-24", paid_date=None, amount=14_500.0, status="Upcoming"),
        ]
    )

    # Scenario B: Needs Attention
    policy_b = Policy(
        user_id=user.id,
        scenario_key="scenario_b",
        scenario_label="Scenario B – Needs Attention",
        policy_ref="SYN-LPIQ-2026-B204",
        policy_category="Savings & Endowment Category (Illustrative)",
        coverage_amount=3_500_000.0,
        premium_amount=28_000.0,
        payment_frequency="Semi-Annual",
        status="Active – Needs Attention",
        next_due_date="2027-01-02",
        days_until_due=7,
        grace_period_days=30,
        days_past_due=0,
        missed_payments_count=1,
        delayed_payments_count=1,
        customer_difficulty_flagged=False,
        policy_term_years=20,
        premium_payment_term_years=15,
        summary="Synthetic Scenario B: Early continuity warning due to a prior missed installment and upcoming due date.",
    )
    db.add(policy_b)
    db.flush()
    db.add_all(
        [
            PolicyPayment(policy_id=policy_b.id, due_date="2025-07-02", paid_date="2025-07-01", amount=28_000.0, status="Paid On Time"),
            PolicyPayment(policy_id=policy_b.id, due_date="2026-01-02", paid_date=None, amount=28_000.0, status="Missed"),
            PolicyPayment(policy_id=policy_b.id, due_date="2026-07-02", paid_date="2026-07-14", amount=28_000.0, status="Delayed"),
            PolicyPayment(policy_id=policy_b.id, due_date="2027-01-02", paid_date=None, amount=28_000.0, status="Upcoming"),
        ]
    )

    # Scenario C: High Continuity Risk
    policy_c = Policy(
        user_id=user.id,
        scenario_key="scenario_c",
        scenario_label="Scenario C – High Continuity Risk",
        policy_ref="SYN-LPIQ-2026-C309",
        policy_category="Pure Term Protection Category (Illustrative)",
        coverage_amount=3_500_000.0,
        premium_amount=16_200.0,
        payment_frequency="Quarterly",
        status="Grace Period – High Risk",
        next_due_date="2026-12-07",
        days_until_due=0,
        grace_period_days=30,
        days_past_due=19,
        missed_payments_count=2,
        delayed_payments_count=2,
        customer_difficulty_flagged=True,
        policy_term_years=25,
        premium_payment_term_years=25,
        summary="Synthetic Scenario C: Multiple missed/delayed signals and currently 19 days past due within grace window.",
    )
    db.add(policy_c)
    db.flush()
    db.add_all(
        [
            PolicyPayment(policy_id=policy_c.id, due_date="2026-03-07", paid_date="2026-03-19", amount=16_200.0, status="Delayed"),
            PolicyPayment(policy_id=policy_c.id, due_date="2026-06-07", paid_date=None, amount=16_200.0, status="Missed"),
            PolicyPayment(policy_id=policy_c.id, due_date="2026-09-07", paid_date="2026-09-21", amount=16_200.0, status="Delayed"),
            PolicyPayment(policy_id=policy_c.id, due_date="2026-12-07", paid_date=None, amount=16_200.0, status="Missed"),
        ]
    )

    # Seed recent activity
    db.add_all(
        [
            ActivityLog(
                user_id=user.id,
                title="Protection Gap Estimate Saved",
                description="Calculated illustrative protection need of ₹1.69 Cr with ₹1.29 Cr gap.",
                category="assess",
            ),
            ActivityLog(
                user_id=user.id,
                title="PolicyPulse Continuity Check",
                description="Reviewed Scenario B (SYN-LPIQ-2026-B204) upcoming premium due in 7 days.",
                category="policypulse",
            ),
            ActivityLog(
                user_id=user.id,
                title="Consent Preferences Updated",
                description="Payment-difficulty assistance consent is currently enabled.",
                category="consent",
            ),
        ]
    )

    try:
        db.commit()
    except IntegrityError:
        # Another worker seeded concurrently
        db.rollback()
