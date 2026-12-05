# The 14 security audit areas (+ AI/LLM)

For each: concrete checks, OWASP mapping, search hints, and what distinguishes PASS / NEEDS REVIEW / NOT VERIFIED. **Never** mark PASS without pointing at the code/config that proves it.

Status meanings:
- `PASS` — control present and correct, verified in code/config.
- `FAIL` — vulnerable, verified.
- `NEEDS REVIEW` — partially handled, client-only, or suspicious; needs a human decision.
- `NOT VERIFIED` — couldn't inspect (no access to that config/env/service). Not a pass.

---

## 1. Authentication security — OWASP A07
Check login, signup, password reset, email verification, MFA, and auth-bypass paths.
- Password hashing: **bcrypt/scrypt/argon2**, never MD5/SHA1/plaintext. (Managed auth? verify the provider config, not a hand-rolled hash.)
- Reset tokens: single-use, expiring, unguessable; email verification actually enforced before privileged actions.
- No auth bypass: every protected route checks identity server-side; no "isAdmin" from client input.
- Account lockout / throttling on repeated failed logins (ties to area 9).
*Search:* `md5`, `sha1`, `password ===`, `createHash`, reset-token generation, `jwt.sign` without expiry.

## 2. Authorization & access control (IDOR) — OWASP A01 (highest priority)
Can a user reach another user's data by changing an id/URL/request/query?
- Every data read/write authorizes against the **current authenticated user**, server-side — not "the client only requests its own id".
- Object-level checks on every endpoint that takes an id (`/users/:id`, `/orders/:id`, `?user_id=`).
- No role/permission decided by client-supplied fields.
*Search:* route handlers that use `req.params.id`/`req.query` directly in a DB query without an ownership/`where user_id = currentUser` clause.

## 3. Database security — OWASP A01/A05
- **Supabase:** RLS **enabled on every table** with correct policies; the `anon` key cannot read/write others' rows. Confirm policies exist, not just that RLS is "on".
- **Firebase:** security rules deny by default and scope to `auth.uid`; no `allow read, write: if true`.
- No publicly exposed tables/collections; no direct DB access from the client beyond what RLS/rules constrain.
- Least-privilege DB roles; service-role/admin credentials never on the client.
*Search:* migration/policy files, `enable row level security`, `allow read, write: if true`, `service_role`.

