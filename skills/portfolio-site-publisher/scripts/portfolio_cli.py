"""CLI helper for the portfolio-site-publisher skill.

Subcommands:
  fetch      Validate a local site folder or clone a GitHub repo.
  add-site   Copy a static site into the portfolio repo and add its card/preview.
  publish    Commit and push to GitHub (and optionally create/enable Pages).
  verify     Check GitHub Pages deployment status and live HTTP 200.
"""
from __future__ import annotations

import argparse
import html
import json
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

RATE_LIMIT_RPS = 1.0
_LAST_REQUEST_AT = 0.0

IGNORE_PATTERNS = (
    ".git",
    ".github",
    "*.docx",
    "*.PNG",
    "tools",
    "node_modules",
    "whatsapp*.svg",
    "favicon.ico",
)


class RateLimitError(RuntimeError):
    """Raised when the GitHub API returns HTTP 429."""


def _throttle() -> None:
    """Enforce a minimum 1 request/second pace using time.monotonic()."""
    global _LAST_REQUEST_AT
    min_interval = 1.0 / RATE_LIMIT_RPS
    elapsed = time.monotonic() - _LAST_REQUEST_AT
    if elapsed < min_interval:
        time.sleep(min_interval - elapsed)
    _LAST_REQUEST_AT = time.monotonic()


def _get_github_token() -> str:
    """Read GitHub HTTPS token from git credential manager."""
    proc = subprocess.run(
        ["git", "credential", "fill"],
        input="protocol=https\nhost=github.com\n\n",
        text=True,
        capture_output=True,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"git credential fill failed: {proc.stderr.strip()}")
    creds = dict(line.split("=", 1) for line in proc.stdout.splitlines() if "=" in line)
    token = creds.get("password")
    if not token:
        raise RuntimeError("No GitHub token found in git credential manager.")
    return token


def _gh_request(method: str, url: str, token: str, body: dict | None = None) -> tuple[int, dict]:
    """Perform a rate-limited GitHub REST API call with 5xx exponential backoff."""
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "User-Agent": "portfolio-site-publisher",
        "Content-Type": "application/json",
    }
    data = json.dumps(body).encode("utf-8") if body is not None else None
    max_attempts = 4
    for attempt in range(max_attempts):
        _throttle()
        req = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                raw = resp.read().decode("utf-8")
                return resp.status, json.loads(raw) if raw else {}
        except urllib.error.HTTPError as exc:
            raw_err = exc.read().decode("utf-8", errors="replace")
            if exc.code == 429:
                raise RateLimitError(f"GitHub API 429 at {url} (limit {RATE_LIMIT_RPS} req/s): {raw_err}") from exc
            if exc.code >= 500 and attempt < max_attempts - 1:
                delay = 2 ** attempt
                print(f"[retry {attempt + 1}] {exc.code} from {url}; sleeping {delay}s", file=sys.stderr)
                time.sleep(delay)
                continue
            try:
                parsed = json.loads(raw_err)
            except json.JSONDecodeError:
                parsed = {"message": raw_err}
            return exc.code, parsed
    raise RuntimeError(f"Exhausted retries for {url}")


def _write_output(path: str, payload: dict) -> None:
    out = Path(path)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"Success! Result written to: {out}")


def _detect_static_root(base: Path) -> Path:
    """Return site/ or dist/ if present with index.html, otherwise base."""
    for candidate in (base / "site", base / "dist", base / "public", base):
        if (candidate / "index.html").is_file():
            return candidate
    raise FileNotFoundError(f"No index.html found in {base} (checked site/, dist/, public/, root).")


def _find_root_relative_paths(index_file: Path) -> list[str]:
    text = index_file.read_text(encoding="utf-8", errors="replace")
    return re.findall(r'(?:href|src)="(/[^/"][^"]*)"', text)


def cmd_fetch(args: argparse.Namespace) -> None:
    src = args.source
    workdir = Path(args.workdir)
    if re.match(r"^https?://", src):
        workdir.mkdir(parents=True, exist_ok=True)
        repo_name = src.rstrip("/").split("/")[-1].removesuffix(".git")
        dest = workdir / repo_name
        if dest.exists():
            raise FileExistsError(f"Destination already exists: {dest}")
        proc = subprocess.run(
            ["git", "-c", "http.sslBackend=openssl", "clone", src, str(dest)],
            text=True,
            capture_output=True,
        )
        if proc.returncode != 0:
            raise RuntimeError(f"git clone failed: {proc.stderr.strip()}")
        base = dest
    else:
        base = Path(src)
        if not base.is_dir():
            raise FileNotFoundError(f"Source directory not found: {base}")

    static_root = _detect_static_root(base)
    root_rel = _find_root_relative_paths(static_root / "index.html")
    _write_output(
        args.output,
        {
            "source": str(src),
            "base_dir": str(base),
            "static_root": str(static_root),
            "root_relative_paths": root_rel[:20],
            "root_relative_count": len(root_rel),
        },
    )


