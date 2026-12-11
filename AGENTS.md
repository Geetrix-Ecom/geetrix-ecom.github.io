# AGENTS.md — BizzCrack Portfolio Repository

This repository hosts the **BizzCrack Portfolio Showcase** on GitHub Pages (`https://geetrix-ecom.github.io/portfolio/`).

## Repository Layout
- `index.html` — BizzCrack-styled home page listing available portfolio sites with live `<iframe>` preview boxes.
- `aurea/` — Aurelia Jewellers static showcase.
- `calla-jewellery-website/` — Calla Jewellery static showcase.
- `skills/portfolio-site-publisher/` — Reusable agent skill (`SKILL.md` + `scripts/portfolio_cli.py`) for adding and publishing new sites.
- `.nojekyll` — Disables Jekyll processing so all static folders and assets serve directly.

## Adding & Publishing a New Site
1. Read `skills/portfolio-site-publisher/SKILL.md` before starting.
2. Run all CLI commands using `uv run` (never bare `python`/`python3`):
   - `fetch` — Validate a local folder or clone a GitHub repo (`-c http.sslBackend=openssl` on Windows if `schannel` fails).
   - *(Optional)* Sanitize real client branding/contacts/WhatsApp links and upscale low-resolution images (`FSRCNN_x2.pb`) before adding.
   - `add-site` — Copy static files into `/<slug>/` and inject the card + live `<iframe>` preview into `index.html`.
   - `publish` — Commit and push to `main` (or create a standalone repo when `--standalone` is requested).
   - `verify` — Confirm the GitHub Actions Pages build succeeds and the live URL returns HTTP 200.

## Guardrails
- **Ask before overwriting** if `/<slug>/` already exists (do not pass `--overwrite` without user confirmation).
- **Respect repository visibility:** GitHub Free organizations cannot enable GitHub Pages on private repos (HTTP 422). Never switch a private repository to public without asking the user first.
- **Relative paths only:** All sub-sites under `/portfolio/<slug>/` must use relative asset paths (no leading `/` root-relative URLs).
