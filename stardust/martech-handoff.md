# Martech hand-off

Everything below is scaffolded **off**. To ship it, set `enabled: true` on each route in `stardust/martech-contract.json`, then re-run `deploy/scripts/martech-scaffold.mjs` and `dynamics/scripts/dynamics-check.mjs` to confirm the enabled tags load. Enabled tags load on `www.mainova.de` only; preview with `?martech=on` (add `&consent=accept` to grant every category).

## Consent

- **CMP:** the Tealium consent manager, built into the Tealium iQ library (`utag.js`, cookie `CONSENTMGR`, banner button `#grant_full_submit`). It is not a separate CMP script, so `consent.cmp` stays null: enabling the `tealium` route brings the banner and the consent store with it.
- **Model `per-tag`:** every Tealium tag carries its own consent category (`tcat` in `utag.loader.cfg`), so the tag manager gates its own tags. Keep each route `category` null.
- **Categories:** live in the Tealium profile (`mainova.de/prod`); nothing is re-implemented on the site.

## Routes

| id | vendor | src | load | enabled |
|---|---|---|---|---|
| `tealium-sync` | Tealium iQ | `https://tags.mainova.de/mainova.de/prod/utag.sync.js` | head, synchronous on the source | false |
| `tealium` | Tealium iQ | `https://tags.mainova.de/mainova.de/prod/utag.js` | every page | false |
| `varify` | Varify.io (A/B testing) | `https://ab.mainova.de/varify.js` | head on the source | false |

Also seen, loaded by the tag manager (confirm each still fires once Tealium is on): Google Tag Manager / gtag (Tealium tag 105).

Note: `tags.mainova.de` and `ab.mainova.de` are first-party CNAMEs. They answer for the new host only when the owner keeps them pointed at Tealium / Varify and allows the new origin in their configuration (CSP on the source: `*.mainova.de`, `*.etracker.com`, `*.abtasty.com`).

## Rewrite before go-live

- Tealium load/send conditions (`utag.cond[…]` in `utag.loader.cfg`) read page variables; check every condition that depended on old URL paths or DOM selectors against the new pages (read from `stardust/martech/tags/tealium-utag.js`).
- Varify experiments target old URLs and selectors; re-target them on the new markup.

## Data layer

The source pages expose `dataLayer` and `utag_data`; keep the same global names.
The inline `utag_data` object (page name, page type, content section…) must be pushed by the new pages with the same keys before `utag.js` loads — ask the owner for the tagging plan (each variable, its values per page type).