def cmd_add_site(args: argparse.Namespace) -> None:
    portfolio_dir = Path(args.portfolio_dir)
    source_dir = Path(args.source_dir)
    slug = args.slug.strip("/")
    target = portfolio_dir / slug
    index_path = portfolio_dir / "index.html"

    if not index_path.is_file():
        raise FileNotFoundError(f"Portfolio index.html not found at {index_path}")
    if target.exists():
        if not args.overwrite:
            raise FileExistsError(f"Slug directory already exists: {target}. Ask user before passing --overwrite.")
        shutil.rmtree(target)

    shutil.copytree(source_dir, target, ignore=shutil.ignore_patterns(*IGNORE_PATTERNS))

    html_text = index_path.read_text(encoding="utf-8")
    if f'href="./{slug}/"' not in html_text:
        mini_entry = (
            f'                <a class="mini-site" href="./{html.escape(slug)}/">\n'
            f'                  <div>\n'
            f'                    <strong>{html.escape(args.title)}</strong>\n'
            f'                    <small>/portfolio/{html.escape(slug)}/</small>\n'
            f'                  </div>\n'
            f'                  <span class="mini-arrow" aria-hidden="true">&nearr;</span>\n'
            f'                </a>'
        )
        html_text = html_text.replace(
            '              </div>\n            </div>\n          </div>',
            f'{mini_entry}\n              </div>\n            </div>\n          </div>',
            1,
        )

        card_cls = "demo-card--lime" if args.theme == "lime" else "demo-card--lavender"
        existing_cards = len(re.findall(r'<article class="demo-card ', html_text))
        num = f"{existing_cards + 1:02d}"
        meta = html.escape(args.meta)
        title = html.escape(args.title)
        desc = html.escape(args.desc)
        card_html = (
            f'          <article class="demo-card {card_cls}">\n'
            f'            <div>\n'
            f'              <span class="card-badge">{num} / /{html.escape(slug)}</span>\n'
            f'              <h3>{title}</h3>\n'
            f'              <p>{desc}</p>\n'
            f'            </div>\n'
            f'            <a class="preview-box" href="./{html.escape(slug)}/" aria-label="Open {title} live site">\n'
            f'              <iframe src="./{html.escape(slug)}/" title="{title} live preview" loading="lazy" tabindex="-1"></iframe>\n'
            f'              <span class="preview-pill">Live Preview &nearr;</span>\n'
            f'            </a>\n'
            f'            <div class="card-foot">\n'
            f'              <span class="card-meta">{meta}</span>\n'
            f'              <a class="card-btn" href="./{html.escape(slug)}/">Open Live Site &nearr;</a>\n'
            f'            </div>\n'
            f'          </article>'
        )
        html_text = html_text.replace(
            '        </div>\n      </div>\n    </section>\n\n    <section class="dark-band"',
            f'{card_html}\n        </div>\n      </div>\n    </section>\n\n    <section class="dark-band"',
            1,
        )

        total_sites = existing_cards + 1
        html_text = re.sub(
            r'<div class="stat"><b>\d+</b><span>Live Showcase Sites</span></div>',
            f'<div class="stat"><b>{total_sites:02d}</b><span>Live Showcase Sites</span></div>',
            html_text,
            count=1,
        )
        html_text = re.sub(
            r'<span>\d+ DEPLOYED</span>',
            f'<span>{total_sites} DEPLOYED</span>',
            html_text,
            count=1,
        )
        index_path.write_text(html_text, encoding="utf-8")

    _write_output(
        args.output,
        {
            "slug": slug,
            "target_dir": str(target),
            "index_updated": True,
        },
    )


