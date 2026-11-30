# Rollout report — mainova.de replica (2026-11-24)

| | |
|---|---|
| Pages | 90 delivered, 90 verified, 0 failed, live on main--67dd1727--aemcoder.aem.live (plan: 100 selected; 8 answer 404 on the source, karriere-verteiler is a duplicate served by a redirect, the OnlineService dashboard is app-routed to its own host) |
| Templates | 7 (landing, city, program, listing, article, static, form) + the root index document |
| Blocks | 47 block folders; block library published to DA (blocks, templates, config tab) |
| Published-origin gate | 1440: 60 pass + 30 documented override, 360: 59 + 31, 0 fail |
| Dynamics | 13/13 parity checks pass on aem.live; martech carried over, every route off (owner turns them on) |
| Links | 0 own-origin 404 over 531 targets; 110 out-of-plan targets point to www.mainova.de (stardust/rollout/scope-debt-links.txt) |
| Redirects | 3 rows live (path-safety, karriere-verteiler, onlineservice dashboard) |
| Sitemap | served 90 = assembled 90; chrome documents noindex |
| Quality | 0 open P1; 90 P2 = source BreadcrumbList JSON-LD not emitted by EDS (manual); health 65 |
| Header parity (live host) | 4 classed errors (3 instrument, 1 accept-residual: campaign-bar tooltip). Needs the site owner's sign-off in stardust/chrome/header-decisions.json |

To deliver / owner decisions: header-parity sign-off; search backend, tariff result endpoint and form submission endpoint (interim towards www.mainova.de / blocked notice); martech routes; JSON-LD placement; the 288 discovered pages outside the plan.