## 4. API security — OWASP A01/A04
Every endpoint: authentication required where it should be; authorization enforced; no excessive data exposure (returning full user objects, password hashes, other users' fields); safe HTTP methods; input validated server-side.
- Mass-assignment protection (can't set `role`/`is_admin`/`credits` via body).
- Pagination/limits so a single call can't dump the whole table.
*Search:* endpoints without an auth middleware; `SELECT *` returned to client; serializers that leak internal fields.

## 5. API keys & secret exposure — OWASP A05 (highest priority)
Grep everything that ships to clients for secrets.
- Only **publishable/anon** keys client-side; **secret** keys server-only.
- No hardcoded credentials, no committed `.env` with live secrets, no secrets in the JS bundle or mobile binary.
*Search:* `sk_live`, `sk_test`, `service_role`, `AKIA`, `-----BEGIN`, `OPENAI_API_KEY`, `api_key`, `secret`, `Bearer ` literals; check client bundle and `NEXT_PUBLIC_`/`EXPO_PUBLIC_`/`VITE_` vars for anything secret.
- A found live secret = **Critical**; fix includes **rotating/revoking** it.

## 6. Session & token security — OWASP A07
- Sessions/JWTs expire; refresh handled safely; logout actually invalidates.
- Cookies: `HttpOnly`, `Secure`, `SameSite`; tokens not in `localStorage` if XSS-exposed.
- JWT signature **verified** server-side with a strong secret/alg; no `alg:none`, no unverified `decode`.
*Search:* `localStorage.setItem('token'`, `jwt.decode(` (vs `verify`), cookie options, session TTL config.

## 7. Injection — OWASP A03
SQL / NoSQL / command injection from untrusted input.
- Parameterized queries / ORM bindings only; no string-concatenated SQL.
- No `$where`, unsanitized `$regex`, or object injection in NoSQL.
- No `exec`/`eval`/shell with user input.
*Search:* `` `SELECT ... ${ `` , `query(" + `, `exec(`, `eval(`, `child_process`, Mongo queries built from `req.body`.

## 8. Cross-site attacks — OWASP A03/A05
- **XSS:** user input escaped on output; no `dangerouslySetInnerHTML`/`v-html`/`innerHTML` with untrusted data; CSP present.
- **CSRF:** state-changing requests protected (tokens or `SameSite` cookies) if cookie-auth is used.
- Security headers: CSP, `X-Content-Type-Options`, `X-Frame-Options`/frame-ancestors, HSTS.
*Search:* `dangerouslySetInnerHTML`, `innerHTML =`, `v-html`, missing helmet/headers config.

## 9. Rate limiting & abuse prevention — OWASP A04/A07
- Brute-force protection on login/reset.
- Rate limits on public and **expensive** endpoints (AI, paid third-party APIs, email send).
- Per-user/per-IP quotas so one actor can't run up the bill or DoS the app.
*Search:* presence of a rate-limiter (express-rate-limit, Upstash, middleware); unauthenticated AI/paid routes with no throttle.

## 10. Data protection & encryption — OWASP A02
- HTTPS/TLS enforced; no secrets/PII in URLs or logs.
- Sensitive data encrypted at rest where appropriate; passwords hashed (area 1).
- PII handled per least-exposure; backups not world-readable.
*Search:* `http://` endpoints, PII in query strings, unencrypted sensitive columns.

## 11. File upload security — OWASP A04/A05
- Server validates **real content type** (magic bytes), not just extension/MIME header.
- Size limits; filename sanitized (no path traversal `../`); stored outside web root or in scoped bucket.
- Uploaded files not executable; private files actually private (signed URLs, auth-checked).
*Search:* upload handlers, bucket ACLs (public vs signed), extension-only checks, `path.join` with user filename.

## 12. Third-party dependencies — OWASP A06
- Run/inspect `npm audit` / `pip audit` / lockfile for known-vulnerable packages.
- No abandoned/unsafe packages; no excessive permissions requested by SDKs.
*Action:* check `package-lock.json`/`requirements.txt`; flag Criticals/Highs with the advisory.

## 13. Server & infrastructure configuration — OWASP A05
- **CORS** not `*` with credentials; origins allow-listed.
- Security headers set (area 8).
- Debug/verbose errors and stack traces off in production; no source maps leaking.
- Storage buckets not public; cloud IAM least-privilege; no open admin panels.
*Search:* `cors({ origin: '*'` with credentials, `app.use(errorHandler)` leaking stacks, `NODE_ENV` handling, bucket public-read.

## 14. Logging, monitoring & recovery — OWASP A09
- Security events logged (auth failures, privilege changes) — **without** logging secrets/passwords/tokens/PII.
- Suspicious activity detectable; alerting exists.
- Backups exist and restore is possible.
*Search:* `console.log` of tokens/passwords, absence of audit logging on sensitive actions.

---

## AI & LLM security (prompt injection & AI abuse) — companion to area 14
If the app uses AI models/chatbots/AI features:
- **Prompt injection / jailbreak:** untrusted content (user input, fetched web/docs) can't override system instructions to exfiltrate data or change behavior.
- **Tool execution:** AI-invoked tools/functions enforce **server-side authorization** — the model can't act beyond the current user's permissions, and tool args are validated.
- **Data leakage:** system prompts, API keys, and other users' data aren't retrievable via crafted prompts; responses are scoped to the requesting user.
- **Insecure AI API integration:** AI provider keys server-side only (area 5); outputs not blindly trusted (no eval of model output, no SQL built from it unparameterized).
- **Cost abuse:** rate limits / token caps / per-user quotas on AI calls so an attacker can't run up the bill (area 9).
*Checks:* where user input concatenates into prompts; whether tool handlers re-check auth; whether model output flows into privileged actions unchecked.

---

## Scoring guidance
- Start from 100; subtract heavily for each Critical (auth bypass, IDOR/broken RLS, live secret in client) and High.
- Areas marked **NOT VERIFIED** cap the maximum achievable score — you cannot certify what you didn't inspect. State the cap.
- Label the number explicitly as *an estimate based only on verified findings*.
