---
name: portfolio-site-publisher
description: >-
  Pick a local website folder or GitHub repository, optionally sanitize real
  client branding/contacts and upscale low-resolution images, add it to the
  BizzCrack-styled Geetrix-Ecom/portfolio showcase with a live iframe preview
  card, and publish it on GitHub Pages (or as a standalone repository).
---

# Portfolio Site Publisher

## Overview
Packages and publishes static website projects into the `Geetrix-Ecom/portfolio` GitHub Pages showcase (`D:\workspace\viram\portfolio`) or as standalone repositories under `Geetrix-Ecom`.

## Dependencies
- `git` (with `-c http.sslBackend=openssl` for GitHub HTTPS on Windows) and `git credential fill` for GitHub API authentication.
- `uv run` (Python 3.12+ stdlib for `scripts/portfolio_cli.py`; optional `--with pillow --with "numpy<2" --with "opencv-contrib-python==4.10.0.84"` for FSRCNN 2× upscaling).

## Quick Start
Run from the `portfolio` repository root:
```powershell
uv run skills/portfolio-site-publisher/scripts/portfolio_cli.py fetch `
  --source D:\workspace\viram\my-site --workdir D:\workspace\viram --output fetch.json

uv run skills/portfolio-site-publisher/scripts/portfolio_cli.py add-site `
  --portfolio-dir . --source-dir D:\workspace\viram\my-site `
  --slug my-site --title "My Site" --desc "Interactive showcase." --output add.json

uv run skills/portfolio-site-publisher/scripts/portfolio_cli.py publish `
  --portfolio-dir . --message "Add my-site to portfolio" --output pub.json

uv run skills/portfolio-site-publisher/scripts/portfolio_cli.py verify `
  --org Geetrix-Ecom --repo portfolio --slug my-site --output verify.json
```

## Workflow

### 1. Fetch & Inspect Source
- Run `fetch` with `--source` (local path or `https://github.com/...`).
- Read `--output` JSON to locate `static_root` (`site/`, `dist/`, `public/`, or root) and check `root_relative_count`. If root-relative `/...` paths exist, convert them to relative paths before adding to a `/portfolio/<slug>/` subpath.

### 2. Optional Sanitization & Upscaling (When Requested)
- **Client sanitization:** Replace real client names, phone numbers (`tel:`), WhatsApp links (`wa.me`, `api.whatsapp.com`, `whatsapp*.svg`), real addresses, Google Maps embeds, and branded raster logos/storefront photos with dummy brand details and SVG marks.
- **Image upscaling:** If low-resolution backgrounds (`< 2400px`) or cards (`< 1000px`) are present, run FSRCNN 2× super-resolution (`tools/models/FSRCNN_x2.pb`) via `uv run --with pillow --with "numpy<2" --with "opencv-contrib-python==4.10.0.84"`.

### 3. Add to Portfolio (`add-site`)
- Run `add-site` to copy clean static files into `<portfolio-dir>/<slug>/` and inject a BizzCrack-styled card (with a scaled `16:10` live `<iframe>` preview box) plus a hero directory entry in `portfolio/index.html`.
- **Guardrail:** If `<slug>` already exists, `add-site` exits with code 1. **Ask the user** before re-running with `--overwrite`.

### 4. Publish & Verify (`publish`, `verify`)
- Run `publish` to commit and push to `main`. Pass `--standalone --enable-pages` (and `--private` only if requested) when creating a separate repo.
- **Guardrail:** On GitHub Free organizations, enabling GitHub Pages on a private repo returns HTTP 422. **Never** change a private repo to public without asking the user.
- Run `verify` after pushing to confirm the GitHub Actions Pages build succeeds and the live URL returns HTTP 200.
