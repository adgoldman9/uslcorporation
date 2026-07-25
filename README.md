# USL Corporation Website — Static Clone (GitHub Pages)

This repository (`adgoldman9/uslcorporation`) hosts a static, faithful clone of the
USL Corporation website, originally built and published on Wix
(`https://uslcorporation.wixsite.com/my-site`). The clone is deployed via GitHub
Pages from the `/docs` folder on the `main` branch and is **live in production at
`https://uslcorporation.com`**.

## Current deployment status

| Item | Status |
|---|---|
| GitHub Pages | **Enabled.** Source: `Deploy from a branch` -> `main` / `/docs`. |
| Production URL | **`https://uslcorporation.com`** (live) |
| `www` | **`https://www.uslcorporation.com`** -> redirects to apex |
| Temporary URL | `https://adgoldman9.github.io/uslcorporation/` (still resolves; redirects to the custom domain) |
| Custom domain | **Associated:** `uslcorporation.com`. `docs/CNAME` present (18 bytes). |
| TLS certificate | **Active**, issued by GitHub. DNS check successful. |
| Enforce HTTPS | **Enabled.** |
| Domain cutover | **COMPLETE** — 2026-07-23, under Andrew's explicit written approval. |
| Wix site | **Still published**, intentionally retained as fallback. Not unpublished. |
| Backup branch | `pre-wix-clone-backup` — snapshot of the repo prior to any clone work. |

## Domain cutover — completed 2026-07-23

Prior to cutover, `https://uslcorporation.com` was returning a Vercel
`404: NOT_FOUND` — the production domain was broken and serving neither Wix nor
GitHub Pages content. This was a pre-existing condition, not caused by the clone
project. **It is now resolved.**

The cutover changed **only the two website-routing DNS records** in Cloudflare:

| Name | Type | Before | After |
|---|---|---|---|
| `uslcorporation.com` (apex) | A | `216.198.79.1` (Proxied -> broken Vercel) | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (GitHub Pages, DNS only) |
| `www.uslcorporation.com` | CNAME | `ae35a7fbf6335633.vercel-dns-017.com` (Proxied) | `adgoldman9.github.io` (DNS only) |

**Proxy status:** the new records are set to **DNS only** (grey-cloud), matching
GitHub's own recommended configuration for custom domains and avoiding the
SSL-mode/redirect-loop failures common when GitHub Pages sits behind a
Cloudflare-proxied record on Flexible SSL. No Cloudflare SSL/TLS mode, page rule,
firewall rule, or account setting was changed.

**All 27 non-routing DNS records were preserved byte-for-byte.** This was verified
by exporting the full zone before the change, re-exporting it after, and diffing
the two. Only the SOA serial differed — Cloudflare increments that automatically on
any zone write; it is not a data record.

The full audit trail (pre-change zone export, record-level change plan,
post-change zone export, and execution report) is retained outside this repo in
USL's internal operating-model folder, not committed here.

## Correction: email is NOT on Microsoft 365 GCC

**An earlier version of this README incorrectly stated that MX, SPF, DKIM, and
Autodiscover records for `uslcorporation.com` were owned by Microsoft 365 GCC.
That was wrong.** The full DNS zone was read record-by-record during the cutover
and contains **no Microsoft 365 footprint whatsoever**:

- No MX pointing to `*.mail.protection.outlook.us` / `.com`
- No SPF `include:spf.protection.outlook.com`
- No `selector1._domainkey` / `selector2._domainkey` CNAMEs
- No `autodiscover` CNAME to `autodiscover.outlook.com`
- No `enterpriseregistration` / `enterpriseenrollment` CNAMEs
- No MSOID record

Email for this domain actually runs on a legacy **Bluehost / cPanel** platform:

