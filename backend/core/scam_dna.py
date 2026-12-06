# OWNER: Kishan Sah
# GitHub: https://github.com/Kishan-shah12
"""
FraudFlare AI — Scam DNA Engine
Derives explainable psychological & tactical attack breakdown from existing
URL, Sender, Intent, and UPI agent results plus exact supporting text from
the submitted message. Zero extra LLM calls. Never fabricates evidence.
"""

import re
from typing import List, Optional
from shared.models import (
    AgentStatusEnum,
    DetectedIntentEnum,
    IntentAgentResult,
    ScamDnaResult,
    ScamDnaSequence,
    ScamDnaTactic,
    ScanRequest,
    SenderAgentResult,
    UpiAgentResult,
    UrlAgentResult,
)


def _find_exact_snippet(content: str, patterns: List[str]) -> Optional[str]:
    """Return the exact substring from content matching any pattern, or None."""
    if not content:
        return None
    for pat in patterns:
        m = re.search(pat, content, re.IGNORECASE)
        if m:
            # Expand slightly to include surrounding phrase up to sentence boundary, max 120 chars
            start = max(0, content.rfind(".", 0, m.start()) + 1)
            end = content.find(".", m.end())
            if end == -1:
                end = len(content)
            else:
                end += 1
            snippet = content[start:end].strip()
            if len(snippet) > 140:
                snippet = m.group(0).strip()
            return snippet
    return None


