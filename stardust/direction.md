---
_provenance:
  writtenBy: stardust:replica
  writtenAt: 2026-11-23T08:57:14Z
  againstInput: https://www.mainova.de/
  readArtifacts:
    - stardust/current/PRODUCT.md
    - stardust/current/DESIGN.md
    - stardust/current/DESIGN.json
---

# Direction — preserve mode (same-design migration)

Mode: PRESERVE. The target spec is the captured current state of https://www.mainova.de/,
promoted verbatim (no direct invocation, no creative decisions).

Promoted: current/PRODUCT.md → PRODUCT.md · current/DESIGN.md → DESIGN.md ·
current/DESIGN.json → DESIGN.json (at 2026-11-23T08:57:14Z).

Permitted deltas: ONLY the entries of stardust/replica/inconsistency-register.md
(empty — pure replica).

Fidelity: ia verbatim · design verbatim · content verbatim.

## Decided out of the rollout roster — app-routed (2026-11-24, D-site)

- `de-onlineservice-dashboard` (planned as /de/onlineservice/dashboard). The source path answers with a redirect to the Keycloak login on sso.mainova.de; the capture is that external login page, not a www.mainova.de page. Dynamics row 12 (onlineservice-links, embed-passthrough) keeps the OnlineService app on its own host, and a login form is never recreated on another origin. Delivery: the redirects sheet row `/de/onlineservice/dashboard` → `https://www.mainova.de/de/onlineservice/dashboard`, so the path keeps its behaviour (one hop to the source, which forwards to the login). The coverage row is removed from the roster: it is app-routed, there is no page to deliver or gate.

## E2 link audit — repointed targets (2026-11-24)

- Scope extension, repointed: 110 internal targets that no planned page covers (mostly the business tariff sub-pages, services-ohne-login tools and about-us sub-pages linked from the nav / footer documents and their business, housing-industry and career variants) now point to `https://www.mainova.de<path>`. The plan scope is fixed for this run, so these are never crawled or delivered here. The list is in `stardust/rollout/scope-debt-links.txt`.
- Captured, kept local: `/de/karriere-verteiler` (duplicate of /de/ihre-mainova/karriere). Redirect row `/de/karriere-verteiler` → `/de/ihre-mainova/karriere`, matching the source's own 301; nav links now point to the delivered page.
- Source-verbatim external links that do not answer (kept as captured, never rewritten): `/de/mainova-plus-datenschut` (typo on the source), `https://069 21383531` and `https://0170 4547059` (phone numbers authored as links on the source), privacy.xing.com `…datenschutzerklaerung.`, a dede.facebook.com help link, plus third-party pages that block automated requests (LinkedIn 403, Instagram 429, gdpr.x.com 403, ec.europa.eu timeout).