| Signal | Value |
|---|---|
| MX | `0 mail.uslcorporation.com` -> `162.241.224.203` |
| SPF | `v=spf1 ip4:162.241.224.203 a mx include:websitewelcome.com ~all` |
| DKIM selector | `default._domainkey` (cPanel default, not Microsoft's) |
| Autodiscover | `autodiscover.uslcorporation.com` A -> `162.241.224.203`; SRV -> `cpanelemaildiscovery.cpanel.net` |
| CalDAV / CardDAV | SRV -> `box5210.bluehost.com` |
| Other cPanel hosts | `cpanel`, `whm`, `webmail`, `webdisk`, `cpcalendars`, `cpcontacts`, `ftp`, `autoconfig`, `imap`, `pop`, `smtp` |

**Action item:** confirm whether mail is *supposed* to be on M365 GCC. If it is,
either it lives in a different tenant/zone than assumed, or the migration was
never completed. Either way this is a finding worth resolving independently of the
website — it was not changed by this project.

There is also a **DMARC gap**: Cloudflare's dashboard flags that no DMARC record
exists for this domain. Adding one is recommended but was deliberately left alone,
as it falls outside the approved routing-only scope.

## Controlled-data compatibility

The clone itself remains fully compatible with a controlled-data posture:

- No MX, SPF, DKIM, DMARC, Autodiscover, or any mail-related DNS record was
  created, modified, deleted, or reordered.
- No public file-upload capability exists anywhere on the static site.
- No third-party or unapproved external form processor is used. The original Wix
  contact form is not reproduced; `contact.html` instead provides a `mailto:` link
  plus a mandatory on-page warning against submitting CUI, ITAR-controlled
  information, export-controlled files, proprietary drawings, or other sensitive
  data through the public website.
- Cloudflare remains the authoritative DNS provider; nothing here alters that.
- GitHub Pages serves only the public marketing website — no email, identity, or
  internal-system traffic is routed through it.
- The Cloudflare Tunnel CNAME (`usl-command-center.uslcorporation.com` ->
  `...cfargotunnel.com`, Proxied) is unrelated to the public website and was left
  untouched.

## DNS ownership register

| Record purpose | Authoritative owner | Touched by this project? |
|---|---|---|
| Apex (`@`) A records | Cloudflare (DNS host) | **Yes** — repointed Vercel -> GitHub Pages (4 A records, DNS only) |
| `www` CNAME | Cloudflare (DNS host) | **Yes** — repointed Vercel -> `adgoldman9.github.io` (DNS only) |
| MX / mail routing | Bluehost / cPanel *(not M365 — see correction above)* | No — verified unchanged |
| SPF / DKIM | Bluehost / cPanel | No — verified unchanged |
| DMARC | *(none exists — gap flagged)* | No |
| Autodiscover / CalDAV / CardDAV SRV + TXT | Bluehost / cPanel | No — verified unchanged |
| cPanel service hosts (webmail, whm, ftp, etc.) | Bluehost / cPanel | No — verified unchanged |
| Cloudflare Tunnel CNAME (`usl-command-center`) | Cloudflare Tunnel | No — verified unchanged |
| GitHub Pages custom domain association | GitHub repo settings | **Yes** — set to `uslcorporation.com` |

## Page / file map

All pages below were verified live on `https://uslcorporation.com` after cutover.

| Page | File | Title | Live check |
|---|---|---|---|
| About (root) | `docs/index.html` | USL \| Aerospace & Defense Engineering and Manufacturing Solutions | Pass |
| Aerospace & Defense | `docs/aerospace-defense.html` | Aerospace & Defense \| USL | Pass |
| Products and Services | `docs/products-services.html` | Products and Services \| USL | Pass |
| Capabilities | `docs/capabilities.html` | Capabilities \| USL | Pass |
| Blog | `docs/blog.html` | Blog \| USL | Pass |
| Blog post | `docs/blog-post-white-paper-cad-on-demand.html` | White paper CAD on Demand \| USL Blog | Pass (title + date only; original post body verified empty on live Wix site) |
| Contact | `docs/contact.html` | Contact \| USL | Pass |
| 404 | `docs/404.html` | Page Not Found \| USL | Pass (verified serving on unknown paths) |

Supporting files: `docs/assets/css/style.css`, `docs/assets/js/main.js`,
`docs/assets/images/*` (9 real assets downloaded from the live Wix site),
`docs/robots.txt`, `docs/sitemap.xml`, `docs/CNAME`, `docs/.nojekyll`.

`robots.txt` and `sitemap.xml` were both authored with production
`https://uslcorporation.com/` URLs and required no post-cutover edit. The sitemap
covers all 7 public pages (404 correctly excluded).

Design-token source of truth: `02_Font_Color_Asset_Specification.md` in USL's
internal operating-model folder — documents exact computed fonts/colors from the
live Wix site and the font substitution plan (Maitree and Black Ops One used
directly as Google Fonts; DIN Neuzeit Grotesk substituted with Barlow;
Helvetica/Avenir substituted with the system sans stack).

## Vercel (`uslcorporation.vercel.app`) disposition

A separate, pre-existing Vercel project is connected to this same GitHub repository
and has its own auto-deploy hook that fires on every push to `main` (visible as
"Deployments" in the repo sidebar). This is passive, pre-existing behavior — no
Vercel configuration, domain, or connection was created, modified, or removed as
part of this work. Vercel has been left administratively untouched, per instruction.

DNS no longer points at Vercel, so its broken deployment is no longer user-facing.
The dangling repo-to-Vercel connection itself still exists. Cleaning it up is
optional — it is not required for the site to work.

## Known limitations / open items

- **Wix decommissioning not done** — intentionally. Wix remains published as
  fallback pending explicit approval to unpublish.
- **Tablet and mobile breakpoint screenshots** could not be captured in the build
  environment (`resize_window` did not actually resize the viewport there).
  Desktop-width verification of the live production site has been completed.
- **The original Wix contact form is not reproduced**, by design — see the Contact
  page and the controlled-data section above.
- **NAICS codes (541330, 541370, 541340, 541690, 336413) and PSC codes (R425, J015)** on the Capabilities page were
  verified against the live Wix capability-statement image and are reproduced
  exactly, with no additions or inferred codes.
- **No DMARC record** exists on the domain (pre-existing gap, flagged above, out of
  scope for this project).
