"""
Educational content for Module 1 (Learn): Life Insurance Awareness.
Supports English ('en') and Tamil ('ta') with neutral, non-promissory explanations.
"""

LEARN_CONTENT = {
    "en": {
        "language_label": "English",
        "disclaimer": (
            "Educational Overview: Actual policy features, eligibility, charges, and benefits "
            "depend strictly on the specific policy chosen and its official terms and conditions."
        ),
        "basics": [
            {
                "id": "what-is-life-insurance",
                "title": "What is Life Insurance?",
                "summary": "A financial contract that protects your family's income and goals if an unforeseen event occurs.",
                "details": (
                    "Life insurance is an agreement between a policyholder and an insurer. You pay regular "
                    "amounts called premiums, and in return, the insurer agrees to provide a financial payout "
                    "(called a benefit) to your chosen nominees or to you, depending on the policy's terms."
                ),
                "example": (
                    "Example: If a primary earner passes away during the policy term, a protection policy helps "
                    "the family cover daily expenses, rent, or children's schooling."
                ),
            },
            {
                "id": "why-important",
                "title": "Why is Life Insurance Important?",
                "summary": "It safeguards dependents from sudden loss of household income and unpaid liabilities.",
                "details": (
                    "Beyond emotional loss, the absence of an earning member can disrupt loan repayments, "
                    "education plans, and household stability. Life insurance acts as a structured financial buffer "
                    "so family goals stay on track."
                ),
                "example": (
                    "Example: A family with a ₹30 lakh home loan can ensure the loan does not become a burden "
                    "on dependents if adequate life cover is in place."
                ),
            },
            {
                "id": "who-needs-it",
                "title": "Who Needs Life Insurance?",
                "summary": "Anyone whose income, caregiving, or financial obligations support others.",
                "details": (
                    "Salaried professionals, self-employed earners, parents with young children, and individuals "
                    "supporting ageing parents or carrying joint loans typically benefit from evaluating their "
                    "protection needs early."
                ),
                "example": (
                    "Example: Even a young professional supporting retired parents may need basic cover so "
                    "parents remain financially secure."
                ),
            },
            {
                "id": "how-it-works",
                "title": "How Does Life Insurance Work?",
                "summary": "You choose a cover amount and term, pay premiums on schedule, and keep the policy active.",
                "details": (
                    "1) Assess your protection need. 2) Select a suitable policy category and coverage term. "
                    "3) Pay premiums on time (monthly, quarterly, or annually). 4) Keep nominee details updated "
                    "and avoid policy lapses so coverage remains active."
                ),
                "example": (
                    "Example: Paying premiums before the due date (or within the grace period) ensures uninterrupted "
                    "protection throughout the policy term."
                ),
            },
        ],
        "terms": [
            {
                "term": "Premium",
                "definition": "The regular amount (monthly, quarterly, half-yearly, or yearly) paid by the policyholder to keep the life insurance policy active.",
                "example": "Paying ₹1,200 per month or ₹14,000 per year for a protection plan.",
            },
            {
                "term": "Sum Assured",
                "definition": "The guaranteed base amount specified in the policy schedule, used to determine benefits as per policy terms.",
                "example": "A policy with a Sum Assured of ₹50,00,000.",
            },
            {
                "term": "Policy Term",
                "definition": "The total duration (in years) for which the life insurance coverage remains in force, subject to premium payments.",
                "example": "A 25-year policy term from age 30 to age 55.",
            },
            {
                "term": "Premium Payment Term",
                "definition": "The number of years during which you are required to pay premiums. It can be equal to or shorter than the Policy Term.",
                "example": "Paying premiums for 15 years on a 25-year policy.",
            },
            {
                "term": "Death Benefit",
                "definition": "The amount payable to the nominee/beneficiary if the life assured passes away during the active policy term, subject to policy terms.",
                "example": "Nominee receives the applicable payout to support household expenses.",
            },
            {
                "term": "Maturity Benefit",
                "definition": "The amount payable at the end of the policy term if the life assured survives the term, applicable only to plans that include a maturity component.",
                "example": "Savings-oriented or endowment policies may offer maturity payouts as per plan terms.",
            },
            {
                "term": "Riders",
                "definition": "Optional add-on benefits that can be attached to a base policy for specific needs, such as accidental cover or critical illness, usually at extra cost.",
                "example": "Adding an accidental death benefit rider to a base term plan.",
            },
            {
                "term": "Surrender Value",
                "definition": "The amount payable if a policyholder voluntarily exits a policy before maturity, applicable only to certain savings-linked plans after a minimum period.",
                "example": "Exiting an endowment policy in year 8 may return a percentage based on policy rules.",
            },
            {
                "term": "Grace Period",
                "definition": "An extra window (commonly 15 to 30 days depending on payment mode and policy terms) after the due date during which a missed premium can still be paid without losing continuity.",
                "example": "Paying an annual premium 12 days after the due date within a 30-day grace period.",
            },
            {
                "term": "Policy Lapse",
                "definition": "A state where a policy loses its active cover because premiums were not paid even after the grace period expired.",
                "example": "If a policy lapses, the family may lose active protection unless revived under insurer rules.",
            },
        ],
        "types": [
            {
                "name": "Term Insurance",
                "focus": "Pure Protection",
                "description": "Designed primarily to provide high life cover for a fixed period at relatively affordable premiums. Typically focuses on death benefit without a maturity payout (unless a specific variant applies).",
                "best_for": "Income replacement and covering loans or family responsibilities.",
            },
            {
                "name": "Savings-Oriented Life Insurance",
                "focus": "Protection + Disciplined Savings",
                "description": "Combines life cover with a structured savings component over the policy term. Benefits depend on the specific plan structure and declared bonuses or guaranteed additions.",
                "best_for": "Individuals seeking predictable, disciplined long-term goal saving alongside cover.",
            },
            {
                "name": "Endowment Plans",
                "focus": "Lump-Sum Milestone Planning",
                "description": "A type of savings-oriented plan that pays a lump sum either on maturity or upon an unfortunate event during the term, subject to policy conditions.",
                "best_for": "Medium-to-long-term milestones such as education or family events.",
            },
            {
                "name": "ULIPs (Unit Linked Insurance Plans)",
                "focus": "Protection + Market-Linked Growth",
                "description": "Part of the premium provides life cover while the remaining portion is invested in market-linked funds (equity, debt, or balanced). Returns are subject to market risks.",
                "best_for": "Long-term investors comfortable with market fluctuations and lock-in periods.",
            },
            {
                "name": "Retirement & Pension-Oriented Products",
                "focus": "Post-Retirement Income",
                "description": "Helps build a retirement corpus or convert savings into regular annuity payouts during retirement years, subject to plan rules.",
                "best_for": "Planning steady post-retirement cash flows.",
            },
        ],
        "faqs": [
            {
                "question": "Does every life insurance policy pay money back at maturity?",
                "answer": "No. Pure term insurance focuses on protection during the policy term and generally does not pay a maturity benefit unless a specific return-of-premium variant is chosen. Benefits always depend on the specific policy terms.",
            },
            {
                "question": "What happens if I miss one premium due date?",
                "answer": "Most policies provide a grace period (often 15–30 days depending on payment frequency and policy terms). Paying within the grace period keeps the policy active. Missing beyond the grace period can cause the policy to lapse.",
            },
            {
                "question": "Can I revive a lapsed policy?",
                "answer": "In many cases, insurers allow policy revival within a specified revival window, subject to paying overdue premiums, applicable charges, and underwriting/health requirements as per policy terms.",
            },
            {
                "question": "How often should I review my life insurance cover?",
                "answer": "It is good practice to review your protection gap whenever major life events occur—such as marriage, childbirth, taking a home loan, or a significant change in income.",
            },
        ],
    },
    "ta": {
        "language_label": "தமிழ் (Tamil)",
        "disclaimer": (
            "கல்வி நோக்கத்திற்கான தகவல்: உண்மையான பாலிசி நன்மைகள், தகுதி மற்றும் விதிமுறைகள் "
            "நீங்கள் தேர்ந்தெடுக்கும் குறிப்பிட்ட பாலிசியின் அதிகாரப்பூர்வ ஆவணங்களைப் பொறுத்தது."
        ),
        "basics": [
            {
                "id": "what-is-life-insurance",
                "title": "ஆயுள் காப்பீடு (Life Insurance) என்றால் என்ன?",
                "summary": "எதிர்பாராத நிகழ்வுகளின் போது உங்கள் குடும்பத்தின் வருமானத்தையும் இலக்குகளையும் பாதுகாக்கும் நிதி ஒப்பந்தம்.",
                "details": (
                    "ஆயுள் காப்பீடு என்பது பாலிசிதாரருக்கும் காப்பீட்டு நிறுவனத்திற்கும் இடையிலான ஒப்பந்தம். "
                    "நீங்கள் தவறாமல் பிரீமியம் செலுத்தும்போது, பாலிசி விதிமுறைகளின்படி உங்கள் குடும்பத்திற்கோ அல்லது உங்களுக்கோ நிதிப் பாதுகாப்பு வழங்கப்படுகிறது."
                ),
                "example": (
                    "உதாரணம்: குடும்பத்தின் முக்கிய வருமானம் ஈட்டுபவருக்கு எதிர்பாராத இழப்பு ஏற்பட்டால், குடும்பத்தின் அன்றாட செலவுகள் மற்றும் கல்வித் தேவைகளைச் சமாளிக்க இது உதவும்."
                ),
            },
            {
                "id": "why-important",
                "title": "ஆயுள் காப்பீடு ஏன் முக்கியம்?",
                "summary": "திடீர் வருமான இழப்பு மற்றும் கடன் சுமைகளிலிருந்து குடும்பத்தைப் பாதுகாக்கிறது.",
                "details": (
                    "வருமானம் ஈட்டுபவர் இல்லாத நிலையில் வீட்டுக் கடன், கல்விச் செலவுகள் மற்றும் குடும்ப நிதி நிலை பாதிக்கப்படலாம். "
                    "ஆயுள் காப்பீடு குடும்பத்திற்கு ஒரு பாதுகாப்பான நிதி அரணாக செயல்படுகிறது."
                ),
                "example": (
                    "உதாரணம்: ₹30 லட்சம் வீட்டுக் கடன் உள்ள குடும்பம், போதுமான காப்பீடு வைத்திருந்தால் கடன் சுமை குடும்பத்தை பாதிக்காது."
                ),
            },
            {
                "id": "who-needs-it",
                "title": "யாருக்கு ஆயுள் காப்பீடு தேவை?",
                "summary": "குடும்பத்தினர் அல்லது சார்புடையவர்களின் நிதித் தேவைகளைப் பூர்த்தி செய்யும் அனைவருக்கும்.",
                "details": (
                    "சம்பளம் பெறுபவர்கள், சுயதொழில் செய்பவர்கள், குழந்தைகள் உள்ள பெற்றோர் மற்றும் வயதான பெற்றோரைப் பராமரிப்பவர்கள் "
                    "தங்கள் பாதுகாப்புத் தேவையை முன்கூட்டியே மதிப்பீடு செய்வது சிறந்தது."
                ),
                "example": (
                    "உதாரணம்: ஓய்வு பெற்ற பெற்றோரைப் பராமரிக்கும் இளம் ஊழியருக்கும் அடிப்படை ஆயுள் காப்பீடு அவசியம்."
                ),
            },
            {
                "id": "how-it-works",
                "title": "ஆயுள் காப்பீடு எப்படி செயல்படுகிறது?",
                "summary": "காப்பீட்டுத் தொகை மற்றும் கால அளவைத் தேர்வு செய்து, பிரீமியத்தைத் தவறாமல் செலுத்த வேண்டும்.",
                "details": (
                    "1) உங்கள் பாதுகாப்புத் தேவையை மதிப்பிடுங்கள். 2) பொருத்தமான பாலிசி வகையைத் தேர்ந்தெடுக்கவும். "
                    "3) பிரீமியத்தைத் தவறாமல் செலுத்துங்கள். 4) நாமினி விவரங்களைப் புதுப்பித்து பாலிசி காலாவதியாகாமல் பார்த்துக்கொள்ளுங்கள்."
                ),
                "example": (
                    "உதாரணம்: நிலுவைத் தேதிக்குள் (அல்லது சலுகைக் காலத்திற்குள்) பிரீமியம் செலுத்தினால் பாதுகாப்பு தடையின்றி தொடரும்."
                ),
            },
        ],
        "terms": [
            {
                "term": "பிரீமியம் (Premium)",
                "definition": "பாலிசியை செயலில் வைத்திருக்க மாதந்தோறும், காலாண்டுக்கு அல்லது ஆண்டுதோறும் செலுத்தும் தொகை.",
                "example": "மாதம் ₹1,200 அல்லது ஆண்டு ₹14,000 செலுத்துவது.",
            },
            {
                "term": "உறுதி செய்யப்பட்ட தொகை (Sum Assured)",
                "definition": "பாலிசி விதிமுறைகளின்படி நன்மைகளைக் கணக்கிடப் பயன்படும் அடிப்படை உத்தரவாதத் தொகை.",
                "example": "₹50,00,000 Sum Assured கொண்ட பாலிசி.",
            },
            {
                "term": "பாலிசி காலம் (Policy Term)",
                "definition": "காப்பீட்டுப் பாதுகாப்பு செல்லுபடியாகும் மொத்த ஆண்டுகள்.",
                "example": "30 வயது முதல் 55 வயது வரை 25 ஆண்டுகள்.",
            },
            {
                "term": "பிரீமியம் செலுத்தும் காலம் (Premium Payment Term)",
                "definition": "நீங்கள் பிரீமியம் செலுத்த வேண்டிய ஆண்டுகளின் எண்ணிக்கை.",
                "example": "25 ஆண்டு பாலிசிக்கு 15 ஆண்டுகள் மட்டும் பிரீமியம் செலுத்துவது.",
            },
            {
                "term": "இறப்பு நன்மை (Death Benefit)",
                "definition": "பாலிசி காலத்தில் காப்பீடு பெற்றவர் உயிரிழந்தால் நாமினிக்கு வழங்கப்படும் தொகை (விதிமுறைகளுக்கு உட்பட்டது).",
                "example": "குடும்ப செலவுகளுக்காக நாமினிக்கு வழங்கப்படும் பாதுகாப்புத் தொகை.",
            },
            {
                "term": "முதிர்வு நன்மை (Maturity Benefit)",
                "definition": "பாலிசி காலம் முடியும் வரை உயிருடன் இருந்தால், முதிர்வு நன்மை கொண்ட திட்டங்களில் வழங்கப்படும் தொகை.",
                "example": "சேமிப்பு சார்ந்த பாலிசிகளில் கால முடிவில் கிடைக்கும் தொகை.",
            },
            {
                "term": "ரைடர்கள் (Riders)",
                "definition": "அடிப்படை பாலிசியுடன் கூடுதல் கட்டணத்தில் சேர்க்கப்படும் விருப்பப் பாதுகாப்பு நன்மைகள்.",
                "example": "விபத்து பாதுகாப்பு ரைடர் சேர்ப்பது.",
            },
            {
                "term": "சரண்டர் மதிப்பு (Surrender Value)",
                "definition": "குறிப்பிட்ட சேமிப்பு பாலிசிகளை முதிர்வுக்கு முன் நிறுத்தினால் விதிமுறைகளின்படி கிடைக்கும் தொகை.",
                "example": "8-வது ஆண்டில் சேமிப்பு பாலிசியை முடித்தால் கிடைக்கும் மதிப்பு.",
            },
            {
                "term": "சலுகைக் காலம் (Grace Period)",
                "definition": "பிரீமியம் செலுத்த வேண்டிய தேதி முடிந்த பிறகும், பாலிசி காலாவதியாகாமல் செலுத்த வழங்கப்படும் கூடுதல் நாட்கள் (பொதுவாக 15–30 நாட்கள்).",
                "example": "ஆண்டு பிரீமியத்தை நிலுவைத் தேதிக்கு 12 நாட்கள் கழித்து செலுத்துவது.",
            },
            {
                "term": "பாலிசி காலாவதி (Policy Lapse)",
                "definition": "சலுகைக் காலத்திற்குப் பிறகும் பிரீமியம் செலுத்தாததால் பாலிசி பாதுகாப்பு நிறுத்தப்படும் நிலை.",
                "example": "பாலிசி காலாவதியானால் குடும்பத்தின் செயலில் உள்ள பாதுகாப்பு இழக்கப்படலாம்.",
            },
        ],
        "types": [
            {
                "name": "டெர்ம் இன்சூரன்ஸ் (Term Insurance)",
                "focus": "முழுமையான பாதுகாப்பு",
                "description": "குறைந்த பிரீமியத்தில் அதிக ஆயுள் பாதுகாப்பு வழங்க வடிவமைக்கப்பட்டது. பொதுவாக முதிர்வுத் தொகை இருக்காது.",
                "best_for": "வருமான மாற்று மற்றும் கடன் பாதுகாப்பிற்கு.",
            },
            {
                "name": "சேமிப்பு சார்ந்த ஆயுள் காப்பீடு (Savings-Oriented Plans)",
                "focus": "பாதுகாப்பு + சேமிப்பு",
                "description": "ஆயுள் பாதுகாப்புடன் நீண்ட கால சேமிப்பையும் இணைக்கிறது.",
                "best_for": "திட்டமிட்ட நீண்ட கால நிதி இலக்குகளுக்கு.",
            },
            {
                "name": "எண்டோவ்மென்ட் திட்டங்கள் (Endowment Plans)",
                "focus": "குறிப்பிட்ட கால இலக்குகள்",
                "description": "முதிர்வின்போதோ அல்லது எதிர்பாராத நிகழ்வின்போதோ ஒரு மொத்தத் தொகையை வழங்கும் சேமிப்புத் திட்டம்.",
                "best_for": "குழந்தைகள் கல்வி போன்ற குடும்ப இலக்குகளுக்கு.",
            },
            {
                "name": "யூலிப் திட்டங்கள் (ULIPs)",
                "focus": "பாதுகாப்பு + சந்தை சார்ந்த வளர்ச்சி",
                "description": "பிரீமியத்தின் ஒரு பகுதி காப்பீட்டிற்கும், மற்றொரு பகுதி பங்கு/கடன் சந்தை நிதிகளிலும் முதலீடு செய்யப்படுகிறது.",
                "best_for": "நீண்ட கால முதலீட்டாளர்களுக்கு (சந்தை அபாயத்திற்கு உட்பட்டது).",
            },
            {
                "name": "ஓய்வூதியத் திட்டங்கள் (Retirement & Pension Plans)",
                "focus": "ஓய்வுக்கால வருமானம்",
                "description": "ஓய்வுக்குப் பிறகு நிலையான வருமானம் பெற உதவும் திட்டங்கள்.",
                "best_for": "ஓய்வுக்கால நிதி சுதந்திரத்திற்கு.",
            },
        ],
        "faqs": [
            {
                "question": "எல்லா ஆயுள் காப்பீட்டு பாலிசிகளிலும் முதிர்வுப் பணம் கிடைக்குமா?",
                "answer": "இல்லை. சுத்தமான டெர்ம் இன்சூரன்ஸ் பாதுகாப்புக்காக மட்டுமே; அதில் முதிர்வுப் பணம் பொதுவாக இருக்காது. நன்மைகள் பாலிசி விதிமுறைகளைப் பொறுத்தது.",
            },
            {
                "question": "ஒரு பிரீமியம் தேதியைத் தவறவிட்டால் என்ன ஆகும்?",
                "answer": "பெரும்பாலான பாலிசிகளில் 15 முதல் 30 நாட்கள் வரை சலுகைக் காலம் (Grace Period) இருக்கும். அதற்குள் செலுத்தினால் பாலிசி தொடரும்.",
            },
            {
                "question": "காலாவதியான பாலிசியை மீண்டும் தொடங்க முடியுமா?",
                "answer": "ஆம், காப்பீட்டு நிறுவனத்தின் விதிமுறைகளுக்கு உட்பட்டு நிலுவைத் தொகை மற்றும் தேவையான ஆவணங்களுடன் புதுப்பிக்க முடியும்.",
            },
            {
                "question": "எத்தனை முறை என் காப்பீட்டை மறுஆய்வு செய்ய வேண்டும்?",
                "answer": "திருமணம், குழந்தை பிறப்பு, வீட்டுக் கடன் அல்லது வருமான உயர்வு போன்ற முக்கிய வாழ்க்கை மாற்றங்களின் போது மறுஆய்வு செய்வது நல்லது.",
            },
        ],
    },
}
