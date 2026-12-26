from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(180), nullable=False, unique=True)
    phone = Column(String(30), nullable=False)
    age = Column(Integer, nullable=False, default=34)
    annual_income = Column(Float, nullable=False, default=1200000.0)
    dependents_count = Column(Integer, nullable=False, default=2)
    preferred_language = Column(String(10), nullable=False, default="en")
    active_scenario_key = Column(String(30), nullable=False, default="scenario_b")

    # Notification & Consent preferences
    notification_email = Column(Boolean, nullable=False, default=True)
    notification_sms = Column(Boolean, nullable=False, default=True)
    notification_whatsapp = Column(Boolean, nullable=False, default=False)
    consent_payment_difficulty = Column(Boolean, nullable=False, default=True)
    consent_updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    assessments = relationship("ProtectionAssessment", back_populates="user", cascade="all, delete-orphan")
    policies = relationship("Policy", back_populates="user", cascade="all, delete-orphan")
    assistance_requests = relationship("AssistanceRequest", back_populates="user", cascade="all, delete-orphan")
    activities = relationship("ActivityLog", back_populates="user", cascade="all, delete-orphan")


class ProtectionAssessment(Base):
    __tablename__ = "protection_assessments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=False)
    annual_income = Column(Float, nullable=False)
    age = Column(Integer, nullable=False)
    dependents_count = Column(Integer, nullable=False)
    income_replacement_years = Column(Integer, nullable=False)
    outstanding_loans = Column(Float, nullable=False, default=0.0)
    education_needs = Column(Float, nullable=False, default=0.0)
    existing_coverage = Column(Float, nullable=False, default=0.0)
    other_resources = Column(Float, nullable=False, default=0.0)

    income_replacement_amount = Column(Float, nullable=False)
    estimated_protection_need = Column(Float, nullable=False)
    estimated_protection_gap = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    user = relationship("UserProfile", back_populates="assessments")


class Policy(Base):
    __tablename__ = "policies"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=False)
    scenario_key = Column(String(30), nullable=False, index=True)
    scenario_label = Column(String(80), nullable=False)
    policy_ref = Column(String(50), nullable=False, unique=True)
    policy_category = Column(String(120), nullable=False)
    coverage_amount = Column(Float, nullable=False)
    premium_amount = Column(Float, nullable=False)
    payment_frequency = Column(String(30), nullable=False)
    status = Column(String(40), nullable=False)
    next_due_date = Column(String(20), nullable=False)
    days_until_due = Column(Integer, nullable=False, default=15)
    grace_period_days = Column(Integer, nullable=False, default=30)
    days_past_due = Column(Integer, nullable=False, default=0)
    missed_payments_count = Column(Integer, nullable=False, default=0)
    delayed_payments_count = Column(Integer, nullable=False, default=0)
    customer_difficulty_flagged = Column(Boolean, nullable=False, default=False)
    policy_term_years = Column(Integer, nullable=False, default=25)
    premium_payment_term_years = Column(Integer, nullable=False, default=20)
    summary = Column(Text, nullable=False)

    user = relationship("UserProfile", back_populates="policies")
    payments = relationship("PolicyPayment", back_populates="policy", cascade="all, delete-orphan")
    assistance_requests = relationship("AssistanceRequest", back_populates="policy", cascade="all, delete-orphan")


class PolicyPayment(Base):
    __tablename__ = "policy_payments"

    id = Column(Integer, primary_key=True, index=True)
    policy_id = Column(Integer, ForeignKey("policies.id"), nullable=False)
    due_date = Column(String(20), nullable=False)
    paid_date = Column(String(20), nullable=True)
    amount = Column(Float, nullable=False)
    status = Column(String(30), nullable=False)

    policy = relationship("Policy", back_populates="payments")


class AssistanceRequest(Base):
    __tablename__ = "assistance_requests"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=False)
    policy_id = Column(Integer, ForeignKey("policies.id"), nullable=False)
    request_type = Column(String(80), nullable=False)
    notes = Column(Text, nullable=True)
    status = Column(String(40), nullable=False, default="Submitted")
    created_at = Column(DateTime(timezone=True), default=utc_now)

    user = relationship("UserProfile", back_populates="assistance_requests")
    policy = relationship("Policy", back_populates="assistance_requests")


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=False)
    title = Column(String(120), nullable=False)
    description = Column(String(255), nullable=False)
    category = Column(String(40), nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    user = relationship("UserProfile", back_populates="activities")
