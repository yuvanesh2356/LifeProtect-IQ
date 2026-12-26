from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import (
    ActivityLog,
    AssistanceRequest,
    Policy,
    ProtectionAssessment,
    UserProfile,
)
from app.schemas.domain import (
    ActivityLogOut,
    AssistanceRequestCreate,
    AssistanceRequestOut,
    ConsentUpdate,
    DashboardSummaryOut,
    DiscoverRequest,
    DiscoverResponse,
    PolicyDetailWithRisk,
    PolicyOut,
    ProtectionGapInput,
    ProtectionGapResult,
    ScenarioSwitchRequest,
    UserProfileOut,
    UserProfileUpdate,
)
from app.services.calculator import calculate_protection_gap
from app.services.discover_service import discover_product_categories
from app.services.learn_content import LEARN_CONTENT
from app.services.risk_engine import evaluate_policy_risk

router = APIRouter(prefix="/api", tags=["LifeProtect IQ"])


def _get_demo_user(db: Session) -> UserProfile:
    user = db.query(UserProfile).first()
    if not user:
        raise HTTPException(status_code=404, detail="Demo user profile not initialized.")
    return user


def _assessment_to_result(a: ProtectionAssessment) -> ProtectionGapResult:
    inp = ProtectionGapInput(
        annual_income=a.annual_income,
        age=a.age,
        dependents_count=a.dependents_count,
        income_replacement_years=a.income_replacement_years,
        outstanding_loans=a.outstanding_loans,
        education_needs=a.education_needs,
        existing_coverage=a.existing_coverage,
        other_resources=a.other_resources,
    )
    res = calculate_protection_gap(inp)
    res.id = a.id
    res.created_at = a.created_at
    return res


@router.get("/health")
def health_check():
    return {"status": "ok", "service": "LifeProtect IQ API", "mode": "DEMO MODE – SYNTHETIC DATA"}


@router.get("/dashboard", response_model=DashboardSummaryOut)
def get_dashboard_summary(db: Session = Depends(get_db)):
    user = _get_demo_user(db)
    latest_assessment = (
        db.query(ProtectionAssessment)
        .filter(ProtectionAssessment.user_id == user.id)
        .order_by(ProtectionAssessment.id.desc())
        .first()
    )
    active_policy = (
        db.query(Policy)
        .filter(Policy.user_id == user.id, Policy.scenario_key == user.active_scenario_key)
        .first()
    )
    if not active_policy:
        active_policy = db.query(Policy).filter(Policy.user_id == user.id).first()

    active_risk = (
        evaluate_policy_risk(active_policy, user.consent_payment_difficulty)
        if active_policy
        else None
    )
    total_policies = db.query(Policy).filter(Policy.user_id == user.id).count()
    activities = (
        db.query(ActivityLog)
        .filter(ActivityLog.user_id == user.id)
        .order_by(ActivityLog.id.desc())
        .limit(6)
        .all()
    )

    return DashboardSummaryOut(
        user=UserProfileOut.model_validate(user),
        latest_assessment=_assessment_to_result(latest_assessment) if latest_assessment else None,
        active_policy=PolicyOut.model_validate(active_policy) if active_policy else None,
        active_policy_risk=active_risk,
        total_policies_count=total_policies,
        recent_activities=[ActivityLogOut.model_validate(act) for act in activities],
        demo_banner="DEMO MODE – SYNTHETIC DATA",
    )


@router.get("/profile", response_model=UserProfileOut)
def get_profile(db: Session = Depends(get_db)):
    return _get_demo_user(db)


@router.put("/profile", response_model=UserProfileOut)
def update_profile(payload: UserProfileUpdate, db: Session = Depends(get_db)):
    user = _get_demo_user(db)
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(user, field, value)

    db.add(
        ActivityLog(
            user_id=user.id,
            title="Profile Preferences Updated",
            description="Updated personal profile and communication preferences.",
            category="profile",
        )
    )
    db.commit()
    db.refresh(user)
    return user


@router.get("/learn")
def get_learn_content(lang: str = Query(default="en", pattern="^(en|ta)$")):
    return LEARN_CONTENT.get(lang, LEARN_CONTENT["en"])


@router.get("/assess/latest", response_model=Optional[ProtectionGapResult])
def get_latest_assessment(db: Session = Depends(get_db)):
    user = _get_demo_user(db)
    latest = (
        db.query(ProtectionAssessment)
        .filter(ProtectionAssessment.user_id == user.id)
        .order_by(ProtectionAssessment.id.desc())
        .first()
    )
    return _assessment_to_result(latest) if latest else None


@router.post("/assess/calculate", response_model=ProtectionGapResult)
def create_assessment(payload: ProtectionGapInput, db: Session = Depends(get_db)):
    user = _get_demo_user(db)
    result = calculate_protection_gap(payload)

    record = ProtectionAssessment(
        user_id=user.id,
        annual_income=result.annual_income,
        age=result.age,
        dependents_count=result.dependents_count,
        income_replacement_years=result.income_replacement_years,
        outstanding_loans=result.outstanding_loans,
        education_needs=result.education_needs,
        existing_coverage=result.existing_coverage,
        other_resources=result.other_resources,
        income_replacement_amount=result.income_replacement_amount,
        estimated_protection_need=result.estimated_protection_need,
        estimated_protection_gap=result.estimated_protection_gap,
    )
    db.add(record)
    db.add(
        ActivityLog(
            user_id=user.id,
            title="Protection Gap Recalculated",
            description=(
                f"Estimated need ₹{result.estimated_protection_need:,.0f}; "
                f"illustrative gap ₹{result.estimated_protection_gap:,.0f}."
            ),
            category="assess",
        )
    )
    db.commit()
    db.refresh(record)

    result.id = record.id
    result.created_at = record.created_at
    return result


