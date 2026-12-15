---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/items/page.tsx","app/check/page.tsx","app/list/page.tsx","app/f/[token]/page.tsx","app/settings/page.tsx"]
---

Scope: whole app restyle (/, /items, /check, /list, /f/[token], /settings). Mode: Operate. Build: code-led (app screens).
Audience/job: shopper on a phone, one hand, 1-minute pre-shopping check; family adds items from a link in seconds.
Constraints: behavior, copy, routes and data unchanged. Palette, font and references pinned by the user (see PRODUCT.md Brand Commitments).

## Direction contract
seed: none (direction pinned by user brief; concept-seed not run)

THESIS: A shopping check that reads like one clean row-table on white, finished by one big cyan button. Refuses the grey card-grid with a black CTA that the incumbent uses.

OWN-WORLD: White ground, ink #001114 text, a cool ink-tinted second neutral (#F3F7F8) for panels and rows, hairline ink-tinted rules. Cyan #02DDFF only as a fill: the primary action, picked items, selection. SUIT Variable for everything, tight 1.2 scale, tabular numerals.

STORY: Each screen states one job in its heading, shows its data as aligned rows, and ends with one obvious action.

FIRST VIEWPORT: Slim header with the product name; page heading; the rows; one full-width 56px cyan action pinned to the thumb zone on /check.

SIGNATURE: The 나/가족 column. Every list row carries who added it, family marked with a cyan-filled tag so "함께하는" is visible at a glance, like HabitKit's compare row.

RISK: Cyan on white is low contrast; every cyan surface carries ink text and borders/focus rings stay ink, never cyan.
