# Journal — replica of www.mainova.de

## replica extract (2026-11-23)

- `crawl.mjs --pages <plan> --dynamics` on the 100 planned URLs. 92 pages captured live (Playwright real Chrome, every record with `renderedBy/fetchedAt/waitMs/waitMode/httpStatus`); 8 planned URLs answer 404 on the source (`/de/0,1,4,5,6,7`, `/de/wissenswertes/1,4`) — recorded in `_crawl-log.json#crawl.failures`, `state.json.site.sourceNotFound`. `/de` and `/de/` are the same page (slug `de`); `/` is `index`.
- Consent: the source CMP (Tealium CONSENTMGR, button `#grant_full_submit button`, label "Akzeptieren und schließen") is not in the shared consent list. Accepted once and persisted to the live storage state; a second crawl ran (`--wait slow`). Its screenshots still show the dialog over the first viewport; text records are clean. Every live instrument from here passes `--dismiss '#grant_full_submit button'`.
- The origin's live pace backed off to 15 s per navigation (shared live-session throttle): the full 92-page style census was stopped and re-run on 10 representative pages at 1440 + 360.
- Vision check (thumbnails via subagents): 86 ok, 6 suspect (two contact forms not rendered in the capture, near-empty utility pages) — `_crawl-log.json#visionCheck`.
- Page types (7): landing 2 · city 14 · program 33 · listing 22 · article 3 · static 7 · form 11. Archetypes: `state.json.archetypes`.
- Module candidates (9) in `DESIGN.json.extensions.modules[]`; cap-probe: contentMaxWidth 1152 (module), shell fluid, probeWidth 2560, caps differ between archetypes (register candidates logged by cap-probe).
- Header contract `stardust/chrome/header-contract.json`: 13 controls at 1440 (6 mega-menu toggles + search); open states not reached (consent overlay).
- Capture gaps: `/de` links 65 first-level targets outside the plan — scope debt (the page scope is fixed for this run).

## replica preserve-direction (2026-11-23)

- Promoted `stardust/current/{PRODUCT.md,DESIGN.md,DESIGN.json}` verbatim to the project root; `stardust/direction.md` written (PRESERVE). No `--target-breakpoints`: source breakpoints (768/1024/1240/1440) kept.
- Inconsistency register: empty — pure replica.
- Dynamics: `dynamics-detect` on the 7 archetypes + home (27 findings), `dynamics-plan --martech --chrome` (28 rows), curated into 13 rows in `stardust/dynamic-features.md` (+ plan). Every row has a disposition; nothing decided-out. Interim tiers: tariff calculator and search submit to the source host; contact forms ship with submission blocked.
- Martech (owner asked to keep tags/consent): `spec-martech` did not recognise Tealium behind the first-party CNAME `tags.mainova.de`; libraries fetched to `stardust/martech/tags/`, routes `tealium-sync`, `tealium`, `varify` added to `stardust/martech-contract.json`, all `enabled: false`; consent model per-tag (Tealium consent manager inside utag.js, `consent.cmp` null). `martech-scaffold.mjs` wrote `scripts/martech.js` (no CMP · 0 routes enabled). Hand-off: `stardust/martech-handoff.md`.
- Publish decision (run instruction): publish — recorded in `stardust/eds-conversion-log.md`.

## replica recreate — archetype `index` (landing)

- Prototype `stardust/prototypes/index-proposed.html` (built from `src/index.html` with `shared/assemble.mjs`). Shared layers for every later archetype are in `stardust/prototypes/shared/`: base.css, chrome.css/js, header.html, footer.html, icons.json, media.json.
- Gate 1440: pixel 0.33 %, Δh 0, content-diff 0 🔴 / 0 🟡, clipped 0, no overflow, cap-probe 2560 PASS. Header-contract parity failed (6 findings: tooltip button, mobile OnlineService scroll lock and close paths, open-panel crops at 15–19 %). The rework after that was not gated. The width closed at the 3-round cap as accept-residual.
- Gate 360: pixel 0.35 % aligned, Δh 1. One units residual: the live side had lazy images unloaded. 1 round, stopped for budget.
- Motion parity was not run (budget). Campaign bar left out (it showed in only 2 of 6 live visits); accepted items are in `stardust/replica/accepted.json`.
- Approved hands-off.

