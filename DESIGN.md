# Design System: ALLUSIONS studio site

## Responsive catalogue · December 2026

The studio is a clean, achromatic catalogue of practical software, not a generic
SaaS landing page. Real, unretouched product captures supply the colour and
identity. The first screen should communicate the studio purpose and expose each
product destination without forcing a visitor through a large brand billboard.

### Structure

- A compact ALLUSIONS wordmark is the single H1 in the masthead; primary navigation
  is always visible. The large opening headline explains the studio's purpose.
- The opening shows one working model, the folded booklet, beside the headline. The
  product index with maturity and job follows it; each link has a 44px target.
- Each product is a full-width bay: words in five columns, its model in seven, one rule
  between bays. Quire and Castling lead, then AFK AI, ValClips, DemiMedia and
  CurbCheck TO. The order is a merchandising choice and claims nothing about maturity.
- Name, job, maturity and the product link come before the model. The longer paragraph
  and the real screenshot sit in native details/summary.
- Document order never changes. Below 54rem a bay is one column.
- At narrow phone widths, the masthead uses two rows, calls to action are wide,
  and there is no sticky obstruction or horizontal content carousel. The desktop
  masthead is sticky and in-page destinations reserve offset space.

### Visual tokens

| Token | Value | Use |
| --- | --- | --- |
| Paper | oklch(96.4% 0 0) | Page background |
| Surface | oklch(99% 0 0) | Product and index surfaces |
| Ink | oklch(17% 0 0) | Primary text and buttons |
| Muted | oklch(44% 0 0) | Secondary text |
| Rule | oklch(80% 0 0) | Borders |
| Night | oklch(14.5% 0 0) | Working standard band |
| Night ink | oklch(95% 0 0) | Reversed text |
| Night muted | oklch(74% 0 0) | Reversed secondary text |
| Night rule | oklch(34% 0 0) | Reversed dividers |
| AFK ground | #eee8dc | AFK capture mat |
| DemiMedia ground | #080b0d | DemiMedia capture mat |
| ValClips ground | #141719 | ValClips capture mat |
| Quire ground | #2a2116 | Quire capture mat |
| Castling ground | #174839 | Castling capture mat |

Keep the frame neutral, with one dark reversal for the working standard.
Use restrained borders and small radii, not gradients, shadows, gloss, oversized
ornament or decorative badges. Status is expressed in words, not colour.
Self-hosted Bricolage Grotesque remains the display family; the system text
stack is used for reading and IBM Plex Mono only for literal versions and SHAs.

### Imagery and motion

Two kinds of picture, and the caption always says which one it is.

**Captures** are the real app: one per product on the homepage (CurbCheck TO has none yet),
with alt text, dimensions, build ID, date and a provenance row.

**Models** explain how a product works. `tools/models.mjs` computes them (page imposition,
the swap schedule, film cadence, the app's own curb verdicts) and writes HTML and SVG between
the `<!-- model:NAME -->` markers; `assets/models.css` moves them. A model must be true to the
thing it explains, must say it is a diagram, and must never imitate a screenshot. CurbCheck TO
is never drawn in green, because the app does not say a curb is legal.

Native radio buttons set one registered custom property, `--t`, and everything in the stage is
a function of it. There is no script. The booklet folds once when the homepage opens and the
Castling swap follows the scroll until a step is chosen. Every step has a written note. With
reduced motion there is no movement and each step shows its finished state.

### Accessibility and trust

- Readable body copy, 44px primary targets and descriptive destination labels.
- Visible keyboard focus, skip link, heading hierarchy and native disclosure.
- Reflow without horizontal scrolling at 320 CSS px; inspect 320, 390, 768,
  1024, 1440 and 1920 widths, keyboard navigation and reduced motion before merge.
- The existing product pages and AFK proxy remain authoritative for downloads,
  release facts and platform details. Do not imply a private build can be downloaded.
- Keep CSP, canonical links, social metadata, real capture provenance, no trackers
  and no remote dependencies. Do not change publication or release artifacts.

### Research basis

The redesign draws on product-led navigation and clear actions seen on Apple and
Microsoft's sites, focused task presentation on Google, and published usability
research. Traffic is not proof that a visual treatment causes conversions.

- https://www.similarweb.com/top-websites/ — large-site traffic context.
- https://www.nngroup.com/articles/menu-design/ — visible navigation and clear labels.
- https://baymard.com/research-articles/main-navigation-product-categories — product destinations on mobile.
- https://baymard.com/research-articles/ecommerce-navigation-best-practice — static alternatives to autorotating carousels.
- https://www.w3.org/WAI/WCAG22/Understanding/reflow.html — reflow.
- https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum — target size.