@router.post("/discover", response_model=DiscoverResponse)
def discover_categories(payload: DiscoverRequest):
    return discover_product_categories(payload)


@router.get("/policies", response_model=List[PolicyDetailWithRisk])
def list_policies(db: Session = Depends(get_db)):
    user = _get_demo_user(db)
    policies = db.query(Policy).filter(Policy.user_id == user.id).order_by(Policy.id.asc()).all()
    return [
        PolicyDetailWithRisk(
            policy=PolicyOut.model_validate(p),
            risk=evaluate_policy_risk(p, user.consent_payment_difficulty),
        )
        for p in policies
    ]


@router.get("/policies/{policy_id}", response_model=PolicyDetailWithRisk)
def get_policy_detail(policy_id: int, db: Session = Depends(get_db)):
    user = _get_demo_user(db)
    policy = db.query(Policy).filter(Policy.id == policy_id, Policy.user_id == user.id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Synthetic policy not found.")
    return PolicyDetailWithRisk(
        policy=PolicyOut.model_validate(policy),
        risk=evaluate_policy_risk(policy, user.consent_payment_difficulty),
    )


@router.post("/demo/scenario", response_model=UserProfileOut)
def switch_demo_scenario(payload: ScenarioSwitchRequest, db: Session = Depends(get_db)):
    user = _get_demo_user(db)
    target = (
        db.query(Policy)
        .filter(Policy.user_id == user.id, Policy.scenario_key == payload.scenario_key)
        .first()
    )
    if not target:
        raise HTTPException(status_code=404, detail="Requested demo scenario not found.")

    user.active_scenario_key = payload.scenario_key
    db.add(
        ActivityLog(
            user_id=user.id,
            title="Demo Scenario Switched",
            description=f"Switched active view to {target.scenario_label} ({target.policy_ref}).",
            category="policypulse",
        )
    )
    db.commit()
    db.refresh(user)
    return user


@router.get("/policypulse/active", response_model=PolicyDetailWithRisk)
def get_active_policypulse(db: Session = Depends(get_db)):
    user = _get_demo_user(db)
    policy = (
        db.query(Policy)
        .filter(Policy.user_id == user.id, Policy.scenario_key == user.active_scenario_key)
        .first()
    )
    if not policy:
        raise HTTPException(status_code=404, detail="Active scenario policy not found.")

    return PolicyDetailWithRisk(
        policy=PolicyOut.model_validate(policy),
        risk=evaluate_policy_risk(policy, user.consent_payment_difficulty),
    )


@router.put("/policypulse/consent", response_model=PolicyDetailWithRisk)
def update_policypulse_consent(payload: ConsentUpdate, db: Session = Depends(get_db)):
    user = _get_demo_user(db)
    user.consent_payment_difficulty = payload.consent_payment_difficulty
    user.consent_updated_at = datetime.now(timezone.utc)

    policy = (
        db.query(Policy)
        .filter(Policy.user_id == user.id, Policy.scenario_key == user.active_scenario_key)
        .first()
    )
    if not policy:
        raise HTTPException(status_code=404, detail="Active scenario policy not found.")

    if payload.customer_difficulty_flagged is not None:
        policy.customer_difficulty_flagged = (
            payload.customer_difficulty_flagged if payload.consent_payment_difficulty else False
        )
    elif not payload.consent_payment_difficulty:
        policy.customer_difficulty_flagged = False

    state_text = "enabled" if payload.consent_payment_difficulty else "withdrawn"
    db.add(
        ActivityLog(
            user_id=user.id,
            title="Consent Preference Saved",
            description=f"Payment-difficulty assistance consent {state_text} for {policy.policy_ref}.",
            category="consent",
        )
    )
    db.commit()
    db.refresh(policy)

    return PolicyDetailWithRisk(
        policy=PolicyOut.model_validate(policy),
        risk=evaluate_policy_risk(policy, user.consent_payment_difficulty),
    )


@router.get("/policypulse/assistance", response_model=List[AssistanceRequestOut])
def list_assistance_requests(db: Session = Depends(get_db)):
    user = _get_demo_user(db)
    return (
        db.query(AssistanceRequest)
        .filter(AssistanceRequest.user_id == user.id)
        .order_by(AssistanceRequest.id.desc())
        .all()
    )


@router.post("/policypulse/assistance", response_model=AssistanceRequestOut)
def create_assistance_request(payload: AssistanceRequestCreate, db: Session = Depends(get_db)):
    user = _get_demo_user(db)
    policy = db.query(Policy).filter(Policy.id == payload.policy_id, Policy.user_id == user.id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found.")

    req = AssistanceRequest(
        user_id=user.id,
        policy_id=policy.id,
        request_type=payload.request_type,
        notes=payload.notes,
        status="Submitted",
    )
    db.add(req)
    db.add(
        ActivityLog(
            user_id=user.id,
            title="Assistance Action Selected",
            description=f"Requested '{payload.request_type}' for {policy.policy_ref}.",
            category="assistance",
        )
    )
    db.commit()
    db.refresh(req)
    return req
