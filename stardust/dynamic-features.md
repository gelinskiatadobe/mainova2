<!-- stardust provenance: skill=stardust:replica (dynamics Phase 3, curated) · 2026-11-23 · from stardust/dynamics/dynamic-features.generated-plan.md (28 draft rows, 7 archetypes + home) + crawl reach (92 pages) -->
# Dynamic features — www.mainova.de

## Listings contract

No index-backed listing ships in this run. The blog / news overviews (`de-fuer-unternehmen-blog`, `de-wissenswertes-privatkunden-blog`, `de-wohnungswirtschaft-immonews`, `de-ihre-mainova-presse`) ship their captured cards as authored content (static snapshot, see row 9). Every page still emits `title`, `description`, `og:image` and `template` (page type) metadata, so a later index-backed listing can read `/query-index.json` without re-authoring.

## Features

| # | id | feature | class | reach | disposition | target | reproducibility | status | pattern | decision / owner | evidence |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | chrome-menus | header mega menus (Tarife, Lösungen, Service, Wissenswertes, OnlineService, Kontakt), mobile drawer | M | 92/92 | rebuild-native | runtime | self | planned | chrome-interaction | none — the header contract is the spec | `stardust/chrome/header-contract.json`, draft rows 24, 25, 28 |
| 2 | ui-tabs-tooltips | tabs (pill + content-page), tooltips, steppers, conditional rows | CR | archetypes 3/7 | client-only | block | self | planned | settled-dom-snapshot → block JS | none | draft rows 4–6, 9–16 |
| 3 | tariff-calculator | tariff calculator "Jetzt passenden Tarif finden" (PLZ, persons, kWh) → `/de/onlineservice/uc34/tarifergebnis/…` (8 fields, `_csrfToken`) | F | 15 pages | rebuild-native | widget | needs-backend | interim | forms | owner: production endpoint for the tariff result. Interim: UI rebuilt; submit opens the source tariff result page on www.mainova.de with the entered values | draft rows 18, 19, 7, 8 |
| 4 | search | header search flyout → `/de/suche` | F | 92/92 | rebuild-native | widget | needs-backend | interim | forms (search) | owner: search backend on the new host (query-index or the source search). Interim: the box submits to the source search `https://www.mainova.de/de/suche` | draft row 17 |
| 5 | contact-forms | contact / request forms (`form-89282` 44 fields, B2B contact, tenant change, feedback, access-data request, consultation) | F | 11 form pages | rebuild-native | block | needs-business-decision | interim | forms (regulated-pii) | owner: secured submission endpoint. UI rebuilt, submission blocked with a visible "no backend connected" notice — never auto-wired | draft row 20 |
| 6 | embedded-journeys | Epilot journey iframe (`journey.epilot.io`, beratungsanfrage) and Mehrwerk iframe (`mainova-gvl.mehrwerk.de`, extrawelt) | E | 2 pages | embed-passthrough | embed | self | planned | iframe passthrough | none (same iframe src) | crawl `media.iframes` |
| 7 | video-players | YouTube video teasers (energie-kompakt, solutions) | E | ~10 pages | embed-passthrough | content | self | planned | player URL | none | crawl `media.videos` |
| 8 | first-party-api | first-party GET `/v/{n}` on every page | A | 92/92 | static-snapshot | content | needs-business-decision | interim | off-origin-data | undecided — revisit at rollout (no consumer found on the rendered content; likely tag/telemetry) | draft row 1 |
| 9 | listings | blog / news card lists (module-article, anchor-box lists) | L | 6 pages | static-snapshot | content | needs-business-decision | interim | listing-index-backed | owner: index-driven or editorially curated? Interim: captured cards as authored rows | draft rows 22, 23 |
| 10 | settings-objects | `dataLayer`, `utag_data` page objects | A | 92/92 | static-snapshot | content | self | planned | read-settings | none — carried by the martech contract (data layer keys) | draft rows 2, 3 |
| 11 | tags-consent | Tealium iQ (`tags.mainova.de`, consent manager inside utag.js), GTM via Tealium, Varify A/B | T | 92/92 | embed-passthrough | embed | needs-business-decision | interim (all off) | consent-gated-tags | owner: turn each route on (`stardust/martech-handoff.md`) | draft row 26, `stardust/martech-contract.json` |
| 12 | onlineservice-links | sign-in / account (OnlineService login, dashboard) | X | 92/92 | embed-passthrough | content | needs-backend | interim | app link-out | owner: the OnlineService app stays on its own host; links point to `https://www.mainova.de/de/onlineservice/…` | draft row 27 |
| 13 | locale | locale tree: DE only | I18N | 92/92 | static-snapshot | content | needs-business-decision | interim | locale-tree | owner: other locales are out of the plan scope | draft row 21 |

## Decision batch

One message to the owner (hands-off: interim tiers ship, nothing is decided-out):

1. **Backends** — tariff result endpoint (row 3), search backend (row 4), secured endpoint for the contact and request forms (row 5), the OnlineService host (row 12).
2. **Content model** — blog / news lists: index-driven or curated (row 9); first-party `/v/{n}` consumer (row 8).
3. **Tags** — enable Tealium / Varify routes and confirm the first-party CNAMEs allow the new origin (row 11).
4. **Locale scope** — DE only for this run (row 13).

## Register (decided-out)

| feature | reason | production statement |
|---|---|---|
| — | nothing decided out (hands-off runs never decide out) | — |
