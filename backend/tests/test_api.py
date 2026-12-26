import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import Base, get_db
from app.main import app
from app.services.seed_data import seed_database

TEST_DATABASE_URL = "sqlite:///./test_lifeprotect_iq.db"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(scope="module", autouse=True)
def setup_test_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield
    Base.metadata.drop_all(bind=engine)


client = TestClient(app)


def test_health_check():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert "DEMO MODE" in data["mode"]


def test_dashboard_summary():
    res = client.get("/api/dashboard")
    assert res.status_code == 200
    data = res.json()
    assert data["user"]["full_name"] == "Yuvanesh"
    assert data["total_policies_count"] == 3
    assert data["latest_assessment"] is not None
    assert data["active_policy"] is not None


def test_learn_english_and_tamil():
    res_en = client.get("/api/learn?lang=en")
    assert res_en.status_code == 200
    assert len(res_en.json()["terms"]) == 10

    res_ta = client.get("/api/learn?lang=ta")
    assert res_ta.status_code == 200
    assert len(res_ta.json()["terms"]) == 10


def test_protection_gap_calculator_and_floor():
    payload = {
        "annual_income": 1000000,
        "age": 30,
        "dependents_count": 2,
        "income_replacement_years": 10,
        "outstanding_loans": 500000,
        "education_needs": 500000,
        "existing_coverage": 2000000,
        "other_resources": 0,
    }
    res = client.post("/api/assess/calculate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["estimated_protection_need"] == 11000000
    assert data["estimated_protection_gap"] == 9000000
    assert "educational estimate" in data["disclaimer"].lower()

    # Over-insured case should floor gap at 0, never negative
    over_insured = {**payload, "existing_coverage": 20000000}
    res2 = client.post("/api/assess/calculate", json=over_insured)
    assert res2.status_code == 200
    assert res2.json()["estimated_protection_gap"] == 0

    # Invalid negative income should fail validation
    invalid = {**payload, "annual_income": -500}
    res3 = client.post("/api/assess/calculate", json=invalid)
    assert res3.status_code == 422


def test_discover_categories():
    res = client.post(
        "/api/discover",
        json={
            "estimated_protection_gap": 5000000,
            "age": 32,
            "budget_range": "medium",
            "dependents_count": 2,
            "primary_goal": "family_protection",
            "preferred_category": "all",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert len(data["categories"]) == 4
    assert "official insurance recommendations" in data["disclaimer"].lower()


def test_policypulse_scenarios_and_consent_persistence():
    # Scenario A: Healthy
    res_a = client.post("/api/demo/scenario", json={"scenario_key": "scenario_a"})
    assert res_a.status_code == 200
    active_a = client.get("/api/policypulse/active").json()
    assert active_a["risk"]["risk_category"] == "Healthy / On Track"
    assert active_a["risk"]["risk_score"] < 25

    # Scenario B: Needs Attention
    res_b = client.post("/api/demo/scenario", json={"scenario_key": "scenario_b"})
    assert res_b.status_code == 200
    active_b = client.get("/api/policypulse/active").json()
    assert active_b["risk"]["risk_category"] == "Needs Attention"

    # Scenario C: High Continuity Risk
    res_c = client.post("/api/demo/scenario", json={"scenario_key": "scenario_c"})
    assert res_c.status_code == 200
    active_c = client.get("/api/policypulse/active").json()
    assert active_c["risk"]["risk_category"] == "High Continuity Risk"
    score_with_consent = active_c["risk"]["risk_score"]

    # Withdraw consent -> customer difficulty signal must drop out of score
    consent_off = client.put(
        "/api/policypulse/consent",
        json={"consent_payment_difficulty": False},
    )
    assert consent_off.status_code == 200
    score_without_consent = consent_off.json()["risk"]["risk_score"]
    assert score_without_consent < score_with_consent

    # Re-enable consent + flag difficulty
    consent_on = client.put(
        "/api/policypulse/consent",
        json={"consent_payment_difficulty": True, "customer_difficulty_flagged": True},
    )
    assert consent_on.status_code == 200
    assert consent_on.json()["risk"]["risk_score"] == score_with_consent

    # Assistance request
    assist = client.post(
        "/api/policypulse/assistance",
        json={
            "policy_id": active_c["policy"]["id"],
            "request_type": "Talk to an authorised advisor",
            "notes": "Need guidance on grace period options.",
        },
    )
    assert assist.status_code == 200
    assert assist.json()["status"] == "Submitted"


def test_profile_update():
    res = client.put(
        "/api/profile",
        json={"preferred_language": "ta", "notification_whatsapp": True},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["preferred_language"] == "ta"
    assert data["notification_whatsapp"] is True

    # Reset back to English for demo default
    client.put("/api/profile", json={"preferred_language": "en"})
