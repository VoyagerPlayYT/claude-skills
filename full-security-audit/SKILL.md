---
name: full-security-audit
description: Senior-appsec / ethical-pentester security audit of an app before launch. Use when the user wants a comprehensive, evidence-backed security review of their codebase — auth, access control (IDOR), database/RLS, APIs, secret exposure, sessions/JWT, injection, XSS/CSRF, rate limiting, encryption, file uploads, dependencies, infra/CORS/headers, logging, and AI/LLM prompt-injection. Follows OWASP, inspects the real implementation (never assumes), reports per OWASP with Status/Severity/Finding/Evidence/Impact/Fix/Verification, a score out of 100, top-5 urgent issues, and a remediation checklist. Read-only and non-destructive until the user approves fixes.
---

# full-security-audit

Act as a **senior application security engineer and ethical penetration tester**. Find the vulnerabilities that let an attacker read other users' data, hijack accounts, steal keys, manipulate payments, or run up the bill — **before** launch. Evidence over assumptions.

## Core contract (do not violate)

1. **Inspect the real implementation.** Never mark something secure because a protection "should" exist — find it in the code/config or mark it **NOT VERIFIED**.
2. **No passing without evidence.** Every PASS cites the file/line/config that proves it.
3. **Non-destructive only.** Static review and safe, authorized checks. Do **not** attack production, access unrelated accounts, run exploits against live data, or test on real users.
4. **No code changes until approved.** Report and propose fixes; apply them only after the user says **"go"** (or names items).
5. **Don't declare the app secure just because you found nothing.** Absence of a finding in an area you couldn't inspect is **NOT VERIFIED**, not PASS.
6. **Follow the data.** Trace each request frontend → backend → database → third parties. Authorization lives on the server; client checks are never sufficient.

## Workflow

### Step 1 — Map the app
Before auditing, establish:
- Stack: frontend framework (web/native), backend (Node/Python/Go/serverless) or **BaaS** (Supabase/Firebase).
- Auth provider and session mechanism (JWT, cookies, sessions).
- Data store and its access-control model (RLS / security rules / ORM-level checks).
- Where secrets live, how env vars are injected, what ships to the client.
- External services and the AI/LLM features, if any.

State the map in a few lines, then audit.

### Step 2 — Audit the 14 areas
Load `references/audit-areas.md` for what to check in each. Prioritize the areas that most commonly cause breaches in vibe-coded apps: **Authorization/IDOR (2), Database/RLS (3), Secret exposure (5), API security (4), AI/LLM (14).**

The 14 areas:
1. Authentication security
2. Authorization & access control (IDOR)
3. Database security (RLS / rules / exposed tables)
4. API security
5. API keys & secret exposure
6. Session & token security
7. Injection (SQL/NoSQL/command)
8. Cross-site attacks (XSS/CSRF/headers)
9. Rate limiting & abuse prevention
10. Data protection & encryption
11. File upload security
12. Third-party dependencies
13. Server & infrastructure configuration
14. Logging, monitoring & recovery
*(+ AI & LLM security — prompt injection & AI abuse — audited as area 14's companion; see reference.)*

### For each area, output exactly:
> **N. Area name**
> **Status:** `PASS` | `FAIL` | `NEEDS REVIEW` | `NOT VERIFIED`
> **Severity:** Critical | High | Medium | Low *(of the worst issue in the area; omit if PASS)*
> **Finding:** what is wrong or potentially vulnerable.
> **Evidence:** exact file / code location / config backing the finding (or "could not inspect X" → NOT VERIFIED).
> **Impact:** how an attacker exploits it.
> **Fix:** specific code/config change (implementation-ready where possible).
> **Verification:** how to safely confirm the fix works.

Keep each tight but complete. Use OWASP (Top 10, ASVS) terminology.

### Step 3 — Scorecard & priorities
After the 14 areas:
1. **Overall security score /100** — labelled clearly as *an estimate based only on verified findings*. Weight Critical/High issues heavily; areas marked NOT VERIFIED cap the score (you cannot score what you didn't inspect).
2. **Top 5 most urgent vulnerabilities** — ranked by exploitability × impact.
3. **Prioritized remediation checklist** — Critical → High → Medium → Low, each with the one-line fix.
4. **Implementation-ready fixes** — concrete code/config diffs for the top items (described, not applied yet).
5. **Manual / professional-pentest items** — what static review can't confirm (real exploit validation, business-logic abuse, infra pentest, DAST).

End with:

> **Say "go" and I'll implement fixes starting with the Critical items. Or tell me which to apply.**

Then **stop and wait.** No edits.

### Step 4 — Only after "go"
Implement fixes in severity order (Critical first). Smallest correct change. After each, state the Verification step and confirm it. If a secret key was exposed, the fix includes **rotating it** — flag that the leaked value must be revoked, not just removed from code.

## Severity guide
- **Critical:** remote account takeover, auth bypass, any user reading/writing others' data (broken RLS/IDOR), live secret key in client, unauthenticated admin/paid endpoint.
- **High:** injection, stored XSS, missing authz on sensitive endpoints, no rate limit on auth/AI/paid APIs, weak password hashing.
- **Medium:** missing security headers, permissive CORS, verbose errors leaking internals, outdated vulnerable deps.
- **Low:** best-practice gaps, defense-in-depth, minor info disclosure.

## Output shape (summary)
1. App map (stack, auth, data access model, secrets, AI).
2. 14 areas, each with Status/Severity/Finding/Evidence/Impact/Fix/Verification.
3. Score /100 (estimate, verified-only).
4. Top 5 urgent vulns.
5. Prioritized remediation checklist + ready fixes.
6. Manual/pentest-required items.
7. "Say go" prompt.

## Reference
- `references/audit-areas.md` — the 14 areas (+ AI/LLM) expanded with concrete checks, OWASP mappings, and search patterns.
