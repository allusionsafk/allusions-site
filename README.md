# Allusions studio site

Static production candidate for the Allusions studio homepage.

## Architecture

- semantic HTML and CSS only;
- no client JavaScript, package manager, analytics, or remote assets;
- product models written into the pages by `node tools/build-models.mjs` (no dependencies). Edit `tools/models.mjs`, never the markup between the `model:` markers; `--check` fails if a page is out of date;
- a Cloudflare Pages Function at `/ai/` proxies the existing AFK AI Worker, preserving its download integrity checks and rewriting local links and redirects under `/ai/`;
- self-hosted Bricolage Grotesque and IBM Plex Mono font files, with their upstream SIL Open Font License 1.1 notices bundled alongside them;
- deployment headers in `_headers`, including a default-deny Content Security Policy;
- product images in `assets/captures/` are real application screenshots, each listed with its build, date and edits in `assets/captures/PROVENANCE.md`; the contract test fails if a capture lacks a provenance entry or a build ID in its caption.

The Quire download button points to the release tag shown with the file size and SHA-256. When approving a new Quire release, update the tagged URL and displayed facts together on the portfolio and dedicated Quire site. The release identity check verifies the advertised tag. Run it with `-HashDownloads` to verify the served bytes.

## Local preview

Serve the repository root with any static file server, then open `index.html` through that local origin. Direct file access is not representative because the production CSP and root-relative 404 links assume HTTP hosting.

## Verification

On Windows PowerShell:

```powershell
./tests/site-contract.ps1
```

With Node.js 24, verify proxy routing, redirect destinations and unchanged download responses:

```sh
node --test tests/ai-proxy.test.mjs tests/models.test.mjs
```

GitHub Actions runs both checks on pushes and pull requests without deployment credentials. The proxy tests exercise the handler with controlled upstream HTTP responses; Cloudflare's HTMLRewriter still requires runtime qualification before deployment.

Product sites remain authoritative for exact release and download information. Re-check every project destination and status before public deployment.

After a Pages deployment, run `pwsh -NoProfile -File tests/release-pages.ps1`. It checks both
production hostnames, hashes the public Quire and AFK downloads on each, and checks the AFK
proxy's redirect, rewritten links, stylesheet, and download headers. It performs read-only
HTTP requests. A failed check on either host exits 1. If evidence is unavailable and no check
failed, it exits 2. Exit 0 requires both hosts to pass.