def build_scam_dna(
    req: ScanRequest,
    url_r: UrlAgentResult,
    sender_r: SenderAgentResult,
    intent_r: IntentAgentResult,
    upi_r: Optional[UpiAgentResult] = None,
    overall_score: int = 0,
) -> ScamDnaResult:
    """
    Build Scam DNA strictly from actual agent findings and exact message text.
    Only includes tactics supported by actual scan evidence.
    """
    content = req.content or ""
    tactics: List[ScamDnaTactic] = []

    url_flags = " ".join(url_r.flags or []).upper() if url_r.status == AgentStatusEnum.SUCCESS else ""
    sender_flags = " ".join(sender_r.flags or []).upper() if sender_r.status == AgentStatusEnum.SUCCESS else ""
    intent_flags = " ".join(intent_r.flags or []).upper() if intent_r.status == AgentStatusEnum.SUCCESS else ""
    intent_tactics = " ".join(intent_r.manipulation_tactics or []).upper() if intent_r.status == AgentStatusEnum.SUCCESS else ""
    all_signals = f"{url_flags} {sender_flags} {intent_flags} {intent_tactics}"

    # 1. Authority impersonation
    auth_snippet = _find_exact_snippet(
        content,
        [
            r"\b(?:sbi|hdfc|icici|axis|kotak|pnb|rbi|npci|paytm|phonepe|gpay|amazon|flipkart|electricity|bescom|msedcl|tata\s*power|police|cbi|ncb|customs|income\s*tax|trai|uidai|aadhaar|government|govt|bank)\b",
        ],
    )
    has_auth_signal = (
        bool(sender_r.brand_claimed)
        or bool(url_r.target_brand)
        or "IMPERSONATION" in all_signals
        or "CLAIMED_ON_PERSONAL_GSM" in all_signals
        or "SPOOFED" in all_signals
        or (auth_snippet is not None and overall_score >= 25)
    )
    if has_auth_signal and (auth_snippet or sender_r.brand_claimed or url_r.target_brand):
        claimed = sender_r.brand_claimed or url_r.target_brand or "an official institution"
        tactics.append(
            ScamDnaTactic(
                id="authority_impersonation",
                tactic="Authority Impersonation",
                supporting_text=auth_snippet or f"Sender/URL references {claimed}",
                why_suspicious=(
                    f"The message claims or implies association with {claimed}, "
                    "but the sender or domain is not independently verified as an official channel."
                ),
                what_to_do_instead=(
                    "Contact the organization only through its official website, app, or the customer care number on your bank card/bill."
                ),
            )
        )

    # 2. Fear manipulation
    fear_snippet = _find_exact_snippet(
        content,
        [
            r"\b(?:suspend(?:ed)?|block(?:ed)?|deactivat(?:e|ed)|froze?n?|disconnect(?:ed)?|arrest|warrant|legal\s+action|penalty|fine|seize|court|cbi|police)\b",
        ],
    )
    has_fear_signal = (
        fear_snippet is not None
        and (
            "FEAR" in all_signals
            or "THREAT" in all_signals
            or "EXTORTION" in all_signals
            or "DISCONNECT" in all_signals
            or intent_r.detected_intent in (DetectedIntentEnum.PANIC_URGENCY, DetectedIntentEnum.FINANCIAL_EXTORTION, DetectedIntentEnum.KYC_VERIFICATION)
            or intent_r.risk_score >= 40
        )
    )
    if has_fear_signal and fear_snippet:
        tactics.append(
            ScamDnaTactic(
                id="fear_manipulation",
                tactic="Fear Manipulation",
                supporting_text=fear_snippet,
                why_suspicious=(
                    "Threatening account suspension, service disconnection, or legal trouble is a classic psychological tactic to make victims panic and act without thinking."
                ),
                what_to_do_instead=(
                    "Pause and verify independently. Official agencies and banks do not resolve legal or account issues via threatening SMS/WhatsApp links."
                ),
            )
        )

    # 3. Artificial urgency
    urgency_snippet = _find_exact_snippet(
        content,
        [
            r"\b(?:immediately|urgent(?:ly)?|today|tonight|within\s+\d+\s*(?:hours?|hrs?|minutes?|mins?)|last\s+chance|right\s+now|expire|expiring|act\s+now)\b",
        ],
    )
    has_urgency_signal = (
        urgency_snippet is not None
        and (
            "URGENCY" in all_signals
            or "TIME_PRESSURE" in all_signals
            or intent_r.detected_intent in (DetectedIntentEnum.PANIC_URGENCY, DetectedIntentEnum.KYC_VERIFICATION, DetectedIntentEnum.OTP_HARVEST)
            or intent_r.risk_score >= 35
        )
    )
    if has_urgency_signal and urgency_snippet:
        tactics.append(
            ScamDnaTactic(
                id="artificial_urgency",
                tactic="Artificial Urgency",
                supporting_text=urgency_snippet,
                why_suspicious=(
                    "Artificial deadlines pressure you into acting before you have time to check with family, your bank, or official support."
                ),
                what_to_do_instead=(
                    "Ignore countdowns or 'today only' ultimatums. Take time to verify through an official app or branch."
                ),
            )
        )

    # 4. Financial temptation
    tempt_snippet = _find_exact_snippet(
        content,
        [
            r"(?:₹|rs\.?|inr|\$)\s*\d[\d,]*(?:\s*(?:per\s+day|daily|weekly|monthly|lakh|crore|guaranteed|bonus|prize|reward|cashback|profit|return))?",
            r"\b(?:earn\s+(?:₹|rs\.?|inr)?\s*\d+|guaranteed\s+job|work\s+from\s+home|lottery|jackpot|won\s+(?:a\s+)?prize|double\s+your\s+money|high\s+returns?)\b",
        ],
    )
    has_tempt_signal = (
        tempt_snippet is not None
        and (
            "LOTTERY" in all_signals
            or "REWARD" in all_signals
            or "JOB" in all_signals
            or "TEMPTATION" in all_signals
            or intent_r.detected_intent == DetectedIntentEnum.LOTTERY_REWARD
            or intent_r.risk_score >= 35
        )
    )
    if has_tempt_signal and tempt_snippet:
        tactics.append(
            ScamDnaTactic(
                id="financial_temptation",
                tactic="Financial Temptation",
                supporting_text=tempt_snippet,
                why_suspicious=(
                    "Unrealistic daily income, guaranteed jobs, or unexpected prizes are used to lower skepticism and lure victims into paying fees or sharing data."
                ),
                what_to_do_instead=(
                    "Be skeptical of guaranteed high returns or easy daily income. Never pay to get a job or claim a prize."
                ),
            )
        )

    # 5. Credential harvesting
    cred_snippet = _find_exact_snippet(
        content,
        [
            r"\b(?:share\s+(?:the\s+)?otp|enter\s+(?:your\s+)?otp|otp|kyc|password|pin|cvv|aadhaar|pan\s+card|netbanking|verify\s+account|update\s+kyc)\b",
        ],
    )
    # Note: Do not flag benign transactional "Do not share OTP" advisories as credential harvesting
    is_anti_phishing_advisory = bool(re.search(r"do\s+not\s+share\s+(?:this\s+)?otp|never\s+share\s+otp", content, re.IGNORECASE))
    has_cred_signal = (
        cred_snippet is not None
        and not is_anti_phishing_advisory
        and (
            "OTP" in all_signals
            or "CREDENTIAL" in all_signals
            or "KYC" in all_signals
            or "HARVEST" in all_signals
            or intent_r.detected_intent in (DetectedIntentEnum.OTP_HARVEST, DetectedIntentEnum.KYC_VERIFICATION)
            or (url_r.status == AgentStatusEnum.SUCCESS and url_r.risk_score >= 50)
            or intent_r.risk_score >= 40
        )
    )
    if has_cred_signal and cred_snippet:
        tactics.append(
            ScamDnaTactic(
                id="credential_harvesting",
                tactic="Credential Harvesting",
                supporting_text=cred_snippet,
                why_suspicious=(
                    "Legitimate banks and services never ask you to share OTPs, PINs, passwords, or complete KYC through unverified links or phone calls."
                ),
                what_to_do_instead=(
                    "Never enter OTPs, PINs, or Aadhaar/PAN details on links received via SMS or WhatsApp."
                ),
            )
        )

    # 6. Payment manipulation
    pay_snippet = _find_exact_snippet(
        content,
        [
            r"\b(?:pay\s+(?:₹|rs\.?|inr)?\s*\d+|registration\s+fee|processing\s+fee|advance\s+fee|scan\s+(?:the\s+)?qr|transfer\s+(?:money|amount)|send\s+(?:₹|rs\.?|inr)|upi\s+pin|pending\s+bill|pay\s+the\s+pending)\b",
        ],
    )
    has_pay_signal = (
        pay_snippet is not None
        and (
            (upi_r is not None and upi_r.status == AgentStatusEnum.SUCCESS and upi_r.risk_score >= 30)
            or "PAYMENT" in all_signals
            or "ADVANCE_FEE" in all_signals
            or "EXTORTION" in all_signals
            or "QR" in all_signals
            or intent_r.risk_score >= 40
        )
    )
    if has_pay_signal and pay_snippet:
        tactics.append(
            ScamDnaTactic(
                id="payment_manipulation",
                tactic="Payment Manipulation",
                supporting_text=pay_snippet,
                why_suspicious=(
                    "Demanding an advance/registration fee, urgent bill settlement, or QR/UPI approval is how scammers extract irreversible funds."
                ),
                what_to_do_instead=(
                    "Never pay registration fees for jobs/prizes or scan QR codes to 'receive' money. Verify bills only in official apps."
                ),
            )
        )

    # Build Attack Sequence only if at least one tactic or elevated risk is detected
    sequence: Optional[ScamDnaSequence] = None
    if tactics or overall_score >= 25:
        claim_parts = []
        if sender_r.brand_claimed:
            claim_parts.append(f"Claims to be {sender_r.brand_claimed}")
        elif url_r.target_brand:
            claim_parts.append(f"Mimics {url_r.target_brand}")
        elif any(t.id == "financial_temptation" for t in tactics):
            claim_parts.append("Promises guaranteed income, prize, or financial offer")
        else:
            claim_parts.append("Unverified message or request")

        pressure_tactics = [t.tactic for t in tactics if t.id in ("fear_manipulation", "artificial_urgency", "financial_temptation")]
        pressure_text = ", ".join(pressure_tactics) if pressure_tactics else "Requests user attention without independent verification"

        action_parts = []
        if url_r.url_analyzed:
            action_parts.append(f"Open link ({url_r.url_analyzed})")
        if any(t.id == "credential_harvesting" for t in tactics):
            action_parts.append("Share OTP / KYC / credentials")
        if any(t.id == "payment_manipulation" for t in tactics):
            action_parts.append("Transfer money / pay fee")
        if not action_parts:
            action_parts.append("Respond or engage with the sender")

        loss_parts = []
        if any(t.id in ("credential_harvesting", "authority_impersonation") for t in tactics):
            loss_parts.append("Account takeover & identity theft")
        if any(t.id in ("payment_manipulation", "financial_temptation") for t in tactics):
            loss_parts.append("Irreversible financial loss")
        if not loss_parts:
            loss_parts.append("Potential phishing exposure or data compromise")

        sequence = ScamDnaSequence(
            attack_claim=" · ".join(claim_parts),
            psychological_pressure=pressure_text,
            requested_action=" / ".join(action_parts),
            potential_victim_loss=" & ".join(loss_parts),
        )

    if tactics:
        summary = f"Detected {len(tactics)} social-engineering tactic(s): {', '.join(t.tactic for t in tactics)}."
    elif overall_score >= 25:
        summary = "Suspicious indicators detected, though specific psychological coercion phrases were limited."
    else:
        summary = "No social-engineering manipulation tactics detected in the submitted text."

    return ScamDnaResult(
        detected_tactics=tactics,
        attack_sequence=sequence,
        summary=summary,
    )
