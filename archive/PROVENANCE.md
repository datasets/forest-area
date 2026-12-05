# Provenance

Retrieved 2026-12-05 by `scripts/fetch.mjs`. No key or login. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`. The terms page was read before the bulk download (see Licence).

## What was fetched

| File here | Source URL | Notes |
|---|---|---|
| `FRA_Years.csv`, `Intervals.csv`, `README.txt` | https://fra-data.fao.org/api/file/bulk-download?assessmentName=fra&cycleName=2025&countryIso=WO | FAO's FRA platform bulk download for the Global Forest Resources Assessment 2025, all 236 countries and areas. The zip holds date-stamped files (`FRA_Years_2026-12-05.csv`, `Intervals_2026-12-05.csv`, `README.txt`, plus per-variable folders and tables on policy, restoration, disturbances and others that this dataset does not use); the three used are stored byte for byte under fixed names. `FRA_Years.csv` has one row per country and year (1990, 2000, 2010, 2015, 2020, 2025) with forest area, land area, naturally regenerating, planted and primary forest (1000 ha) and a flag per value (A official, I imputed by FAO desk study, O missing). `Intervals.csv` has annual averages for expansion, afforestation, natural expansion and deforestation per interval. |
| `fao-statistical-database-terms-of-use.html`, `fao-terms-and-conditions.html` | https://www.fao.org/contact-us/terms/db-terms-of-use/en/ and https://www.fao.org/contact-us/terms/en/ | FAO Statistical Database Terms of Use (CC BY 4.0 plus additional terms; Annex 1 lists the Global Forest Resources Assessments among the corporate statistical databases) and FAO's terms on reuse of web content that they incorporate. |
| `fra-home.html`, `fra-2025-report.html` | https://www.fao.org/forest-resources-assessment/en/ and the FRA 2025 report page on FAO Open Knowledge | Background: FRA home and the report's contents and abstract. |

`sources.json` records each URL, size, sha256 and retrieval date. HTML pages have their `<script>` blocks emptied and the FAO footer's social-profile token (a Toutiao user id) redacted. Only the data files are required in a refresh job; if a page refuses the request the archived copy is kept.

Why the FRA platform and not FAOSTAT's Land Use domain (RL) or the World Bank's WDI forest series: FRA is the original producer. FAOSTAT RL carries the same FRA values (the 2025 world total, 4,140,215 thousand ha, differs from the country sum here by about 0.007% because FAOSTAT's regional totals are FAO's own) but fills the years between the reporting years by interpolation, which this dataset does not.

## What the build does

`scripts/build.mjs` converts thousands of hectares to hectares, computes forest area as a percent of land area, sums the country rows into the world, FAO regions and FAO subregions (the bulk file has no aggregates), and computes net change between reporting years. Deforestation, expansion, afforestation and natural expansion are copied from `Intervals.csv`.

Checks (the build stops if any fails): 236 countries and areas each with six years, no duplicate country-year, forest not above land area, naturally regenerating plus planted equals forest to 0.2%, primary not above naturally regenerating, no negative deforestation or expansion, the world total inside 4.0-4.3 billion ha in 2025 and 4.2-4.5 in 1990, and the six regions adding exactly to the world.

## Licence

FAO's Statistical Database Terms of Use: CC BY 4.0 as complemented by additional terms (no endorsement; no use in or with the promotion of a commercial enterprise or its products; no falsifying or misrepresenting content; credit to FAO in a set form). Quoted in the README. Rufus OKed semi-closed sources on 2026-12-04 (Factory `raw/2026-12-04-closed-sources-ok.md`); here the base licence is open (CC BY 4.0).
