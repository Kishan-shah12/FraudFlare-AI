# FraudFlare AI

### Detect. Explain. Defend.

**AI-Powered Digital Scam Detection & Prevention**

FraudFlare AI is a digital scam detection and prevention platform that identifies suspicious messages, fraudulent URLs, impersonation, fake offers, phishing attempts, and social-engineering attacks, explains the evidence in plain language, and guides users toward safer decisions.

> **Repository:** [github.com/Kishan-shah12/FraudFlare-AI](https://github.com/Kishan-shah12/FraudFlare-AI.git) — FraudFlare AI (evolved from PhishLens).

---

## Problem Statement

Digital scams across SMS, WhatsApp, email, fake job/investment offers, utility disconnection threats, and UPI/payment prompts cause massive financial and identity losses every day. Most victims are tricked not by technical exploits alone, but by psychological manipulation—authority impersonation, fear, artificial urgency, and financial temptation.

FraudFlare AI addresses this by combining multi-agent technical analysis with **Scam DNA** explainability and actionable **Before You Act** / **Victim Rescue** guidance.

---

## Core Features

1. **Multi-Channel Scam Scanner (`POST /api/v1/scan`)**:
   - Supports SMS messages, WhatsApp messages, suspicious emails, URLs/websites, fake job offers, fake investment offers, bank impersonation, UPI/payment scams, OTP/credential harvesting, and social-engineering attempts.
   - Accepts optional sender metadata (phone number, TRAI DLT header, or email) and channel context.
2. **Parallel Multi-Agent Intelligence**:
   - **URL Intelligence**: Typosquatting checks, high-risk TLD analysis, brand watchlist matching, and optional Safe Browsing / VirusTotal integration (never auto-visits user-submitted suspicious URLs).
   - **Sender Intelligence**: TRAI DLT header checks, personal GSM number detection, and claimed-vs-verified identity checks.
   - **Intent Intelligence**: Psycholinguistic analysis via Groq LLaMA-3 (when `GROQ_API_KEY` is configured) with deterministic offline regex/heuristic fallback.
   - Unavailable or unexecuted agents are honestly labelled **`NOT ANALYSED`** (never `SAFE`).
3. **Scam DNA — Understand the Attack Behind the Message**:
   - Derives an explainable attack breakdown from the existing URL, sender, and intent results with zero extra LLM cost:
     - **Attack Sequence**: `ATTACK CLAIM → PSYCHOLOGICAL PRESSURE → REQUESTED ACTION → POTENTIAL VICTIM LOSS`
     - **6 Tactics**: Authority Impersonation, Fear Manipulation, Artificial Urgency, Financial Temptation, Credential Harvesting, and Payment Manipulation.
     - Displays exact supporting text quoted from the submitted message, why it is suspicious, and what to do instead.
4. **Actionable Protection (`Before You Act` & `Victim Rescue`)**:
   - Clear advisory decisions: **STOP**, **VERIFY FIRST**, or **NO STRONG WARNING DETECTED**.
   - **Victim Rescue**: Step-by-step recovery guidance for clicked links, shared OTPs/passwords, money transfers, or suspicious app installs, including India Cybercrime Helpline **1930** and `https://cybercrime.gov.in/`.
5. **Bilingual Support & Zero-PII Audit Logging**:
   - English / Hindi (`EN / HI`) verdict and recommendation support.
   - Masks phone numbers, OTPs, and card numbers before audit persistence.

---

## Architecture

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

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons
- **Backend**: Python 3.11+, FastAPI, Pydantic, SlowAPI, `tldextract`, `rapidfuzz`, `phonenumbers`
- **AI / Optional Integrations**: Groq (`GROQ_API_KEY`), Google Gemini (`GEMINI_API_KEY`), Google Safe Browsing, VirusTotal
- **Database**: Optional PostgreSQL / Supabase (`DATABASE_URL`), or SQLite fallback (`/tmp/fraudflare_audit.db` on Vercel serverless)

---

## Local Setup

### 1. Backend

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

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

---

## Environment Variables

### Backend (`backend/.env.example`)
- `GROQ_API_KEY` *(optional)* — Enables Groq LLM intent analysis (falls back to regex/keyword heuristics if unset)
- `GEMINI_API_KEY` *(optional)* — Multimodal vision key
- `PRODUCTION_MODE` — Set to `true` in production
- `FRONTEND_ORIGIN` — Exact deployed frontend origin for CORS (e.g. `https://fraudflare-ai.vercel.app`)
- `DATABASE_URL` *(optional)* — PostgreSQL connection string (otherwise uses temporary `/tmp` SQLite on Vercel)

### Frontend (`frontend/.env.example`)
- `VITE_API_BASE_URL` — Deployed backend URL (e.g. `https://fraudflare-api.vercel.app`)

---

## API Documentation

- `GET /health` — Returns service health and version.
- `POST /api/v1/scan` — Accepts `ScanRequest` (`content`, optional `sender`, `channel`, `extracted_url`) and returns `ScanResponse` with `overall_risk_score`, `risk_tier`, `action_required`, `verdict`, `recommendation`, `audit_trail`, and `scam_dna`.
- Interactive OpenAPI docs available at `/docs` on the backend.

---

## Vercel Deployment (Two-Project Setup)

### 1. Backend Vercel Project
- **Root Directory**: `backend`
- **Framework**: Other / Python (`backend/vercel.json` routes to `main.py` FastAPI `app`)
- **Environment Variables**: `PRODUCTION_MODE=true`, `FRONTEND_ORIGIN=https://<your-frontend>.vercel.app`, plus optional `GROQ_API_KEY`, `GEMINI_API_KEY`.
- **Storage Note**: On Vercel Functions, SQLite writes to temporary `/tmp/fraudflare_audit.db`. This audit data is ephemeral and may disappear between invocations unless an external PostgreSQL `DATABASE_URL` is configured.

### 2. Frontend Vercel Project
- **Root Directory**: `frontend`
- **Framework**: Vite (`npm install`, `npm run build`, output `dist`)
- **Environment Variable**: `VITE_API_BASE_URL=https://<your-backend>.vercel.app`

---

## Product & Security Limitations

> **Honest Limitation:** FraudFlare AI provides explainable scam-risk assessment and safety recommendations. A low-risk result does not guarantee that a message, website, sender or transaction is legitimate. The product does not independently block bank transfers or verify every sender identity.

- Does not automatically visit or fetch user-submitted suspicious URLs.
- Never collects or stores raw OTPs, passwords, or banking credentials.
- If the backend API is unreachable, the live scanner displays an explicit connection error rather than silently substituting mock results.

---

## License & Acknowledgment

Preserved under the original **MIT License** ([LICENSE](LICENSE)).  
Repository: [https://github.com/Kishan-shah12/FraudFlare-AI.git](https://github.com/Kishan-shah12/FraudFlare-AI.git)
