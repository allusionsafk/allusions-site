# Design System: ALLUSIONS studio site

## Responsive catalogue · December 2026

The studio is a clean, achromatic catalogue of practical software, not a generic
SaaS landing page. Real, unretouched product captures supply the colour and
identity. The first screen should communicate the studio purpose and expose each
product destination without forcing a visitor through a large brand billboard.

### Structure

- A compact ALLUSIONS wordmark is the single H1 in the masthead; primary navigation
  is always visible. The large opening headline explains the studio's purpose.
- The opening contains a direct product index with visible maturity and job.
  A compact two-column index reflows at small widths; each link has a 44px target.
- The catalogue leads with the released/preview products Quire and Castling,
  then AFK AI, ValClips and DemiMedia. This is a reversible merchandising choice,
  not a change to product maturity or a claim of measured conversion lift.
- Product names, short job statements, maturity and the product destination
  appear before the image. The existing explanatory paragraph and compatibility
  are progressively disclosed using native details/summary, not withheld by JS.
- Maintain document order across breakpoints. At widths below 54rem use one
  column; from 54rem use two. At 70rem and above use six tracks: two featured
  products span three tracks each; three subsequent products span two apiece.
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

Use exactly one real documented capture per product on the homepage.
Each figure carries a descriptive alt, intrinsic dimensions and the original
build/date/redaction caption. The images use 800w/1600w srcsets, fixed aspect-ratio
mats and object-fit contain rather than cropping away evidence. Detailed
mobile-specific views remain on the product pages. Prioritise the first image;
later images are lazy loaded.

A restrained optional clip-path mask reveals the capture as it enters the
viewport, only on hover-capable fine-pointer devices with no reduced-motion
preference and browser support for view timelines. No content, link or control is
hidden by animation. There are no scroll traps, autoplaying carousels, canvas
effects, remote libraries or JavaScript. Reduced motion disables animation and
transitions.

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
