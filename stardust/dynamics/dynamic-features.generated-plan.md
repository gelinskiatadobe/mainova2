<!-- stardust provenance: skill=stardust:dynamics · phase=plan draft · 2026-11-23T10:52:23.921Z · input stardust/current/_dynamics.json (7 pages, 28 findings) · target probe https://main--67dd1727--aemcoder.aem.page · reconciled against stardust/migrated -->
# Dynamic features — draft inventory (curate into `stardust/dynamic-features.md`)

One row per detected finding. Merge duplicates, drop noise, keep every axis honest. Columns: disposition = what we do · target = the delivery form (widget where no authored rows remain) · reproducibility = what it needs · status = where it stands (reference/triage.md).

| # | id | class | feature | pages | disposition | target | reproducibility | status | pattern | decision needed | notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | a-first-party-api-get-v-n | A | first-party API GET /v/{n} | 7/7 (reach 92/92) | data-fed | block | needs-business-decision | pending | off-origin-data | which tier for the target host; consumer on the migrated pages? | **dead on target (404)** |
| 2 | a-cms-app-settings-object-datalayer | A | CMS / app settings object dataLayer | 7/7 | static-snapshot | content | self | pending | read-settings | — (keys name endpoints, ids, vendors) |  |
| 3 | a-cms-app-settings-object-utag-data | A | CMS / app settings object utag_data | 7/7 | static-snapshot | content | self | pending | read-settings | — (keys name endpoints, ids, vendors) |  |
| 4 | cr-client-rendered-slot-tabs-content-wrapper-js-tabs-content | CR | client-rendered slot tabs__content-wrapper js-tabs__content-wrapper | 3/7 | static-snapshot | content | self | pending | settled-dom-snapshot | inspect the consumer |  |
| 5 | cr-client-rendered-slot-btn-tooltip-js-tooltip | CR | client-rendered slot btn-tooltip js-tooltip | 3/7 | static-snapshot | content | self | delivered-by-capture | settled-dom-snapshot | inspect the consumer | output already carries "Zusätzliche Informationen verfügbar" |
| 6 | cr-client-rendered-slot-tabs-wrapper-js-tabs-tabs-pill | CR | client-rendered slot tabs-wrapper js-tabs tabs--pill | 2/7 | static-snapshot | content | self | pending | settled-dom-snapshot | inspect the consumer |  |
| 7 | cr-client-rendered-slot-form-item-form-item-rate-calculator- | CR | client-rendered slot form-item form-item--rate-calculator js-stepper | 2/7 | static-snapshot | content | self | delivered-by-capture | settled-dom-snapshot | inspect the consumer | output already carries "Jahresverbrauch in kWh" |
| 8 | cr-client-rendered-slot-form-item-form-item-rate-calculator- | CR | client-rendered slot form-item form-item--rate-calculator js-rate-input | 2/7 | static-snapshot | content | self | delivered-by-capture | settled-dom-snapshot | inspect the consumer | output already carries "Jahresverbrauch in kWh" |
| 9 | cr-client-rendered-slot-btn-btn-loader-btn-primary | CR | client-rendered slot btn btn--loader btn--primary | 2/7 | static-snapshot | content | self | delivered-by-capture | settled-dom-snapshot | inspect the consumer | output already carries "Erdgaspreis berechnen" |
| 10 | cr-client-rendered-slot-eyecatcher-eyecatcher-blue-btn-toolt | CR | client-rendered slot eyecatcher eyecatcher-blue btn-tooltip | 1/7 | static-snapshot | content | self | pending | settled-dom-snapshot | inspect the consumer |  |
| 11 | cr-client-rendered-slot-tabs-wrapper-js-tabs-tabs-contentpag | CR | client-rendered slot tabs-wrapper js-tabs tabs--contentpage | 1/7 | static-snapshot | content | self | pending | settled-dom-snapshot | inspect the consumer |  |
| 12 | cr-client-rendered-slot-form-item-input-radio-auto-init | CR | client-rendered slot form-item input-radio auto-init | 1/7 | static-snapshot | content | self | pending | settled-dom-snapshot | inspect the consumer |  |
| 13 | cr-client-rendered-slot-form-row-form-row-hidden-js-conditio | CR | client-rendered slot form-row form-row--hidden js-conditional-content | 1/7 | static-snapshot | content | self | pending | settled-dom-snapshot | inspect the consumer |  |
| 14 | cr-client-rendered-slot-form-item-form-select-auto-init | CR | client-rendered slot form-item form-select auto-init | 1/7 | static-snapshot | content | self | pending | settled-dom-snapshot | inspect the consumer |  |
| 15 | cr-client-rendered-slot-js-animate-label-no-mouseflow | CR | client-rendered slot js-animate-label no-mouseflow | 1/7 | static-snapshot | content | self | pending | settled-dom-snapshot | inspect the consumer |  |
| 16 | cr-client-rendered-slot-form-wrapper-form-row-hidden-js-cond | CR | client-rendered slot form-wrapper form-row--hidden js-conditional-content | 1/7 | static-snapshot | content | self | pending | settled-dom-snapshot | inspect the consumer |  |
| 17 | f-form-form-flyout-search-origin-de-suche-1-fields | F | form "form-flyout-search" → origin /de/suche (1 fields) | 7/7 | rebuild-native | block | needs-backend | pending | forms | production endpoint; interim capture ships now |  |
| 18 | f-form-form-137114-origin-de-onlineservice-uc34-tarifergebni | F | form "form-137114" → origin /de/onlineservice/uc34/tarifergebnis/20342-137114 (8 fields, tokens: _csrfToken) | 1/7 | rebuild-native | block | needs-backend | pending | forms | production endpoint; interim capture ships now |  |
| 19 | f-form-form-26808-origin-de-onlineservice-uc34-tarifergebnis | F | form "form-26808" → origin /de/onlineservice/uc34/tarifergebnis/91292-26808 (8 fields, tokens: _csrfToken) | 1/7 | rebuild-native | block | needs-backend | pending | forms | production endpoint; interim capture ships now |  |
| 20 | f-form-form-89282-origin-de-cfsrq-24432-89282-44-fields-toke | F | form "form-89282" → origin /de/cfsrq/24432-89282 (44 fields, tokens: _csrfToken) | 1/7 | rebuild-native | block | needs-business-decision | pending | forms | production endpoint; interim capture ships now | regulated-pii: never auto-wire; submission blocked until a human configures the secured endpoint |
| 21 | i18n-locale-variants-de | I18N | locale variants DE | 1/7 | rebuild-native | runtime | needs-business-decision | pending | locale-tree | scope of the locale trees |  |
| 22 | l-listing-candidate-module-article-wrapper-6-cards | L | listing candidate module-article__wrapper (6 cards) | 1/7 | index-backed | block | needs-business-decision | pending | listing-index-backed | index-driven or editorially curated? |  |
| 23 | l-listing-candidate-anchor-box-rte-list-6-cards | L | listing candidate anchor-box rte--list (6 cards) | 1/7 | index-backed | block | needs-business-decision | pending | listing-index-backed | index-driven or editorially curated? |  |
| 24 | m-modal-trigger-aria-haspopup-chrome-only-target-outside-dom | M | modal trigger aria-haspopup (chrome only) → target outside DOM at capture | 4/7 (reach 1838/92) | rebuild-native | runtime | self | delivered-by-capture | chrome-interaction | none (the header contract is the spec) | output already carries "https://www.mainova.de/de/tarife" |
| 25 | m-modal-trigger-aria-haspopup-chrome-only-div-content | M | modal trigger aria-haspopup (chrome only) → div:content | 1/7 (reach 1838/92) | rebuild-native | runtime | self | delivered-by-capture | chrome-interaction | none (the header contract is the spec) | output already carries "https://www.mainova.de/de/tarife" |
| 26 | t-tag-manager-google-tag-manager | T | tag manager: Google Tag Manager | 7/7 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |
| 27 | x-sign-in-account-links | X | sign-in / account links | 7/7 | decided-out | — | needs-backend | delivered-by-capture | decided-out | auth / commerce on the new host? | output already carries "https://www.mainova.de/de/service/servic" |
| 28 | chrome-menu | M | header menu: Zusätzliche Informationen verfügbar, OnlineService, Tarife (chrome only) | 1/1 | rebuild-native | runtime | self | pending | chrome-interaction | none (the header contract is the spec) |  |

## Triage

- **Ships autonomously (reproducibility `self`):** 12 row(s) — read-settings, settled-dom-snapshot, chrome-interaction.
- **One owner decision batch:** 9 row(s) — which tier for the target host; consumer on the migrated pages? · production endpoint; interim capture ships now · scope of the locale trees · index-driven or editorially curated? · which tags run on the new host; property ids.
- **Already delivered by the capture pipeline:** 7 row(s) — no work.
- **Host-bound on the target:** 1 of 1 probed API paths — the off-origin data work.
- **Martech:** no CMP · 0/0 route(s) enabled by the owner — `stardust/martech-handoff.md`.

## Phases

- **capture** — 13
- **forms** — 4
- **interactive** — 3
- **detect** — 2
- **listings** — 2
- **off-origin data** — 1
- **locale wave** — 1
- **tags** — 1
- **register** — 1
