# The 40-test catalog

For each test: what to probe, the **web-app variant** (use it when the app runs in a browser), what a PASS looks like, and whether it's **[Manual]** (needs a real device/browser and belongs in the Step-5 checklist) or **[Code]** (verifiable by reading the codebase).

Verdict legend: `PASS` server/authoritative handling confirmed · `RISKY` partial / client-only / unconfirmed · `FAIL` missing or wrong.

---

## Payments

**1. Back at checkout** — [Code + Manual]
Interrupt payment mid-flow: hit Back, swipe away, close the app/tab. Web variant: browser Back button during Stripe Checkout, refresh on the return URL, close the tab mid-redirect.
*Good:* purchase is confirmed by a **server-side webhook or receipt verification**, not by whichever screen the user lands on. No double charge, no lost purchase, no stuck state. Idempotent on the payment intent / session id.

**2. Restore purchases** — [Code + Manual]
Delete + reinstall, or new device, then Restore. Web variant: log in on a fresh browser with no local state.
*Good:* entitlement is derived from the server/store (RevenueCat, App Store, Stripe customer), so premium returns without paying again.

**3. Cancel / refund / trial-expiry** — [Code]
Cancel, refund, or let the trial lapse; then resubscribe.
*Good:* entitlement checks run server-side and re-evaluate on webhook events. Premium features lock on cancel/refund/expiry and unlock on resubscribe. No "once premium, always premium" flag.

---

## Sign up & accounts

**4. Sign up twice / double-tap** — [Code]
Register an email that already exists, including different casing (`Jake@` vs `jake@`). Double-tap Submit.
*Good:* email stored/compared case-insensitively with a **unique constraint**; the submit button disables on first tap and/or the server dedupes. One account, never two.

**5. Blank / whitespace fields** — [Code]
Submit every form empty or with only spaces.
*Good:* server-side validation rejects it (not just client). Trimming before validation.

**6. Space password / leading-trailing spaces** — [Code]
Password = single space, or spaces around it.
*Good:* signup and login treat the password **identically** (same trim-or-not policy). What you can register with, you can log in with.

**7. Sign in with Apple — Hide My Email** — [Manual + Code]
Use the private relay address.
*Good:* app accepts the relay address; your **sending domain is registered with Apple** so email actually delivers; the account persists and re-links on next sign-in (keyed by the stable Apple user id, not the email). Delivery itself is **[Manual]**.

**8. Quit onboarding halfway** — [Code]
Force-close mid-onboarding, reopen. Web variant: close tab mid-wizard, return.
*Good:* resumes cleanly or restarts clean — never a half-made/unusable account or a stuck state.

**9. Delete account, sign up again** — [Code]
Delete, then re-register same email. Also: is in-app account deletion even present (Apple requires it)?
*Good:* re-signup works; old data is actually purged (or properly anonymized); any subscription is cancelled so billing stops; an in-app delete path exists.

**10. Forgot password** — [Code + Manual]
Request a reset.
*Good:* email sends, link opens on mobile, token is **single-use** and expires. Delivery/opening is **[Manual]**; single-use/expiry is **[Code]**.

**11. Switch accounts on one device** — [Code]
Log out, log in as someone else.
*Good:* first user's data/caches are cleared on logout; the second user never sees the first's data, not even for a frame.

**12. Two devices, same edit** — [Code]
Edit the same record on two sessions.
*Good:* a defined conflict policy (last-write-wins with timestamps, or merge); the other device reflects the result. No silent corruption.

**13. Expired login / stale session** — [Code]
Return after the session/token expires.
*Good:* clean logout + redirect to login on 401; no broken screens, infinite spinners, or error dumps. Refresh-token flow handled.

**14. Different sign-in methods, same email** — [Code]
Sign up with Apple, later try Google/email with the same address.
*Good:* a defined outcome — either account linking or a clear "use your original method" message. Never silent duplicate accounts.

---

## Typing & uploads

**15. Emoji / accents / non-Latin name** — [Code]
Emoji, accents, non-English in name/username.
*Good:* saves and renders correctly everywhere; DB/columns are `utf8mb4`/UTF-8. No mojibake, no truncation mid-codepoint.

**16. 5,000-word bio** — [Code]
Paste a wall of text into every field.
*Good:* max length enforced **both** client and server; layout doesn't break, overflow handled.

**17. Arabic / RTL** — [Manual + Code]
Switch device to Arabic, type Arabic.
*Good:* layout mirrors (RTL), text reads right-to-left, no clipping. Mostly **[Manual]**; check for RTL/i18n support in code.

**18. Keyboard covers the field** — [Manual]
Smallest iPhone, tap the lowest field on every screen. Web variant: small viewport, on-screen keyboard overlapping inputs.
*Good:* content scrolls so the active field and submit button stay visible. **[Manual]**.

**19. Paste & autofill** — [Code + Manual]
Paste into every field; let the password manager autofill.
*Good:* validation still fires on programmatic input (listens to `change`/`input`), and the form submits.

**20. Code in text fields (XSS)** — [Code]
Enter `<b>hi</b>` and `<script>alert(1)</script>` in name/bio.
*Good:* rendered as **plain text** everywhere (escaped/sanitized); never executes, never breaks layout. This is a security finding when it fails.

