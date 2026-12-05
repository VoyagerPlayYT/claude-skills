---
name: unslop-design
description: Make an AI-built app stop looking AI-built. Use when the user wants to "unslop", de-AI, or professionally polish their UI — typography, color, spacing, components, branding, navigation, and interactions. Audits the interface against a 50-point checklist, reports each issue with the exact file/component and the fix, gives a highest-impact-first plan, then applies changes only after the user says "go". Works from the codebase and, when available, rendered screenshots.
---

# unslop-design

Turn a generic "AI template" UI into something that looks like a real designer shipped it. Named, concrete fixes — not "make it pop".

## Core contract (do not violate)

1. **Audit first, no edits.** Investigate the UI (code + rendered screenshots when available) and report. **Change nothing** until the user says **"go"** or names specific items.
2. **Point at the real thing.** Every finding names the component/file (and screen) — not vague "the buttons". If you can't tell from code, say you need a screenshot of that screen.
3. **Impact over nitpicks.** Lead with the changes that most move the app away from the AI look (accent color, hero/card overuse, font-size sprawl, contrast). Polish last.
4. **Respect existing brand.** Unslop means consistency and intention, not imposing your taste. Reuse the design system/tokens already present; propose new tokens only when none exist.

## How to look at the UI
- **Codebase:** component library, theme/tokens (Tailwind config, CSS variables, design-system imports), repeated inline styles, font and color declarations, `rounded-*`, `shadow-*`, gradient utilities, icon imports.
- **Rendered (preferred when possible):** ask for or capture screenshots of the key screens (landing, main feature, a form, an empty state, mobile width). Many of these checks are only visible rendered.
- Note the detected stack + design system in one line before auditing.

## The 50 checks
Load `references/checklist.md` for the full list with "what good looks like". Audit in this order (highest visual impact first):

**02 Colors & visual style → 01 Typography & copy → 03 Layout & spacing → 04 Components & design systems → 05 Branding & content → 06 Navigation & usability → 07 Interactions & polish.**

For **each** issue you find, output:

> **[Category] Short fix** — `path/Component.tsx` (screen, if known)
> **Slop:** what's there now (e.g. "gradients on 6 surfaces, 5 font sizes in the hero").
> **Fix:** the specific change (e.g. "one accent `#4F46E5`; drop gradients except the primary CTA").

Don't list a check that genuinely passes unless the user asked for a full scorecard — focus on real problems. Group findings by category with a short header.

### Verdict guidance per category
- **Colors:** one accent color; kill decorative gradients/shadows; raise text contrast (dark enough body text); fix contrast before adding colors.
- **Typography:** fewer font sizes and weights; real copy not placeholder; readable line width (~60–75ch); secondary text actually de-emphasized; fix awkward headline line-breaks.
- **Layout:** consistent spacing scale; group with whitespace not boxes; stop centering everything; stop wrapping everything in cards; align numbers in tables; remove needless dividers; outer radius > inner radius.
- **Components:** one icon set, one icon size scale; equal button heights; buttons obviously clickable; consistent hover/focus states; pick one design system.
- **Branding:** delete fake badges/decorations/fake metrics; show real screenshots and real data; make the primary feature bigger; stop identical repeated sections and giant hero-for-everything.
- **Navigation:** dead-simple nav; don't bury key features in menus; intentional mobile layout; useful empty states; error messages that explain what went wrong.
- **Interactions:** loading states everywhere; animate only what aids understanding; delete motion/decoration that doesn't help usability.

## Step 2 — Fix plan (still no edits)
After the findings, give a prioritized plan, **highest visual-credibility impact first**:
1. **Systemic looks-AI tells** — single accent color, remove gradient/shadow spam, collapse font-size/weight sprawl, kill fake badges/metrics.
2. **Structure** — spacing scale, de-card-ify, hero/section repetition, radius hierarchy.
3. **Components** — icon/button consistency, clickable affordances, hover/focus.
4. **Content & nav** — real copy/data, simpler nav, mobile, empty states, error messages.
5. **Polish** — loading states, purposeful motion.

Each item: one-line problem → the fix → rough effort (S/M/L). Prefer changes made at the **token/theme level** (one edit, many screens) over per-component patching. End with:

> **Say "go" and I'll start from the top. Or tell me which items to fix.**

Then **stop and wait.**

## Step 3 — Only after "go"
Apply in priority order. Prefer editing shared tokens/theme/components so one change fixes many places. Keep each change small and reversible; don't smuggle in a redesign the user didn't ask for. Re-check against the relevant screen after each batch.

## Output shape (summary)
1. One-line detected stack + design system.
2. Findings grouped by category, each with location + Slop + Fix.
3. Prioritized fix plan (systemic → structure → components → content/nav → polish).
4. "Say go" prompt.
5. If screenshots weren't available, list which screens you still need to see to finish the audit.

## Reference
- `references/checklist.md` — all 50 checks, grouped, each with "what good looks like".
