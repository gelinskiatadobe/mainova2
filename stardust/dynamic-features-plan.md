<!-- stardust provenance: skill=stardust:replica (dynamics Phase 3) · 2026-11-23 · from stardust/dynamic-features.md -->
# Dynamic features — plan

| phase | rows | deliverable | authoring contract | verification | owner decision | effort |
|---|---|---|---|---|---|---|
| interactive (foundation) | 1, 2 | header block (mega menus, drawer, search box), tabs / tooltip / stepper JS in their blocks | nav document; block tables | chrome-compare against `stardust/chrome/header-contract.json`; block-roundtrip | none | M |
| forms | 3, 4, 5 | tariff-calculator widget (submit → source tariff result), search widget (submit → source search), form blocks with blocked submission + notice | widget config (`data-*`), form block rows | dynamics-check `forms` | rows 3, 4, 5 | M |
| embeds | 6, 7 | iframe and video embeds with the captured src | embed block rows | dynamics-check `embed` | none | S |
| capture | 8, 9, 10, 13 | settled content as authored rows; page metadata for a later index | page metadata | content-diff | rows 8, 9, 13 | S |
| tags | 11 | `scripts/martech.js` scaffolded off, contract + hand-off | `stardust/martech-contract.json` | dynamics-check `martech` (no tag host requested on `/`) | row 11 | S |
| app links | 12 | OnlineService links kept absolute to the source host | links in nav/footer/content | link audit | row 12 | S |
