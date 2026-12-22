# Share-card provenance

These 1200 × 630 PNGs are the link previews (Open Graph and X cards) for the studio and product pages. Each one is a composition: the page's own words, the site's own fonts (Bricolage Grotesque, IBM Plex Mono, and Palatino Linotype for Quire), and one or more **real application captures** that already appear on this site and are listed in `assets/captures/PROVENANCE.md`. Nothing inside a captured window was drawn, retouched or simulated. The first four cards were rendered on 29 November 2026 and `castling.png`, set in Archivo, on 14 December 2026, from an HTML template in headless Chrome, with no generative imagery.

Every card that shows a development build says so on the card itself, as the page does.

| File | Page | Captures used | Status line on the card | SHA-256 |
| --- | --- | --- | --- | --- |
| `studio.png` | `/` | `afk-setup-*.webp`, `dm-player-details-*.webp`, `vc-session-*.webp`, `qr-book-*.webp` | allusions.pages.dev | `4bb857da9120d77019df20b39b40eb365d06ed77e2d9a5f924a15692444b9231` |
| `quire.png` | `/quire/` | `qr-book-*.webp` (Quire 1.2.0, release source `9369773`) | Released 1.2.2 · Windows 10, 11 · free | `a248fc5c8a3d61fe17ad736db93c47b8c5fca127d604479d2612e4889ede78e0` |
| `demimedia.png` | `/demimedia/` | `dm-player-details-*.webp` (development build `90e0a87`, generated test clip) | In development · no release yet | `766363ec967b1028f9f52e139061b5eb141fa8375cb73c4642073093d66cb2c5` |
| `valclips.png` | `/valclips/` | `vc-session-*.webp` (development build `83568e4`, names blurred) | Private development · no download yet | `a446d6093f5a3243ea5bb068e280c59851edb8a13efa330f86b97d39e918255c` |
| `castling.png` | `/castling/` | `ca-plan-*.webp` (preview build `f5447f2`, pretend folders, simulated phone; notes in `castling/captures/PROVENANCE.md`) | Preview · free for Windows | `3b521fc8d0ac9a1ea2dc6783671e17ed7afd201e005c4a32c2540a249db513bc` |
| `curbcheck-to.png` | `/curbcheck-to/` | Original street illustration from the page’s own diagram (`tools/models.mjs`), no map or app capture. Redrawn 22 December 2026 because the first card had green curb strips, and the app shows no green | In private development, no public download | `7280ee349e8617ffbc5739b9a91ea630b189edb7c7feb21aab90062a7e8dd0ce` |

When a page's release status changes, regenerate its card in the same change: a card must never state a status the page does not.