**21. Weird uploads** — [Code + Manual]
50MB photo, long 4K video, HEIC, screenshot, PDF renamed to `.jpg`.
*Good:* server validates **real content type** (magic bytes, not extension), enforces size limits, compresses or rejects with a clear message. No crash. Server-side size cap is **[Code]**.

---

## Screens & devices

**22. Rotate the phone** — [Manual]
Rotate on every screen. Web variant: resize the window narrow↔wide.
*Good:* layout holds and typed input survives rotation/resize. If portrait-only, it's actually locked.

**23. Huge accessibility text** — [Manual]
Largest system text size. Web variant: browser zoom 200%.
*Good:* nothing clipped, overlapped, or pushed off-screen; buttons stay reachable.

**24. Dark mode** — [Manual + Code]
Switch to dark mode.
*Good:* no black-on-dark text, no invisible icons, no hardcoded white boxes. Check for hardcoded colors in code.

**25. Foldable / iPad / smallest iPhone** — [Manual]
Unfolded foldable, iPad, smallest iPhone. Web variant: ultrawide and 320px-wide viewports.
*Good:* no black bars, stretched layouts, or cut-off buttons.

**26. Empty account** — [Code + Manual]
Brand-new account, zero data.
*Good:* every screen has an intentional empty state, not a blank/broken view.

**27. 1,000+ items** — [Code]
Large list/feed.
*Good:* pagination or virtualization; stays fast; "load more"/infinite scroll works. No "fetch everything" query.

**28. Screen reader / VoiceOver** — [Manual]
Navigate signup + main feature with VoiceOver. Web variant: screen reader + keyboard-only tab order.
*Good:* every control has a real label; flows are completable. **[Manual]**.

**29. Oldest OS + upgrade-with-data** — [Code + Manual]
Oldest supported iOS; update from an older app version with existing data.
*Good:* launches without crashing; data migrations run cleanly. Check migration code; launch is **[Manual]**.

---

## Connection & real life

**30. Airplane-mode upload** — [Code + Manual]
Enable airplane mode, then post/upload/save; or lose signal mid-action. Web variant: DevTools offline, submit; throttle mid-request.
*Good:* clear error + retry; no endless spinner, no lost data, **no duplicate** on reconnect (idempotency key / dedupe).

**31. Slow data** — [Code + Manual]
Terrible signal. Web variant: throttle to Slow 3G.
*Good:* loading states everywhere, request timeouts, and the action button is disabled/guarded while in flight so 5 taps ≠ 5 submits.

**32. Rage tap** — [Code]
Tap like/submit/buy 10× fast.
*Good:* debounced/disabled control and/or idempotent server; no duplicates, no state flip-flop.

**33. Interruptions** — [Manual]
Phone call / app switch mid-upload or mid-form, then return. Web variant: switch tabs / background the tab.
*Good:* in-progress work and typed input survive; upload resumes or fails gracefully.

**34. New time zone / DST** — [Code]
Change device time zone (e.g. after a flight).
*Good:* timestamps stored in **UTC**; streaks, daily resets, and scheduled notifications computed correctly across zones. No off-by-one day.

---

## Permissions & links

**35. Deny every permission** — [Code + Manual]
Say no to camera/photos/location/notifications/contacts; pick limited photo access.
*Good:* no crash, no dead-end; the app explains why it needs each and deep-links to Settings. Handles the "limited photos" case.

**36. Tap a notification** — [Manual]
Tap a push while the app is fully closed, and again while logged out. Web variant: open a deep link from a cold tab / logged out.
*Good:* opens the right screen (deferred deep link); if logged out, routes through login then to the target. No crash, no dumping on the home screen.

**37. Shared links** — [Code + Manual]
Open an in-app link when the app isn't installed, and when logged out. Web variant: open a deep link in incognito.
*Good:* lands somewhere sensible (web fallback / install prompt / login-then-content), not a 404 or blank.

---

## Security & cost

**38. Other people's data (IDOR / RLS)** — [Code]
Change an id in a request or URL.
*Good:* server authorizes **every** request against the current user. If Supabase/Firebase: **Row Level Security / security rules are enabled on every table**, not just enforced in client code. This is the highest-value check — a FAIL here leaks or lets editing of other users' data.

**39. Secret keys shipped to the client** — [Code]
Grep everything that ships to phones/browsers for secrets: OpenAI keys, **Stripe secret key** (`sk_live`/`sk_test`), **Supabase service_role key**, AWS keys, private API tokens, `.env` committed with secrets.
*Good:* only publishable/anon keys are client-side; all secret keys live server-side only. A leaked secret key is an emergency (rotate immediately).
*Search patterns:* `sk_live`, `sk_test`, `service_role`, `AKIA`, `-----BEGIN`, `api_key`, `apiKey`, `secret`, `OPENAI_API_KEY`, hardcoded `Bearer` tokens.

**40. Spam the expensive stuff** — [Code]
Hit an AI feature or any paid API 500× in a row.
*Good:* per-user/per-IP rate limiting and/or usage caps server-side, so one abuser can't run up the bill. Check for throttling, quotas, and auth on the expensive endpoints.

---

## Notes for the auditor
- When a BaaS (Supabase/Firebase) is in use, **tests 38 and 39 are the first things to verify** — they're the most common and most expensive failures in vibe-coded apps.
- "Handled on the client" is evidence toward `RISKY`, never toward `PASS`, for anything in Payments, Accounts, or Security.
- Prefer naming the exact file/line. If a protection is genuinely absent, say where you searched so the user trusts the negative result.
