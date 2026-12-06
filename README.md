<div align="center">

# 🔥🛡️ FraudFlare AI

### **Detect. Explain. Defend.**

**AI-Powered Digital Scam Detection, Psychological Explainability & Victim Prevention Platform**

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

> **FraudFlare AI** identifies suspicious messages, fraudulent URLs, impersonation, fake offers, phishing attempts, and social-engineering attacks — **explains the exact evidence in plain language**, and **guides users toward safer decisions before harm occurs**.

[🎯 The Problem](#-problem-statement) · [🧬 Scam DNA](#-flagship-innovation-scam-dna) · [🧠 Architecture](#-architecture) · [🛠️ Tech Stack](#️-technology-stack--why-each-tool-is-used) · [🚀 Local Setup](#-local-setup)

</div>

---

## 🎯 Problem Statement

Digital scams across **SMS, WhatsApp, email, fake job/investment offers, utility disconnection threats, and UPI/payment prompts** cause massive financial and identity losses every day.

Most victims are tricked **not by technical exploits alone, but by psychological manipulation**—authority impersonation, fear, artificial urgency, and financial temptation. Traditional security tools suffer from three critical gaps:

| Gap in Existing Defenses | Real-World Impact on Users | How FraudFlare AI Solves It |
| :--- | :--- | :--- |
| **Blacklist-Only Detection** | Fresh phishing domains and personal mobile numbers bypass static blocklists | Combines **3 parallel AI & heuristic agents** (URL, Sender, Intent) in real time |
| **Opaque "Suspicious" Labels** | Non-technical users don't understand *why* a message is dangerous | **Scam DNA** quotes exact manipulative phrases and maps the attack sequence |
| **Zero Post-Click Guidance** | Victims panic after clicking a link, sharing an OTP, or sending money | **Before You Act** decisions + **Victim Rescue** action guide (incl. India **1930** helpline) |

---

## 💡 How FraudFlare AI Works (In 3 Simple Steps)

1. **🔍 Detect**: Paste any suspicious SMS, WhatsApp message, email, URL, job/investment offer, or UPI prompt (plus optional sender & channel). Parallel agents inspect the **URL**, **Sender Identity**, and **Psycholinguistic Intent** simultaneously.
2. **🧬 Explain**: Instead of a black-box score, **Scam DNA** highlights the exact words used to manipulate the victim and explains why each tactic is suspicious.
3. **🛡️ Defend**: **Before You Act** gives a clear decision (**STOP**, **VERIFY FIRST**, or **NO STRONG WARNING DETECTED**), and **Victim Rescue** provides immediate recovery steps if someone has already interacted with a scam.

---

## 🧬 Flagship Innovation: Scam DNA

**Scam DNA — Understand the Attack Behind the Message**

Derived directly from the URL, Sender, and Intent agents (with **zero extra LLM cost** and **no fabricated evidence**), Scam DNA translates technical signals into a human-readable **4-Stage Attack Sequence**:

```text
ATTACK CLAIM  ──▶  PSYCHOLOGICAL PRESSURE  ──▶  REQUESTED ACTION  ──▶  POTENTIAL VICTIM LOSS
```

It surfaces up to **6 psychological manipulation tactics**, each backed by **exact quoted text** from the submitted message:

| Tactic | What It Detects | Example Indicator |
| :--- | :--- | :--- |
| **1. Authority Impersonation** | Pretending to be a bank, government body, police, or utility board | *"Your SBI account will be suspended..."* |
| **2. Fear Manipulation** | Threatening account freeze, arrest, legal action, or power cut | *"...electricity connection will be disconnected tonight"* |
| **3. Artificial Urgency** | Forcing immediate action with short, stressful deadlines | *"...immediately / today / within 2 hours"* |
| **4. Financial Temptation** | Promising unrealistic daily income, guaranteed jobs, or prizes | *"Earn ₹5,000 per day from home..."* |
| **5. Credential Harvesting** | Soliciting OTPs, PINs, passwords, Aadhaar, PAN, or KYC links | *"Share the OTP at https://sbi-kyc-verify.top"* |
| **6. Payment Manipulation** | Demanding advance/registration fees, QR scans, or urgent transfers | *"Pay ₹999 registration fees immediately..."* |

---

## 🛡️ Actionable Protection

### 🚦 Before You Act
Every scan produces a clear, non-technical safety decision:
- 🛑 **STOP** — Strong indicators of a scam. Do not proceed.
- ⚠️ **VERIFY FIRST** — Insufficient evidence or concerning indicators. Independently verify via official apps/websites.
- ✅ **NO STRONG WARNING DETECTED** — The scan found no strong indicators, though this does not guarantee safety.

### 🆘 Victim Rescue
A compact, privacy-first recovery panel where users select what happened (*clicked a suspicious link*, *shared an OTP or password*, *transferred money*, or *installed a suspicious app*) and immediately receive step-by-step instructions, including India's **1930 Cybercrime Helpline** and **`https://cybercrime.gov.in/`**—without ever collecting or storing OTPs or passwords.

---

## 🧠 Architecture

```mermaid
flowchart TD
    U[User Input: Message / URL / Sender / Channel] --> FE[React + Vite Frontend]
    FE -->|POST /api/v1/scan| API[FastAPI Backend]
    API --> ORCH[Async Orchestrator - 3.5s SLA Timeout]
    ORCH --> URL[URL Intelligence Agent]
    ORCH --> SENDER[Sender Intelligence Agent]
    ORCH --> INTENT[Intent Intelligence Agent]
    ORCH --> UPI[UPI / Bank Identity Checks]
    URL --> SCORE[Risk Scoring Engine]
    SENDER --> SCORE
    INTENT --> SCORE
    UPI --> SCORE
    SCORE --> DNA[Scam DNA Derivation]
    DNA --> RESP[ScanResponse JSON: Score, Tier, Evidence, Scam DNA]
    SCORE --> DB[(Audit DB: Postgres or /tmp SQLite)]
    RESP --> FE
    FE --> BYA[Before You Act + Victim Rescue UI]
```

### Parallel Multi-Agent Intelligence
- **🔗 URL Intelligence**: Checks typosquatting against known brands, high-risk TLDs, and optional Safe Browsing / VirusTotal feeds. *Never automatically visits or fetches user-submitted suspicious URLs.*
- **📡 Sender Intelligence**: Validates Indian TRAI DLT headers, flags personal 10-digit GSM numbers impersonating institutions, and checks claimed-vs-verified identity mismatches.
- **🧠 Intent Intelligence**: Runs Groq LLaMA-3 psycholinguistic classification when `GROQ_API_KEY` is configured, with a fast, deterministic offline regex/heuristic fallback.
- **⚖️ Honest Epistemic Status**: Unavailable or unexecuted agents are explicitly labelled **`NOT ANALYSED`** (never falsely marked `SAFE`).

### 10 Supported Scam Categories
`SMS Messages` · `WhatsApp Messages` · `Suspicious Emails` · `URLs & Websites` · `Fake Job Offers` · `Fake Investment Offers` · `Bank Impersonation` · `UPI / Payment Scams` · `OTP & Credential Harvesting` · `Social-Engineering Attempts`

---

## 🛠️ Technology Stack & Why Each Tool Is Used

### Frontend
| Icon | Technology | Purpose & Role in FraudFlare AI |
| :---: | :--- | :--- |
| ![React](https://img.shields.io/badge/-React_19-61DAFB?style=flat-square&logo=react&logoColor=black) | **React 19** | Powers the interactive scanner dashboard, **Scam DNA** cards, **Before You Act** warnings, and **Victim Rescue** panel. |
| ![TypeScript](https://img.shields.io/badge/-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) | **TypeScript** | Mirrors backend Pydantic schemas (`ScanRequest`, `ScanResponse`, `ScamDnaResult`) for end-to-end type safety. |
| ![Vite](https://img.shields.io/badge/-Vite-646CFF?style=flat-square&logo=vite&logoColor=white) | **Vite** | Ultra-fast dev server and production bundler with `VITE_API_BASE_URL` environment configuration. |
| ![Tailwind CSS](https://img.shields.io/badge/-Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) | **Tailwind CSS** | Builds the dark cybersecurity UI, responsive grid layouts, and accessible risk-tier badges. |
| ![Framer Motion](https://img.shields.io/badge/-Framer_Motion-0055FF?style=flat-square&logo=framer&logoColor=white) | **Framer Motion** | Smooth, subtle transitions for risk gauges and result panels without visual clutter. |
| ![Lucide](https://img.shields.io/badge/-Lucide_Icons-F56565?style=flat-square&logo=lucide&logoColor=white) | **Lucide React** | Crisp security, alert, DNA, and helpline iconography across the dashboard. |

### Backend & Security Engine
| Icon | Technology | Purpose & Role in FraudFlare AI |
| :---: | :--- | :--- |
| ![Python](https://img.shields.io/badge/-Python_3.11+-3776AB?style=flat-square&logo=python&logoColor=white) | **Python 3.11+** | Core runtime for asynchronous `asyncio.gather` multi-agent orchestration. |
| ![FastAPI](https://img.shields.io/badge/-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white) | **FastAPI** | High-performance async REST API (`POST /api/v1/scan`, `GET /health`) with automatic OpenAPI `/docs`. |
| ![Pydantic](https://img.shields.io/badge/-Pydantic_v2-E92063?style=flat-square&logo=pydantic&logoColor=white) | **Pydantic** | Strict request/response validation, input length limits (`max_length=8000`), and schema enforcement. |
| ![SlowAPI](https://img.shields.io/badge/-SlowAPI-4B5563?style=flat-square&logo=fastapi&logoColor=white) | **SlowAPI** | Per-IP and per-reporter rate limiting to protect scan and reporting endpoints from abuse. |
| ![tldextract](https://img.shields.io/badge/-tldextract-0EA5E9?style=flat-square) | **tldextract** | Safely parses subdomains, registered domains, and high-risk TLDs without visiting suspicious URLs. |
| ![RapidFuzz](https://img.shields.io/badge/-RapidFuzz-8B5CF6?style=flat-square) | **RapidFuzz** | Fast fuzzy string matching to catch brand typosquatting (e.g., `sbi-kyc-verify.top`). |
| ![phonenumbers](https://img.shields.io/badge/-phonenumbers-10B981?style=flat-square) | **phonenumbers** | Validates international/Indian mobile number formats to distinguish personal GSM numbers from DLT headers. |
| ![Pytest](https://img.shields.io/badge/-Pytest-0A9EDC?style=flat-square&logo=pytest&logoColor=white) | **Pytest & pytest-asyncio** | Automated unit and pipeline integration test suite (351 passing tests). |

### AI, Intelligence & Storage
| Icon | Technology | Purpose & Role in FraudFlare AI |
| :---: | :--- | :--- |
| ![Groq](https://img.shields.io/badge/-Groq_LLaMA--3-F55036?style=flat-square) | **Groq (LLaMA-3)** *(Optional)* | Low-latency LLM intent classification when `GROQ_API_KEY` is set; seamlessly falls back to regex heuristics. |
| ![Gemini](https://img.shields.io/badge/-Google_Gemini-4285F4?style=flat-square&logo=googlegemini&logoColor=white) | **Google Gemini** *(Optional)* | Optional multimodal intelligence when `GEMINI_API_KEY` is configured on the backend. |
| ![SQLite](https://img.shields.io/badge/-SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white) | **SQLite (`aiosqlite`)** | Zero-setup local audit logging (`fraudflare_audit.db`) with PII masking (phones, OTPs, card numbers scrubbed). |
| ![PostgreSQL](https://img.shields.io/badge/-PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white) | **PostgreSQL** *(Optional)* | Production-grade persistent audit and community report storage when `DATABASE_URL` is provided. |

---

## 🚀 Local Setup

### 1. Clone the Repository
```bash
git clone https://github.com/Kishan-shah12/FraudFlare-AI.git
cd FraudFlare-AI
```

### 2. Backend Setup
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
```
Verify backend health:
```bash
curl http://localhost:8000/health
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## 🔑 Environment Variables

### Backend (`backend/.env`)
- `GROQ_API_KEY` *(optional)* — Enables Groq LLaMA-3 intent analysis (falls back to regex/keyword heuristics if unset)
- `GEMINI_API_KEY` *(optional)* — Enables Gemini multimodal analysis
- `PRODUCTION_MODE` — Set to `true` in production (disables raw content storage in audit logs)
- `FRONTEND_ORIGIN` — Allowed frontend origin for CORS (e.g., `http://localhost:5173`)
- `DATABASE_URL` *(optional)* — PostgreSQL connection string (defaults to local SQLite `fraudflare_audit.db`)

### Frontend (`frontend/.env`)
- `VITE_API_BASE_URL` — Backend API base URL (defaults to `http://localhost:8000` in local dev)

---

## 📡 API Documentation

- **`GET /health`** — Returns live service health, tagline, and version.
- **`POST /api/v1/scan`** — Accepts `ScanRequest` (`content`, optional `sender`, `channel`, `extracted_url`) and returns `ScanResponse` containing `overall_risk_score`, `risk_tier`, `action_required`, `verdict`, `recommendation`, `audit_trail`, and `scam_dna`.
- Interactive OpenAPI documentation is available at **`/docs`** when running the backend.

---

## ⚠️ Product & Security Limitations

> **Honest Limitation:** FraudFlare AI provides explainable scam-risk assessment and safety recommendations. A low-risk result does not guarantee that a message, website, sender, or transaction is legitimate. The product does not independently block bank transfers or verify every sender identity.

- Never automatically visits or fetches user-submitted suspicious URLs.
- Never collects or stores raw OTPs, passwords, or banking credentials (PII is masked before audit logging).
- Never silently replaces a failed backend request with fake mock results—shows an explicit connection error if the API is unreachable.

---

## 📄 License

Licensed under the **MIT License** ([LICENSE](LICENSE)).  
Repository: [https://github.com/Kishan-shah12/FraudFlare-AI.git](https://github.com/Kishan-shah12/FraudFlare-AI.git)
