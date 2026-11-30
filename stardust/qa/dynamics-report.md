# Dynamics parity check — https://main--67dd1727--aemcoder.aem.live — 2026-11-24T05:24:35.061Z

Replayed 13 checks over 12 features · pass 13 · fail 0. Flows, not presence.

| feature | class | status | check | result | detail | third-party requests |
|---|---|---|---|---|---|---|
| header mega menus + mobile drawer | M | done | dom-count | PASS | 20 × header nav [aria-expanded] (min 20) |  |
| header mega menus + mobile drawer | M | done | dom-count | PASS | 23 × header nav [aria-expanded] (min 1) |  |
| tabs, tooltips, steppers | CR | done | dom-count | PASS | 4 × [role=tab] (min 4) |  |
| tabs, tooltips, steppers | CR | done | dom-count | PASS | 3 × [role=tab] (min 3) |  |
| tariff calculator | F | interim | dom-count | PASS | 1 × .tariff-calculator form[action*='www.mainova.de/de/onlineservice/uc34/tarifergebnis'] (min 1) |  |
| header search flyout | F | interim | dom-count | PASS | 1 × header form[action='https://www.mainova.de/de/suche'] (min 1) |  |
| contact / request forms | F | interim | dom-count | PASS | 40 × .request-form form input, .request-form form select, .request-form form textarea (min 30) |  |
| Epilot journey + Mehrwerk iframes | E | done | dom-count | PASS | 1 × iframe[src^='https://journey.epilot.io/'] (min 1) | journey.epilot.io:200×52 www.datadoghq-browser-agent.com:200×1 staging.epilot.cloud:200×1 portal.epilot.cloud:200×1 journey-config.sls.epilot.io:200×1 browser-intake-datadoghq.eu:202×3 design-builder-api.sls.epilot.io:200×1 |
| Epilot journey + Mehrwerk iframes | E | done | dom-count | PASS | 1 × iframe[src^='https://mainova-gvl.mehrwerk.de/'] (min 1) | mainova-gvl.mehrwerk.de:200×7 www.googletagmanager.com:200×1 fonts.googleapis.com:200×1 www.google-analytics.com:200×1 fonts.gstatic.com:200×1 mainova-gvl.mehrwerk.de:404×1 cdnjs.cloudflare.com:200×2 |
| YouTube video teasers | E | done | video-plays | PASS | iframe/video: true · no <video> · playback requests 19 (ok) | www.youtube-nocookie.com:200×14 fonts.gstatic.com:200×3 www.google.com:200×1 www.gstatic.com:200×1 www.youtube-nocookie.com:204×5 i.ytimg.com:200×4 yt3.ggpht.com:200×2 jnn-pa.googleapis.com:200×1 rr5---sn-qja5mc-5j.googlevideo.com:200×2 |
| blog / news card lists | L | interim | dom-count | PASS | 10 × main a[href*='/de/fuer-unternehmen/blog/'] (min 3) |  |
| no uncaught exceptions on the archetypes | - | done | no-page-errors | PASS | none on 7 page(s) |  |
| martech: consent + tag routing | T | scaffolded-off | martech | PASS | no tag host requested (2 gated · 0 cross-site host(s) blocked) |  |

## Features without checks

- first-party GET /v/{n} (A) — interim · owner: no consumer found in rendered content; likely telemetry — decide whether to keep
- OnlineService login / dashboard (X) — interim · owner: the OnlineService app stays on its own host
