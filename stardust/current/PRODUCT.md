<!-- stardust:provenance
writtenBy: stardust:extract
writtenAt: 2026-11-23T08:50:00Z
readArtifacts: stardust/current/pages/*.json, stardust/current/_crawl-log.json, stardust/current/assets/css/oeb.css
synthesizedInputs: []
-->
# Product

<!-- impeccable:product-schema 1 -->

## Platform

web — www.mainova.de, German-language corporate and retail site of Mainova AG (Frankfurt am Main), served from a CoreMedia-style CMS (`/resource/crblob/…` assets, `/resource/themes/mainova/css/…`). 92 of the 100 planned pages were captured live; 8 planned URLs answer 404 on the source.

## Users

- Private households in Frankfurt / Rhine-Main and nationwide looking for electricity, gas, district heating and water tariffs (home, tariff pages, 14 regional "Stromanbieter in <city>" pages).
- Existing customers who need self-service: meter readings, move/tenant change, OnlineService login, contact forms, FAQ.
- Business customers ("Für Unternehmen"): energy procurement, contracting, e-mobility, efficiency, B2B blog.
- Housing industry ("Für die Wohnungswirtschaft"): property managers, housing companies, developers.
- Journalists, investors, applicants (Presse, Über Mainova, Karriere).

## Product Purpose

Sell and service energy contracts (Strom, Erdgas, Wärme, Wasser) and energy solutions (PV, heat pump, wallbox, HEMS), and present Mainova as Frankfurt's reliable regional utility. The tariff calculator ("Jetzt passenden Tarif finden": PLZ, household size, consumption) is the primary conversion entry on home, tariff and city pages.

## Positioning

"Energietarife voller Vorteile" — a regional, service-strong utility with nationwide supply: awards ("Unsere Auszeichnungen"), the Mainova Plus benefit programme, 24/7 OnlineService and personal advisors ("Wir sind persönlich für Sie da").

## Capabilities and Constraints

- Tariff calculator and availability checks call Mainova back-end services (host-bound; see the dynamics triage).
- Forms: contact, tenant change, feedback, access-data request, B2B contact, consultation requests.
- Tealium iQ (utag) tag management with its own consent manager (CONSENTMGR); analytics and marketing tags behind it.
- Video (YouTube), podcast embeds, review widget (TrustedShops).

## Brand Commitments

- Register: `brand` (marketing/service site).
- Observed personality: trustworthy, regional, service-minded, pragmatic. Navy (`#002c77`) + sky blue (`#0097d3`) with red (`#d82130`) calls to action; bold Source Sans Pro headings, Roboto body.
- Observed anti-references: none stated by the source.

## Evidence on Hand

- `stardust/current/pages/<slug>.json` + `.html` — 92 live captures (Playwright, consent accepted).
- `stardust/current/assets/screenshots/<slug>.png` — full-page captures.
- `stardust/current/assets/css/oeb.css` — the site stylesheet.
- `stardust/current/assets/fonts/` — Source Sans Pro 600/700/italic, Roboto 300/400/700/italics (open licences).
- `stardust/current/assets/logo.svg`, `logo-blue.svg`, `favicon.ico`.
- `stardust/current/_computed-styles.json` — style census.

## Product Principles

_provenance: inferred — from the recurring page modules and CTA copy._

- Every page leads to a concrete next step: tariff calculation, a form, or a personal contact.
- Regional proof (Frankfurt, awards, customer reviews) backs every offer.
- Service first: self-service links (meter reading, move, OnlineService) are always one click away in header and footer.

## Accessibility & Inclusion

The source publishes an accessibility statement (`/de/barrierefreiheit`), a "Zum Seiteninhalt springen" skip link, and labelled navigation landmarks.
