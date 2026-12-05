# The 50-point unslop checklist

Grouped into 7 categories. Each item: the fix, and **what good looks like**. Audit high-impact categories (Colors, Typography, Layout) first — they carry most of the "this was AI-built" signal.

---

## 01. Typography & copy — *make every word intentional*
1. **Cut labels no one reads.** — Remove redundant field labels, obvious section titles, repeated helper text. Good: each word earns its place.
2. **Stop italicizing random words.** — Italics only for genuine emphasis/citations. Good: consistent, rare.
3. **Mono fonts for code only.** — No monospace for body/UI. Good: monospace signals "this is code/data".
4. **Headlines that actually say something.** — Replace "Welcome to the future" with the concrete value. Good: a stranger learns what the product does.
5. **Fix awkward headline breaks.** — Control wrapping (`text-balance`, manual breaks) so lines don't orphan a word. Good: balanced, no widow.
6. **Make secondary text actually secondary.** — Lower contrast/size/weight for captions and meta. Good: clear primary vs secondary hierarchy.
7. **Use fewer font sizes.** — Collapse to a small type scale (~4–6 steps). Good: a defined scale, not ad-hoc px values.
8. **Limit paragraph width.** — ~60–75 characters per line (`max-w-prose`). Good: comfortable reading measure.
9. **Use fewer font weights.** — Typically 2–3 (e.g. regular + semibold). Good: consistent weight usage.
10. **Real copy, not placeholder.** — No "Lorem ipsum", "Your text here", generic marketing filler. Good: truthful product copy.

## 02. Colors & visual style — *kill the generic AI aesthetic*
11. **One accent color.** — A single brand accent for primary actions; neutrals for the rest. Good: one accent, used sparingly.
12. **Darker, readable text.** — Body text dark enough for contrast (not gray-on-white mush). Good: WCAG AA on body text.
13. **Stop gradients everywhere.** — Remove decorative gradients; at most one intentional use. Good: flat, deliberate surfaces.
14. **Remove purposeless shadows.** — Shadows only to show real elevation (menus, modals). Good: shadow = elevation, not decoration.
15. **Stop rounding every corner to 20px.** — Pick a restrained radius scale. Good: consistent, modest radii.
16. **Inner radius < outer radius.** — Nested elements get smaller corners than their container. Good: concentric radii look correct.
17. **Consistent border thickness.** — One border width (usually 1px). Good: uniform borders.
18. **Fix contrast before adding colors.** — Solve legibility with neutrals first. Good: readable without relying on color.

## 03. Layout & spacing — *feel deliberately designed*
19. **Group with space, not boxes.** — Use whitespace/proximity to group; drop the box around everything. Good: relationships read from spacing.
20. **Consistent spacing scale.** — 4/8px-based scale, no random margins. Good: a spacing system.
21. **Stop centering everything.** — Left-align body text and forms; center only when intentional. Good: a clear reading axis.
22. **Give sections room to breathe.** — Generous section padding. Good: content isn't cramped.
23. **Stop wrapping everything in cards.** — Reserve cards for genuinely separable objects. Good: cards are meaningful, not default.
24. **Consistent padding inside components.** — Same internal padding across similar components. Good: uniform component insets.
25. **Align by eye, not just pixels.** — Optical alignment for icons/text/mixed sizes. Good: looks aligned, not just measured.
26. **Align numbers in tables.** — Right-align numerics, tabular figures. Good: digits line up by place value.
27. **Remove unnecessary dividers.** — Let spacing separate; keep dividers only where needed. Good: fewer lines, clearer groups.

## 04. Components & design systems — *everything belongs together*
28. **Pick one design system.** — Commit to a single system/library and its tokens. Good: no mixed component vocabularies.
29. **One icon style.** — A single icon set (all outline or all solid). Good: visually consistent icons.
30. **Fix inconsistent icon sizes.** — Icons on a shared size scale, optically matched to text. Good: even icon sizing.
31. **Buttons the same height.** — Equal control heights in a row/toolbar. Good: aligned button baselines.
32. **Make buttons obvious.** — Primary action clearly dominant; clear visual weight order. Good: the next action is unmistakable.
33. **Make clickable elements look clickable.** — Affordances (fill/border/cursor) on interactive items. Good: you can tell what's tappable.
34. **Consistent hover and focus states.** — Every interactive element has defined hover + visible focus. Good: uniform, keyboard-visible states.

## 05. Branding & content — *your app, not a template*
35. **Delete fake badges.** — Remove invented "Featured on", fake award/ratings badges. Good: only real credentials.
36. **Kill unnecessary decorations.** — Drop meaningless blobs, sparkles, floating shapes. Good: nothing purely ornamental.
37. **Show real screenshots of your project.** — Replace mockup/stock UI with actual product shots. Good: real app imagery.
38. **Make the main feature bigger.** — Give the core feature the most visual weight. Good: hierarchy matches importance.
39. **Real data instead of fake metrics.** — No "10,000+ users" placeholders; show true numbers or none. Good: honest, real figures.
40. **Stop generic AI illustrations.** — Avoid the default purple-blob 3D/illustration look. Good: on-brand or no illustration.
41. **Stop making every section look identical.** — Vary layout rhythm between sections. Good: visual variety with purpose.
42. **Stop giant hero sections for everything.** — One hero; subsequent sections are tighter. Good: heroes are the exception.

## 06. Navigation & usability — *easier to use, not just prettier*
43. **Navigation stupidly simple.** — Few, clearly named top-level items. Good: users find things without thinking.
44. **Don't hide important features behind menus.** — Surface key actions directly. Good: primary tasks are one click away.
45. **Intentional mobile version.** — Real responsive layout, not a squished desktop. Good: mobile feels designed for mobile.
46. **Useful empty states.** — Explain what goes here + a next action, not a blank page. Good: empty states teach and guide.
47. **Error messages that explain what went wrong.** — Plain-language cause + how to fix; no raw codes. Good: recoverable, human errors.

## 07. Interactions & final polish — *feel finished*
48. **Add loading states.** — Skeletons/spinners/disabled states for every async action. Good: never a frozen-looking UI.
49. **Animate only what helps.** — Motion that clarifies state/continuity; remove gratuitous animation. Good: purposeful, quick motion.
50. **Delete anything that doesn't improve usability.** — Cut decoration/motion/elements that add nothing. Good: every element justifies itself.

---

## Notes for the auditor
- The biggest "AI-built" tells are usually: **multiple accent colors + gradients everywhere + shadows on everything + everything in rounded cards + font-size sprawl + fake badges/metrics + a giant hero per section.** Hunt those first.
- Prefer **token/theme-level** fixes (one accent variable, one radius scale, one spacing scale) — they fix dozens of screens at once and are the whole point of "unslopping".
- Many items (centering, card overuse, hero repetition, hover/focus, mobile) are only visible **rendered** — request screenshots of key screens if you can't see them.