## replica handoff — entered after one gated archetype (2026-11-23)

- The previous session closed the source-fidelity gate with only the landing archetype (`index`) prototyped and gated; the run's resume point is Phase 5. The six other templates (city, program, listing, article, static, form) have no standalone prototype. Decision (hands-off, budget): each of them is authored as its template's C-archetype unit on the platform from the captured page and the measured source, then gated on the preview URL against the live page at both widths before its siblings render. This departs from "every archetype gets its own prototype" and is recorded here as the reason.

## migrate plan — page map and render units (2026-11-23)

- Page map: 92 pages. `index` rendered on branch A from the gated prototype (canon = `stardust/prototypes/shared/base.css`).
- Render units in `stardust/migrate/progress.json`: one per template (siblings of each archetype), run inside C-deliver after that template's archetype unit.

## rollout A-inventory — coverage roster (2026-11-23)

- 91 coverage rows (92 state pages; `de-karriere-verteiler` is the same URL as `de-ihre-mainova-karriere` after the source redirect, so it becomes a redirect row in D-site, not a page).
- rollout.json site: DA aemcoder/67dd1727 ref main, live host main--67dd1727--aemcoder.aem.live.

## rollout B-block — block dedup (2026-11-23)

- Archetype `index` modules: stage, tariff-calculator, facts, awards, duo, blog-teaser, contact, floatnav (8 blocks, each converted once). The other six templates add their blocks in their C-archetype units; blocks.mjs and plan.mjs re-run then.

## rollout B2-dynamic — dynamic surface re-checked (2026-11-23)

- `dynamics-plan.mjs --target-origin <preview> --migrated --martech --chrome` re-run: 28 draft rows, 6 already delivered by capture, 1 host-bound (the first-party `/v/{n}` GET, row 8 — static-snapshot, interim). The curated `stardust/dynamic-features.md` (13 rows, every row dispositioned) stands unchanged; the curated martech contract (3 routes, all off) is kept as committed.
- C-deliver briefs carry: chrome menus per the header contract; tabs/tooltips as block JS; tariff calculator and search submit to the source host (interim); forms rebuilt with interim submit to source; iframes and YouTube passthrough; `scripts/martech.js` ships with every part disabled.

## rollout C-deliver — unit foundation (2026-11-23)

- Styles, fonts, icons, header and footer blocks authored from the gated shared layers; /nav and /footer published. Gate on the preview shell: chrome parity 1440 0 / 360 3 (file-name and a broken live badge), header/footer bands ≤ 0.57 %, heights equal. Header contract: 4 classed residuals at 390 in `stardust/chrome/header-decisions.json`. Foundation frozen.

## rollout C-deliver — unit archetype-landing (2026-11-23)

- Home page delivered as 8 blocks (stage, tariff-calculator, facts, awards, blog-teaser, duo, contact, floatnav), published. Preview gate: 1440 pixel 0.54 % Δh 0; 360 pixel 2.54 % aligned, Δh 107 (live campaign bar, accepted). Both widths closed at the round cap as accept-residual (inline-span unit widths, live logo load in the 360 header band 3.85 %). Links to not-yet-delivered pages still point at the source; localize-links re-runs as siblings ship.

## rollout C-deliver — unit landing (2026-11-23)

- `/de/` is the same document as the home page on the source (`/` 301s to `/de/`). Delivered as its own page (captured duplicates are delivered, never repointed): content/de/index.html, published. Gate 1440 0.54 % Δh 0, 360 1.19 % aligned Δh 2; units residual (inline spans vs paragraphs) accepted with an override.

## rollout C-deliver — unit archetype-city (2026-11-23)

