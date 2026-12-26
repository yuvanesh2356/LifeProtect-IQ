from app.schemas.domain import ProtectionGapBreakdownItem, ProtectionGapInput, ProtectionGapResult

ASSESSMENT_DISCLAIMER = (
    "This is an illustrative educational estimate, not a financial recommendation "
    "or an official Human Life Value assessment."
)


def calculate_protection_gap(payload: ProtectionGapInput) -> ProtectionGapResult:
    """
    Transparent illustrative protection-gap calculation:
    Estimated Protection Need = (Annual Income * Replacement Years) + Outstanding Loans + Education Needs
    Estimated Protection Gap = max(0, Estimated Protection Need - Existing Coverage - Other Resources)
    """
    income_replacement_amount = round(payload.annual_income * payload.income_replacement_years, 2)
    estimated_need = round(
        income_replacement_amount + payload.outstanding_loans + payload.education_needs,
        2,
    )
    total_offsets = round(payload.existing_coverage + payload.other_resources, 2)
    estimated_gap = round(max(0.0, estimated_need - total_offsets), 2)

    breakdown = [
        ProtectionGapBreakdownItem(
            label="Income Replacement Requirement",
            amount=income_replacement_amount,
            category="need",
            description=(
                f"{payload.income_replacement_years} years of annual income "
                f"(₹{payload.annual_income:,.0f} × {payload.income_replacement_years})"
            ),
        ),
        ProtectionGapBreakdownItem(
            label="Outstanding Loans & Liabilities",
            amount=round(payload.outstanding_loans, 2),
            category="need",
            description="Home, vehicle, personal, or other active liabilities.",
        ),
        ProtectionGapBreakdownItem(
            label="Future Education & Family Goals",
            amount=round(payload.education_needs, 2),
            category="need",
            description="Estimated milestone funding for dependents.",
        ),
        ProtectionGapBreakdownItem(
            label="Existing Life Insurance Cover",
            amount=round(payload.existing_coverage, 2),
            category="offset",
            description="Current active life cover deducted from total need.",
        ),
        ProtectionGapBreakdownItem(
            label="Other Financial Resources",
            amount=round(payload.other_resources, 2),
            category="offset",
            description="Liquid savings or investments allocated toward family security.",
        ),
    ]

    if estimated_gap == 0:
        explanation = (
            f"Based on your illustrative inputs, your existing life cover and financial resources "
            f"(₹{total_offsets:,.0f}) meet or exceed your estimated protection need of ₹{estimated_need:,.0f}."
        )
    else:
        explanation = (
            f"Your estimated protection need is ₹{estimated_need:,.0f}, driven primarily by "
            f"{payload.income_replacement_years} years of income replacement for {payload.dependents_count} dependent(s). "
            f"After accounting for ₹{total_offsets:,.0f} in existing cover and resources, your illustrative "
            f"protection gap is ₹{estimated_gap:,.0f}."
        )

    return ProtectionGapResult(
        annual_income=payload.annual_income,
        age=payload.age,
        dependents_count=payload.dependents_count,
        income_replacement_years=payload.income_replacement_years,
        outstanding_loans=payload.outstanding_loans,
        education_needs=payload.education_needs,
        existing_coverage=payload.existing_coverage,
        other_resources=payload.other_resources,
        income_replacement_amount=income_replacement_amount,
        estimated_protection_need=estimated_need,
        estimated_protection_gap=estimated_gap,
        breakdown=breakdown,
        explanation=explanation,
        disclaimer=ASSESSMENT_DISCLAIMER,
    )