def cmd_publish(args: argparse.Namespace) -> None:
    repo_dir = Path(args.portfolio_dir)
    token = _get_github_token()
    pages_result: dict = {}

    if args.standalone:
        status, data = _gh_request(
            "POST",
            f"https://api.github.com/orgs/{args.org}/repos",
            token,
            {"name": args.repo, "private": bool(args.private)},
        )
        if status not in (201, 422):
            raise RuntimeError(f"Create repo failed ({status}): {data}")

    if not (repo_dir / ".git").exists():
        subprocess.run(["git", "init", "-b", "main"], cwd=repo_dir, check=True)
        remote_url = f"https://github.com/{args.org}/{args.repo}.git"
        subprocess.run(["git", "remote", "add", "origin", remote_url], cwd=repo_dir, check=True)

    subprocess.run(["git", "add", "-A"], cwd=repo_dir, check=True)
    status_proc = subprocess.run(["git", "status", "--porcelain"], cwd=repo_dir, text=True, capture_output=True)
    if status_proc.stdout.strip():
        subprocess.run(["git", "commit", "-m", args.message], cwd=repo_dir, check=True)

    push_proc = subprocess.run(
        ["git", "-c", "http.sslBackend=openssl", "push", "-u", "origin", "main"],
        cwd=repo_dir,
        text=True,
        capture_output=True,
    )
    if push_proc.returncode != 0:
        raise RuntimeError(f"git push failed: {push_proc.stderr.strip()}")

    if args.enable_pages:
        p_status, p_data = _gh_request(
            "POST",
            f"https://api.github.com/repos/{args.org}/{args.repo}/pages",
            token,
            {"source": {"branch": "main", "path": "/"}},
        )
        if p_status == 422 and "already exists" not in str(p_data.get("message", "")).lower():
            raise RuntimeError(f"GitHub Pages error (422): {p_data}")
        pages_result = {"status": p_status, "data": p_data}

    _write_output(
        args.output,
        {
            "org": args.org,
            "repo": args.repo,
            "pushed": True,
            "pages": pages_result,
        },
    )


def cmd_verify(args: argparse.Namespace) -> None:
    token = _get_github_token()
    _, runs = _gh_request(
        "GET",
        f"https://api.github.com/repos/{args.org}/{args.repo}/actions/runs?per_page=1",
        token,
    )
    latest = (runs.get("workflow_runs") or [{}])[0]
    base_url = f"https://{args.org.lower()}.github.io/{args.repo}/"
    site_url = f"{base_url}{args.slug.strip('/')}/" if args.slug else base_url

    http_status = None
    try:
        with urllib.request.urlopen(site_url, timeout=15) as resp:
            http_status = resp.status
    except urllib.error.HTTPError as exc:
        http_status = exc.code

    _write_output(
        args.output,
        {
            "run_status": latest.get("status"),
            "run_conclusion": latest.get("conclusion"),
            "url": site_url,
            "http_status": http_status,
        },
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Portfolio site publisher CLI")
    sub = parser.add_subparsers(dest="command", required=True)

    p_fetch = sub.add_parser("fetch", help="Validate local site or clone GitHub URL")
    p_fetch.add_argument("--source", required=True)
    p_fetch.add_argument("--workdir", required=True)
    p_fetch.add_argument("--output", required=True)
    p_fetch.set_defaults(func=cmd_fetch)

    p_add = sub.add_parser("add-site", help="Add site to portfolio repo and index.html")
    p_add.add_argument("--portfolio-dir", required=True)
    p_add.add_argument("--source-dir", required=True)
    p_add.add_argument("--slug", required=True)
    p_add.add_argument("--title", required=True)
    p_add.add_argument("--desc", required=True)
    p_add.add_argument("--meta", default="Static · Responsive")
    p_add.add_argument("--theme", choices=["lime", "lavender"], default="lime")
    p_add.add_argument("--overwrite", action="store_true")
    p_add.add_argument("--output", required=True)
    p_add.set_defaults(func=cmd_add_site)

    p_pub = sub.add_parser("publish", help="Commit and push portfolio or standalone repo")
    p_pub.add_argument("--portfolio-dir", required=True)
    p_pub.add_argument("--message", required=True)
    p_pub.add_argument("--org", default="Geetrix-Ecom")
    p_pub.add_argument("--repo", default="portfolio")
    p_pub.add_argument("--standalone", action="store_true")
    p_pub.add_argument("--private", action="store_true")
    p_pub.add_argument("--enable-pages", action="store_true")
    p_pub.add_argument("--output", required=True)
    p_pub.set_defaults(func=cmd_publish)

    p_ver = sub.add_parser("verify", help="Verify GitHub Pages build and HTTP 200")
    p_ver.add_argument("--org", default="Geetrix-Ecom")
    p_ver.add_argument("--repo", default="portfolio")
    p_ver.add_argument("--slug", default="")
    p_ver.add_argument("--output", required=True)
    p_ver.set_defaults(func=cmd_verify)

    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    try:
        args.func(args)
        return 0
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
