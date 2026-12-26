from typing import List
from app.schemas.domain import DiscoverRequest, DiscoverResponse, ProductCategoryOut

DISCOVER_DISCLAIMER = (
    "Illustrative Categories Only: LifeProtect IQ does not provide official insurance recommendations. "
    "Final product suitability, premiums, and benefits must be validated with an authorised SBI Life "
    "advisor and official policy documents."
)

ILLUSTRATIVE_CATEGORIES = [
    {
        "id": "pure-term-protection",
        "name": "Pure Term Protection Category (Illustrative)",
        "category_type": "term",
        "tagline": "High life cover focused on income replacement & liabilities",
        "illustrative_purpose": (
            "Designed to bridge large protection gaps affordably so dependents can maintain "
            "their lifestyle and repay loans if the primary earner is no longer around."
        ),
        "affordability_note": "Typically the most cost-efficient way to secure high Sum Assured per rupee of premium.",
        "key_features": [
            "High coverage-to-premium ratio (illustrative)",
            "Flexible policy term options aligned with working years",
            "Optional riders such as accidental or critical illness cover (subject to terms)",
        ],
        "considerations": [
            "Standard term plans focus on protection rather than maturity returns",
            "Medical and income underwriting applies per insurer guidelines",
        ],
    },
    {
        "id": "savings-endowment",
        "name": "Savings & Endowment Category (Illustrative)",
        "category_type": "savings",
        "tagline": "Life cover paired with disciplined milestone savings",
        "illustrative_purpose": (
            "Combines life protection with structured long-term savings for predictable family "
            "milestones such as higher education or home down-payments."
        ),
        "affordability_note": "Higher premium per lakh of cover compared to pure term plans due to the savings component.",
        "key_features": [
            "Dual benefit of life cover and maturity component (subject to policy terms)",
            "Disciplined regular saving habit",
            "Potential bonuses or guaranteed additions depending on plan structure",
        ],
        "considerations": [
            "Verify whether the protection cover alone is sufficient for your protection gap",
            "Review lock-in and surrender rules before committing",
        ],
    },
    {
        "id": "ulip-wealth",
        "name": "Unit Linked Insurance Category (ULIP – Illustrative)",
        "category_type": "ulip",
        "tagline": "Long-term market-linked wealth building with life cover",
        "illustrative_purpose": (
            "Splits premium between life insurance cover and market-linked fund choices "
            "(equity, debt, balanced) for long-horizon goals."
        ),
        "affordability_note": "Suited for medium-to-higher budgets with a 10+ year investment horizon.",
        "key_features": [
            "Choice of fund allocation and switching options (as per plan terms)",
            "Life cover throughout the policy term",
            "Long-term compounding potential subject to market performance",
        ],
        "considerations": [
            "Investment risk is borne by the policyholder; returns are not guaranteed",
            "Subject to applicable lock-in periods and fund charges",
        ],
    },
    {
        "id": "retirement-pension",
        "name": "Retirement & Annuity Category (Illustrative)",
        "category_type": "retirement",
        "tagline": "Building a post-retirement income stream",
        "illustrative_purpose": (
            "Helps accumulate a retirement corpus or convert savings into regular pension payouts "
            "for financial independence in later years."
        ),
        "affordability_note": "Flexible contribution levels depending on target retirement age and corpus.",
        "key_features": [
            "Structured accumulation or immediate/deferred annuity options",
            "Predictable post-retirement cash flow planning",
            "Spouse/nominee options depending on annuity variant",
        ],
        "considerations": [
            "Best paired with term cover if you still have active dependents and loans",
            "Annuity rates and tax rules depend on prevailing terms",
        ],
    },
]


def discover_product_categories(req: DiscoverRequest) -> DiscoverResponse:
    """Filter and rank illustrative product categories with transparent reasoning."""
    results: List[ProductCategoryOut] = []

    for cat in ILLUSTRATIVE_CATEGORIES:
        if req.preferred_category != "all" and cat["category_type"] != req.preferred_category:
            continue

        # Determine transparent suitability match & why_relevant
        if cat["category_type"] == "term":
            if req.estimated_protection_gap >= 2_500_000 or req.dependents_count > 0 or req.primary_goal == "family_protection":
                match = "Strong Educational Match"
                why = (
                    f"With an illustrative protection gap of ₹{req.estimated_protection_gap:,.0f} and "
                    f"{req.dependents_count} dependent(s), a pure protection category is typically prioritized "
                    "for closing large coverage gaps within a controlled budget."
                )
            else:
                match = "Relevant Option"
                why = "Useful baseline protection if you want dedicated low-cost life cover."
        elif cat["category_type"] == "savings":
            if req.primary_goal in ("child_education", "disciplined_savings"):
                match = "Strong Educational Match"
                why = (
                    "Aligns with goal-oriented milestone planning where disciplined savings alongside "
                    "basic life cover is preferred."
                )
            else:
                match = "Moderate Match"
                why = "Consider after ensuring core income-replacement cover is adequately addressed."
        elif cat["category_type"] == "ulip":
            if req.primary_goal == "wealth_creation" and req.age <= 48 and req.budget_range in ("medium", "high"):
                match = "Strong Educational Match"
                why = (
                    f"At age {req.age} with a long-term wealth goal and {req.budget_range} budget flexibility, "
                    "market-linked insurance categories are often explored for 10+ year horizons."
                )
            else:
                match = "Exploratory Option"
                why = "Requires comfort with market fluctuations and a multi-year lock-in horizon."
        else:  # retirement
            if req.primary_goal == "retirement" or req.age >= 40:
                match = "Strong Educational Match"
                why = (
                    "Relevant for structuring long-term retirement income alongside existing protection."
                )
            else:
                match = "Future Planning Option"
                why = "Can be explored once immediate family protection needs are covered."

        results.append(
            ProductCategoryOut(
                id=cat["id"],
                name=cat["name"],
                category_type=cat["category_type"],
                tagline=cat["tagline"],
                illustrative_purpose=cat["illustrative_purpose"],
                why_relevant=why,
                affordability_note=cat["affordability_note"],
                key_features=cat["key_features"],
                considerations=cat["considerations"],
                suitability_match=match,
            )
        )

    return DiscoverResponse(categories=results, disclaimer=DISCOVER_DISCLAIMER)