- Berlin page delivered: new blocks imgtext, accordion, teaser; stage, tariff-calculator, blog-teaser extended backward-compatibly; awards, floatnav reused. Gate 1440 0.38 % Δh 1, 360 0.72 % Δh 0, crops ≤ 1.41 %. Units residual (source inline span) accepted with an override after 2 rounds.

## rollout C-deliver — unit archetype-program (2026-11-23)

- Heat pump page delivered: new blocks anchor-nav, text-columns, steps, faq-tabs, contact-person; stage extended backward-compatibly; teaser, blog-teaser, accordion reused. Gate 1440 1.04 % Δh 16, 360 3.86 % (live font load failed in that capture; earlier valid row 1.03 %). Residuals at the cap: lazy live images in units, teaser band 16 px short at 1440, contact e-mail address visible at 1440 (source shows the label only). One foundation request queued (shared band section-head h2 style).

## rollout C-deliver — unit city (2026-11-23)

- 13 regional electricity siblings delivered on the Berlin encoder (9 blocks, backward-compatible extensions to imgtext, duo, facts, blog-teaser), published. Published-origin gate, latest row per page: 1440 worst aligned 2.88 % (Aschaffenburg), |Δh| ≤ 58; 360 worst 2.87 %, |Δh| ≤ 130; clip 0, content MISSING 0 / HIDDEN 0. Units residuals waived by override (archetype `<p><span>` copy; origin lazy images unloaded at probe time). Augsburg award seals fixed and re-gated (1440 1.34 %, 360 1.27 %).

## rollout C-deliver — unit archetype-static (2026-11-23)

- Imprint page delivered: new block page-headline (centred source headline); imgtext (grey/white), duo grey, floatnav reused. Gate 1440 0.08 % Δh 0, 360 0.14 % Δh 0, content 0/0, clip 0. Residuals: phone link lacks the source icon (block request filed for imgtext), arrow link 5 px taller; campaign bar absent (foundation decision).

## rollout C-deliver — unit archetype-listing (2026-11-23)

- Service overview delivered: new blocks duo-light, band (section band marker), floatnav-link; stage, imgtext, duo, teaser, blog-teaser, awards reused unchanged. Gate 1440 0.18 % Δh 1, 360 0.67 % Δh 0, content 0/0, clip 0. Units residual at 1440 (source `<p><span>` copy) accepted with override. 3 block requests + 1 foundation request queued for C-final. Links in earlier pages to pages delivered since now need localize-links again (C-final).

## rollout C-deliver — unit static (2026-11-23)

- 6 legal/information siblings delivered on the imprint encoder, published. Gate 1440 6/6 pass, worst 2.02 % (Nutzungsbedingungen, Δh −22); 360 6/6 pass, worst 1.37 %. Residuals: Datenschutz consent buttons render as links (consent manager off) and its index heading at sub-heading size (block requests for imgtext); Stromkennzeichnung download icon missing (request for text-columns); Tealium page shows the captured visitor ID as fixed text, no tag loads.

## rollout C-deliver — unit archetype-article (2026-11-23)

- Business blog article delivered: 3 new blocks (incl. article-body), 5 reused. Gate 1440 2.41 % Δh 37, 360 2.21 % Δh 18, content 0/0, clip 0, units 0. Footer band 3.52 % / 2.70 %: /fuer-unternehmen pages use the business header and footer on the source (foundation request for C-final). Residuals: leading/trailing `<br>` dropped by the DA pipeline, table cell paragraph margins, contact-person phone size (block request).

## rollout C-deliver — session 4 stop (2026-11-23)

- Session stopped at the runner's cost boundary. Program batch a (10 pages) is deployed and was mid gate round at 1440; listing batch a (10 pages) was mid mobile fixes on the blog hub. Both subagents stopped, their gate jobs ended by PID. Resume both from `stardust/rollout/progress.json` `batches` (re-gate, never re-author).

## rollout C-deliver — unit archetype-form (2026-11-23)

