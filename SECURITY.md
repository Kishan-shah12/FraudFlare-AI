<div align="center">

# 🔒 Security Policy — FraudFlare AI

### **Zero-Trust by Design · Privacy-First · Fail-Secure**

[![Security](https://img.shields.io/badge/Security-Privacy--First-10B981?style=for-the-badge&logo=shield&logoColor=white)](SECURITY.md)
[![PII Masking](https://img.shields.io/badge/PII_Masking-Enabled-06B6D4?style=for-the-badge)](backend/core/db_logger.py)
[![Rate Limiting](https://img.shields.io/badge/Rate_Limiting-SlowAPI-3B82F6?style=for-the-badge)](backend/core/limiter.py)

*How FraudFlare AI protects users, isolates untrusted scam inputs, and handles vulnerability reports.*

</div>

---

## 🛡️ Security Architecture at a Glance

FraudFlare AI analyzes untrusted, potentially malicious messages and URLs. Our security model ensures that **scanning a scam never puts the user or the platform at risk**:

| Security Layer | Protection Implemented | Where It Lives |
| :--- | :--- | :--- |
| **🚫 No Auto-Fetching of Scam URLs** | Suspicious URLs submitted by users are **never** automatically visited or fetched by the scanner | [`backend/agents/url_agent.py`](backend/agents/url_agent.py) |
| **🙈 Automatic PII & OTP Redaction** | Indian phone numbers, OTP codes, and 16-digit / last-4 card numbers are masked before audit storage | [`backend/core/db_logger.py`](backend/core/db_logger.py) |
| **🔐 Production Zero-Content Mode** | When `PRODUCTION_MODE=true`, raw message text is omitted from audit logs (only SHA-256 hash is kept) | [`backend/core/db_logger.py`](backend/core/db_logger.py) |
| **📏 Input Validation & Size Limits** | Strict Pydantic v2 schemas enforce types and cap message input at `8,000` characters | [`backend/shared/models.py`](backend/shared/models.py) |
| **🚦 API & Reporter Rate Limiting** | SlowAPI enforces per-IP scan limits and per-reporter limits on community scam reports | [`backend/core/limiter.py`](backend/core/limiter.py) |
| **🌐 Strict CORS Allowlist** | Backend CORS only allows local dev origins and the exact `FRONTEND_ORIGIN` (no `*` with credentials) | [`backend/main.py`](backend/main.py) |
| **🔑 Backend-Only Secrets** | AI provider keys (`GROQ_API_KEY`, `GEMINI_API_KEY`) stay strictly on the server—never in `VITE_` env vars | [`backend/core/agent_registry.py`](backend/core/agent_registry.py) |
| **⚠️ Fail-Secure & Honest Status** | Failed/unavailable agents are marked `NOT ANALYSED` (never `SAFE`), and offline APIs show real errors | [`frontend/src/lib/api.ts`](frontend/src/lib/api.ts) |

---

## 🔐 Data Protection & User Privacy

1. **We Never Collect Credentials**: FraudFlare AI never asks for, collects, or stores your OTPs, UPI PINs, banking passwords, or Aadhaar/PAN numbers—including in the **Victim Rescue** guidance panel.
2. **PII Scrubbing Before Persistence**: Before any scan record is written to SQLite (`fraudflare_audit.db`) or PostgreSQL, `mask_pii()` and `mask_phone_number()` automatically scrub:
   - Mobile numbers → `+91-987***210`
   - OTP / verification codes → `***`
   - Card numbers → `****-****-****-****`
3. **No Silent Mock Fallback**: If the live backend is unreachable, the frontend displays an explicit connection error rather than substituting fake analysis results.

---

## ⚖️ Supported Versions

| Version | Status | Notes |
| :--- | :--- | :--- |
| **`main` (FraudFlare AI v2.0)** | ✅ **Supported** | Active security updates & fixes |
| Legacy `PhishLens` v1.x | ❌ Unsupported | Superseded by FraudFlare AI |

---

## 🚨 Reporting a Vulnerability

If you discover a security vulnerability in **FraudFlare AI**, please report it responsibly so we can investigate and fix it quickly.

### How to Report
1. **Preferred**: Open a private **Security Advisory** on GitHub:  
   👉 [**Report a Vulnerability Privately**](https://github.com/Kishan-shah12/FraudFlare-AI/security/advisories/new)
2. **Please do NOT** open a public GitHub Issue for sensitive security bugs (such as leaked secrets, injection flaws, or auth bypasses).

### What to Include
- A clear description of the issue and potential impact.
- Step-by-step instructions or a minimal proof-of-concept to reproduce it.
- The affected file path, endpoint (e.g., `POST /api/v1/scan`), or component.

### What to Expect
- **Acknowledgment**: Within **48 hours** of your report.
- **Investigation & Fix**: We will reproduce the issue, prepare a patch, and notify you once resolved.

---

## ⚠️ Honest Scope & Limitations

> FraudFlare AI provides explainable scam-risk assessment and safety recommendations. A low-risk result does **not** guarantee that a message, website, sender, or transaction is legitimate. FraudFlare AI does not independently block bank transfers, control UPI apps, or verify every sender identity.
