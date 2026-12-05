---
name: break-my-app
description: Adversarial QA audit for a vibe-coded app before real users break it. Use when the user wants to stress-test, "break", harden, or pre-launch-audit their codebase — payments, auth/signup, input/uploads, responsive/device/accessibility, offline/network, permissions/deep-links, and security/cost. Walks 40 real-world edge cases, reports PASS/FAIL/RISKY with file locations and user-facing impact, then a money-and-user-first fix plan, then a manual on-device checklist. Read-only until the user says "go".
---

# break-my-app

Find the bugs that reach real users — double charges, lost purchases, duplicate accounts, leaked data, exposed API keys, runaway bills — **before** the users do.

## Core contract (do not violate)

1. **Read-only first.** Investigate the codebase and report. **Change no code** until the user explicitly says **"go"** (or names specific fixes to apply).
2. **Evidence over guesses.** Every verdict points to real files/lines. If you can't find where something is handled, say so — absence of handling is itself a finding.
3. **User's-eye view.** For every failure, state what a real person actually experiences ("charged twice, no premium"), not just the technical defect.
4. **Web app → use the web version** of each test (browser Back button, window resize, browser zoom, refresh mid-action, two tabs, incognito) instead of the iOS phrasing.

## Workflow

### Step 1 — Orient (1–2 min)
Detect the stack before auditing, so verdicts map to the right files:
- Frontend: React / Next / Vue / Svelte / React Native / Expo / Flutter / native iOS/Android — web or native?
- Backend: Node/Express, Next API routes, Python, Go, serverless, or **BaaS** (Supabase / Firebase)?
- Payments: Stripe / RevenueCat / App Store / Play Billing / Paddle / none?
- Auth: custom / Supabase / Firebase / Clerk / Auth0 / Sign in with Apple/Google?
- Data store and its config (RLS/security rules?).

Say the detected stack in one line, then audit.

### Step 2 — Run the 40 tests
Load `references/test-catalog.md` for the full checklist. Work the categories in this order (money and account integrity first):
**Payments (1–3) → Sign up & accounts (4–14) → Typing & uploads (15–21) → Screens & devices (22–29) → Connection & real life (30–34) → Permissions & links (35–37) → Security & cost (38–40).**

For **each** test output exactly:

> **N. Short title** — `PASS` | `FAIL` | `RISKY`
> **Where:** `path/to/file.ts:123`, `other/file.tsx` (or "not handled anywhere — searched X, Y")
> **User sees:** what actually happens to a real person if this goes wrong.

Rules for verdicts:
- `PASS` — handled correctly on the **server/authoritative** side, verified in code.
- `RISKY` — partially handled, only client-side, relies on luck/timing, or you can't fully confirm.
- `FAIL` — missing, or demonstrably wrong.
- Client-only validation of anything that touches money, auth, or other users' data is **never** a PASS on its own — the server must enforce it.
- Don't invent code paths. If a file doesn't exist, the verdict reflects that.

Keep each entry tight. Group by category with a short header.

### Step 3 — Fix plan (still no edits)
After the 40-test report, give a prioritized plan. **Order by blast radius**, most damaging first:
1. **Charges money or loses money** (double charge, lost purchase, uncapped paid API, exposed secret key).
2. **Breaks accounts or leaks data** (duplicate accounts, cross-user data, no RLS, broken auth expiry).
3. **Data loss / corruption** (lost uploads, dropped form input, bad encoding).
4. **Blocks or confuses users** (keyboard covers submit, dead-ends on denied permissions, broken empty states).
5. **Polish** (dark mode, huge text, rotation).

For each: one-line problem → the fix in 1–3 sentences → rough effort (S/M/L). End with:

> **Say "go" and I'll start from the top. Or tell me which items to fix.**

Then **stop and wait.** Do not touch code.

### Step 4 — Only after "go"
Fix in priority order. Smallest safe change that resolves the finding. Re-verify each fix. Don't bundle unrelated refactors.

### Step 5 — Manual checklist (always include, at the very end)
List the tests that **cannot** be verified from code and need a real device/browser, with exact tap-by-tap steps. See `references/test-catalog.md` → "Manual-only" tags. Examples: real Apple Hide-My-Email relay delivery, VoiceOver pass, foldable/iPad layout, real airplane-mode retry, push-notification-from-cold-start.

## Output shape (summary)
1. One-line detected stack.
2. 40 verdicts, grouped, each with Where + User sees.
3. A short tally: `X PASS · Y RISKY · Z FAIL`.
4. Prioritized fix plan (money → accounts → data → UX → polish).
5. "Say go" prompt.
6. Manual on-device checklist with steps.

## Reference
- `references/test-catalog.md` — the full 40 tests with web-app variants and per-test "what good looks like".