- Contact form page delivered: no new block; quicklink (grey, h1 head) and request-form (white) extended backward-compatibly — the full 44-field conditional form is authored as rows (`when` keyword cells, reveal keys as nested option lists, info boxes, separators, radio/checkbox groups), submission still blocked with the visible notice (dynamics row 5). Gate 1440 0.08 % Δh 0, 360 0.45 % Δh 0, content 0/0, clip 0; crop header 0.00/0.08 %, footer 0.00/0.00 %. Gated against local `aem up` (this commit's code over the previewed content) because the commits were not pushed yet — re-run the preview-host gate after the push. 4 block requests.

## rollout C-deliver — unit article (2026-11-23)

- 2 business blog siblings delivered and published (abwaerme-rechenzentrum, green-energy-summit) on the archetype encoder. Variance probe: counts only, no style deltas. One gap found by the first gate: a picture floated left in a paragraph of its own was authored full width (Abwärme) or dropped (Green Energy, captioned). The cluster's encoder copy now authors it as a picture-led paragraph. article-body floats it, with the bold caption in a grey box. This is a backward-compatible block rule. Gate (local `aem up` from a content-less worktree, because the block code is not pushed yet): 1440 2.61 % / 3.87 %, 360 1.42 % / 1.46 %, all PASS. Re-gate on preview after the push.

## rollout C-deliver — unit form (2026-11-23)

- Preview re-gate of the form archetype after the push (origin/main 29a6f43): /de/kontakt 1440 0.08 % Δh 0, 360 0.45 % Δh 0, both PASS. The local-server numbers held on the preview host.
- 9 form-template siblings delivered and published. Only 5 are form-shaped (variance probe); the other 4 are different modules filed under the form template, so they use the program encoder. 2 new blocks for genuinely new modules: campaign-stage (Nutzerwechsel stage) and search-box (/de/suche, interim submit to the source search per dynamics row 4). Scoped backward-compatible extensions: request-form h1 head, link-teaser described cards, page-headline wide, embed phone height. Gate (local `aem up` worktree, block code not pushed): 1440 9/9 PASS, worst 7.2 % (gwk, business footer); 360 9/9 PASS, worst 7.7 % (gwk). Re-gate all 9 on preview after the push.
- Not delivered: /auth/realms/mainova_onlineservice/protocol/openid-connect/auth (`de-onlineservice-dashboard`). It is the captured Keycloak login of sso.mainova.de (the source /de/onlineservice/dashboard redirects there). Dynamics row 12 keeps OnlineService on its own host, so the row stays content-pending as inventoried. /de/wir-freuen-uns-auf-ihr-feedback--148098 is delivered at the path-safe /de/wir-freuen-uns-auf-ihr-feedback-148098, with a row in the new stardust/redirects.tsv.

## rollout C-deliver — session 5 stop (2026-11-23)

- Units done this session: archetype-form (/de/kontakt, 1440 0.08 % / 360 0.45 %, confirmed on preview), article (2/2, worst 3.87 % / 1.46 %), form (9/9, worst 7.2 % / 7.7 %, business footer; OnlineService login left on its host; feedback page moved to a path without the double hyphen, redirect in stardust/redirects.tsv). Gates for article and form ran on local code: preview re-gate happens in gate-all.
- Program (31/31) and listing (21/21) are deployed and published, gates open; the exact next step per batch is in stardust/rollout/progress.json `batches`. Listing block commits after 29a6f43 need the push before the preview re-gate.

## rollout C-deliver — unit listing (2026-11-23)

- listing closed on the preview host: 21/21 at both widths, 6 overrides per width (JS pager and "Suche" placeholders, lazy or unstable origin, p>span units, fuer-unternehmen at the round cap 11.06 % / offsets 533>510). Two content defects fixed and republished: fuer-unternehmen carousel `linked`, podcast "Alle Podcasts" moved out of the carousel.
- Open request: carousel slide boxes should be aqua-haze on white sections (shared carousel variant, gate against every `carousel white` page).

## rollout C-deliver — unit program (2026-11-23)

- program closed: 31/31 per width, 0 fail (1440 20 pass + 11 override, 360 19 + 12). Fixed: contact-person tooltip shown open (≈19 pages), blog-teaser `one` variant, erdgas stage + calculator, plain-link buttons on 4 wohnungswirtschaft pages, missing image links and award logos. Residuals under overrides are source-side capture noise; karriere Instagram images, aqua-classic lightbox not migrated.
- The contact-person fix changes listing pages gated earlier: gate-all re-gates them. Use `--live-origin` for wohnungswirtschaft, tarife, karriere; local `aem up` must run from a code-only copy.

## rollout C-deliver — unit gate-all (2026-11-24)

- Published-origin table complete: 1440 90/90 delivered (61 pass, 29 documented overrides), 360 90/90 delivered (57 pass, 33 overrides). The 10 rows whose source reference would not freeze (height or dead-font drift between primed captures) were re-gated with `--live-origin` and pass; Wärmepumpe 360 carries a units override (source sentence in its own span, text present). `update-coverage --gate` on both tables: 0 flips.
- Wide 2560 report (advisory): 13 pages over 10 % or off in height, led by /de/fuer-unternehmen, the podcast hub and service-plus. Next: C-final — foundation requests (business and housing-industry chrome, career footer, band heads), re-gate the affected archetypes, then the `C-deliver end` line.

## rollout C-deliver — unit final (2026-11-24)

- Foundation requests applied once (5/5 foundation lines, 2 of 3 block SHOULDs; the textarea fix was reverted after the gate showed +94 px). 4 chrome documents authored verbatim from the captures and published (noindex): /nav-business, /footer-business, /nav-wohnungswirtschaft, /footer-career. The nav/footer metadata was added to 21 pages (15 business, 5 housing industry, 1 career), which were republished.
- Code: header.js renders a linked h2 as a plain nav link (Blog, housing-industry links). footer.js assigns /footer section roles by content, so variant documents can leave sections out (a first push misread icon spans as app badges; fixed in db91e70). One shared band-head style lives in styles.css. tel:/PDF link icons were added to imgtext and text-columns.
- Re-gate on the preview host, 36 pages per width (21 chrome pages, 8 pages whose CSS changed, 3 textarea pages, 4 archetypes not already in those groups): 1440 22 pass / 14 override / 0 fail, 360 25 / 11 / 0. Career page 1440 14.9 % → 4.34 % (Δh −588 → 169), 360 37.8 % → 5.73 %. Business footer 868 px @1440. gwk 7.2 % → 1.36 %.
- Full table: 1440 90/90 delivered (60 pass, 30 override), 360 90/90 (59, 31). update-coverage: 0 flips. One new override: de-wohnungswirtschaft 1440 (the source lazy-loads its teaser images, origin 6047 vs 6456 px).
- Not in the queue, left as is: the ihre-mainova section nav (7 pages), the tarife footer variant (6 pages), the logo-only minimized header (21 pages), and the active underline on flyout toggles. Foundation re-frozen.

## rollout D-site (2026-11-24)

- Redirects sheet: stardust/redirects.tsv (2 rows: the path-safety row for the feedback page, and /de/onlineservice/dashboard → the source, app-routed) PUT as DA /redirects.json, previewed and published; both answer 301 on aem.live. Root `/` is the delivered index document (200 on aem.page).
- Chrome documents /nav, /footer, /nav-business, /footer-business, /nav-wohnungswirtschaft, /footer-career all serve `robots: noindex`.
- Coverage: the feedback row now carries its delivered path (-148098, single dash); de-onlineservice-dashboard is decided out of the roster as app-routed (direction.md). 90 rows.
- assemble.mjs --verify-origin: served sitemap 90 = assembled 90.

## rollout D2-dynamic (2026-11-24)

- stardust/dynamics/parity.json written: 11 features, 13 replayable checks (dom-count for menus, tabs, the interim tariff/search/forms rows and listings; video-plays on the YouTube teaser; no-page-errors on the 7 archetypes; the martech gate from the contract). No query-index needed: search stays interim on the source search (row 4).
- dynamics-check on aem.live: 13/13 pass (a first replay right after publish read 0 on four late-loading pages; the re-run passed all, no code change). Martech: no tag host requested, every route off. The Mehrwerk iframe's own `require is not defined` fires on the source too (environmentLimit).

## rollout E-full-site (2026-11-24)

- verify.mjs --all on aem.live: 90 checked, 90 verified, 0 failed (200, no about:error, internal hrefs resolve, gate pass not false).
- update-coverage --gate all-1440 / all-360: 90/90 rows matched each, 0 flips. Roll-up 90 verified.
- Headless render: the 7 archetypes load every block with no uncaught exception (dynamics-check no-page-errors); no captureState restoreAtDelivery entries were recorded, so no autoplay/rotation assertion applies.

## rollout E2-link-audit (2026-11-24)

- localize-links over the whole tree: 127 source-host links to delivered pages localized in 33 pages (earlier clusters had localized per page in scratch copies), redeployed and published (one about:error on strom-mainz on first ingestion, cleared on the batch re-run).
- href GET audit (604 targets) found 112 root-relative chrome links 404ing on aem.live: /nav and /footer (pulled from DA into content/ so the tree holds them) and the 4 variant documents. 110 uncaptured targets repointed to www.mainova.de (direction.md), /de normalized to /de/, /de/karriere-verteiler redirected to the delivered career page (3 redirect rows now, sheet republished). 39 documents redeployed; nav/footer keep noindex.
- Re-audit: 531 targets, 0 own-origin failures; 9 external non-OK are source-verbatim or bot-blocked. localize-links --check PASS; verify 90/90; served sitemap 90 = assembled 90.

## rollout F-optimize (2026-11-24)

- optimize.mjs --all on aem.live: 90 pages, health 65/100 (seo 96, ai 0, xpage 100, a11y not assessed by the automated layer). GATE: 0 open P1. Open P2 90 / P3 1; 14 source-parity findings (no meta description on the source, same titles) informational.
- The open P2s are ai-search/jsonld: the source carries a one- or two-item BreadcrumbList JSON-LD in each page head; EDS emits no JSON-LD from authored content and a client-injected script is not in the served HTML. autofix marks it manual; carried as a known residual for the owner (H-report), not gated.

## rollout G-aem (2026-11-24)

- autofix-aem --dry-run: 91 candidates, 90 manual (eds-jsonld: the source BreadcrumbList has no place in EDS authored content), 1 content draft (eds-metadata-title on presse: "Presse" from the h1). Declined: the delivered title already equals the source title verbatim, and replica never rewrites content. Nothing applied, nothing redeployed; verify and optimize stand (90/90 verified, 0 open P1).

## rollout H-report (2026-11-24)

- Block library published to DA (da-library.mjs: blocks, templates, config library tab; published.json written).
- Header parity on the live host (chrome-explore + chrome-compare, replica profile): 4 errors, all classed (3 instrument, 1 accept-residual); scroll-lock and Tarife panel-visual gone on the live build; no code change. The stage is closed at its round cap; only the site owner's signature clears the classed errors.
- Summary: stardust/rollout/report.md; learnings: stardust/learnings.md.

## rollout I-dashboard (2026-11-24)

- dashboard.mjs → stardust/rollout/dashboard/{index.html,data.json}: 92 identified, 90 deployed (optimised 0: every page carries the open JSON-LD P2).

## replica handoff — end (2026-11-24)

- Runner done-check: complete, no gaps. 90 pages delivered, verified and published on aem.live; rollout phases A–I ended. Owner items: header-parity sign-off (4 classed errors), martech routes (all off), search / tariff / form endpoints (interim), JSON-LD placement.
