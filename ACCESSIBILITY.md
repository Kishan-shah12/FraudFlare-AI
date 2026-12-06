<div align="center">

# ♿ Accessibility Statement — FraudFlare AI

### **Security for Everyone · Plain Language · Bilingual & Keyboard-Friendly**

[![Language](https://img.shields.io/badge/Languages-English_%26_Hindi-06B6D4?style=for-the-badge)](frontend/src/App.tsx)
[![Design](https://img.shields.io/badge/UI-High_Contrast_%26_Responsive-10B981?style=for-the-badge)](frontend/src/components/ScannerInput.tsx)
[![Plain Language](https://img.shields.io/badge/Scam_DNA-Non--Technical_Friendly-8B5CF6?style=for-the-badge)](frontend/src/components/ScamDnaPanel.tsx)

*Scam protection only works if everyone—technical or non-technical—can read, understand, and act on it.*

</div>

---

## 🌟 Our Accessibility Philosophy

Digital scams disproportionately target everyday users, senior citizens, and first-time smartphone users. **FraudFlare AI** is designed so that **anyone** can understand why a message is dangerous and what to do next—without needing cybersecurity expertise.

---

## ✅ Accessibility Features Built into FraudFlare AI

| Area | What We Built | Where It Lives |
| :--- | :--- | :--- |
| **🗣️ Plain-Language Explanations** | **Scam DNA** and **Before You Act** translate technical risk scores into simple decisions (`STOP`, `VERIFY FIRST`, `NO STRONG WARNING DETECTED`) with exact quoted phrases | [`ScamDnaPanel.tsx`](frontend/src/components/ScamDnaPanel.tsx), [`BeforeYouActCard.tsx`](frontend/src/components/BeforeYouActCard.tsx) |
| **🇮🇳 Bilingual Support (EN / HI)** | One-click **English / हिंदी** toggle translates verdicts, recommendations, dashboard labels, and warnings | [`App.tsx`](frontend/src/App.tsx), [`InterceptionModal.tsx`](frontend/src/components/InterceptionModal.tsx) |
| **🎨 Color + Text + Icons Together** | Risk tiers and agent statuses never rely on color alone—every badge pairs color with clear text (`STOP`, `NOT ANALYSED`, `LIVE BACKEND`) and icons | [`BeforeYouActCard.tsx`](frontend/src/components/BeforeYouActCard.tsx), [`AuditTrailDrawer.tsx`](frontend/src/components/AuditTrailDrawer.tsx) |
| **⌨️ Keyboard & Modal Navigation** | Interactive warnings trap focus inside the dialog, restore focus on close, and support `Esc` to dismiss | [`InterceptionModal.tsx`](frontend/src/components/InterceptionModal.tsx) |
| **🔊 Screen Reader Landmarks & Live Regions** | Uses semantic `<main>`, `<section>`, `<nav>`, `aria-label`, `role="alert"`, and `aria-live="polite"` for scan status and character counts | [`ScannerInput.tsx`](frontend/src/components/ScannerInput.tsx), [`App.tsx`](frontend/src/App.tsx) |
| **📱 Responsive Mobile & Desktop UI** | Adapts cleanly across mobile phones, tablets, and desktop screens with readable typography and touch-friendly buttons | [`App.tsx`](frontend/src/App.tsx), [`VictimRescuePanel.tsx`](frontend/src/components/VictimRescuePanel.tsx) |
| **🧘 Calm, Clutter-Free Visuals** | Avoids flashing/excessive animations and keeps example scenarios, results, and Victim Rescue steps cleanly separated | [`App.tsx`](frontend/src/App.tsx) |

---

## 🧭 Navigating FraudFlare AI with a Keyboard

- **`Tab` / `Shift + Tab`**: Move between scenario preset buttons, sender/channel inputs, message box, **Analyze Threat**, and **Victim Rescue** actions.
- **`Enter` / `Space`**: Activate buttons, select a Victim Rescue scenario, or toggle the **English / हिंदी** language switch.
- **`Esc`**: Close the high-risk warning modal (`InterceptionModal`) and return focus to the previous element.

---

## 🚧 Known Limitations & Ongoing Improvements

We believe in being transparent about what can still be improved:
- Some secondary technical flags inside the expandable **Audit Trail** use monospace identifiers (e.g., `HIGH_RISK_TLD`); we surface plain-language summaries above them in **Before You Act** and **Scam DNA**.
- Formal third-party WCAG 2.1 AA screen-reader auditing across every sub-component is an ongoing goal.

---

## 💬 Feedback & Accessibility Support

If you encounter any barrier while using **FraudFlare AI** (keyboard navigation, screen reader labels, contrast, or language clarity), please let us know:

- 👉 [**Open an Issue on GitHub**](https://github.com/Kishan-shah12/FraudFlare-AI/issues/new) with the title prefix **`[Accessibility]`** and include your browser/device and what was hard to use.

We review accessibility feedback as a priority so everyone can stay safe from digital scams.
