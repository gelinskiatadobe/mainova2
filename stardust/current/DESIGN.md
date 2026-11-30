---
name: Mainova
description: Frankfurt's regional utility — navy and sky blue, red pill CTAs, bold Source Sans headlines over Roboto text.
colors:
  mainova-blue: "#002c77"
  chambray: "#335692"
  horizon: "#6680ad"
  mainova-newblue: "#0097d3"
  turquoise-blue: "#66c2e6"
  cornflower: "#99d7ef"
  himmel-5: "#ccebf7"
  polar: "#e5f3fa"
  catskill-white: "#e1eaf0"
  aqua-haze: "#f0f5f7"
  mainova-red: "#d82130"
  tamarillo: "#a20c18"
  sunglow: "#ffcc33"
  green-haze: "#00925b"
  tundora: "#4d4d4d"
  mineshaft: "#333333"
  dove-gray: "#666666"
  alto: "#d9d9d9"
  white: "#ffffff"
typography:
  display:
    fontFamily: "source-sans-bold, sans-serif"
    fontSize: "clamp(2.5rem, 5vw, 3.75rem)"
    fontWeight: 700
    lineHeight: 1.1
  headline-lg:
    fontFamily: "source-sans-bold, sans-serif"
    fontSize: "clamp(2rem, 3.33333vw, 2.5rem)"
    fontWeight: 700
    lineHeight: 1.2
  headline-md:
    fontFamily: "source-sans-bold, sans-serif"
    fontSize: "clamp(1.5rem, 2.66667vw, 2rem)"
    fontWeight: 700
    lineHeight: 1.2
  headline-sm:
    fontFamily: "source-sans-bold, sans-serif"
    fontSize: "clamp(1.125rem, 2vw, 1.5rem)"
    fontWeight: 700
    lineHeight: 1.3
  label:
    fontFamily: "source-sans-semi, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.5rem
  body:
    fontFamily: "Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.5
rounded:
  md: "8px"
  pill: "100px"
spacing:
  space-1: "4px"
  space-2: "8px"
  space-3: "12px"
  space-4: "16px"
  space-6: "24px"
  space-8: "32px"
  space-10: "40px"
  space-12: "48px"
  space-15: "60px"
  space-16: "64px"
  space-20: "80px"
components:
  button-primary:
    backgroundColor: "{colors.mainova-red}"
    textColor: "{colors.white}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "10px 28px"
---

<!-- stardust:provenance
writtenBy: stardust:extract
writtenAt: 2026-11-23T08:55:00Z
readArtifacts: stardust/current/assets/css/oeb.css (custom properties, headline-* scale, .btn), stardust/current/pages/de.json#customProps, stardust/current/_crawl-log.json#visionCheck
synthesizedInputs: []
-->

## Overview

Descriptive snapshot of www.mainova.de as captured on 2026-11-23. A utility brand system built from a token sheet of named colours (`--color-*`), a 4-px spacing scale (`--space-*`) and a fluid `headline-*` type scale. Pages are stacked full-width modules on white and pale blue-grey (`#f0f5f7`) surfaces, inside a 1152 px content container, closed by a large navy footer.

## Colors

Navy `mainova-blue #002c77` carries headlines, the header and the footer. `mainova-newblue #0097d3` is the accent for icons, links and split-banner panels. `mainova-red #d82130` is reserved for primary calls to action. Body text is `tundora #4d4d4d`. Surfaces alternate white with `aqua-haze #f0f5f7` and `polar #e5f3fa`.

## Typography

Headlines: Source Sans Pro Bold (`source-sans-bold`), fluid `clamp()` sizes from `headline-xs` (1–1.25rem) to `headline-xxxl` (2.5–6.25rem). Labels and eyebrows: Source Sans Pro SemiBold. Body and buttons: Roboto 400/700, 1rem/1.5. All faces are self-hosted open-licence files.

## Layout

Breakpoints (source): 768, 1024, 1240, 1440 px (mobile-first `min-width`, with `max-width: 767/1023` overrides). Content container max-width 1152 px; narrower text measures at 680 and 760 px. Sections stack vertically; grids of 2–4 teaser cards on desktop collapse to one column (or a swipe carousel) on mobile.

## Elevation & Depth

Mostly flat; cards sit on tinted surfaces. Overlays (navigation flyout, consent dialog) use a dimming layer.

## Shapes

Buttons and chips are pills (`border-radius: 100px`, 2 px border). Cards and images are square-cornered or lightly rounded; round portrait crops in the contact module; circular numbered step markers.

## Components

- Header: portal row (Für Zuhause / Für Unternehmen / Für die Wohnungswirtschaft / Über Mainova / Karriere), main navigation with mega-flyouts (Tarife, Lösungen, Service, Wissenswertes), logo on a navy tab.
- Photo hero with title band; tariff calculator (tabs Strom / Erdgas / Wärmestrom, PLZ, household size, consumption).
- Teaser cards (image, headline, text, arrow link), split banners (image + navy/sky-blue panel with button), icon USP rows, award badges, FAQ accordions, carousels, numbered steps, contact-person block, footer link columns + app badges + social icons.

## Do's and Don'ts

- Do keep red for primary actions only.
- Do keep navy headlines on white/tinted surfaces.
- Don't introduce new colours outside the `--color-*` sheet.
