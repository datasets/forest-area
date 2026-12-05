# Fact check: forest-area

Claims to check: the README lede and "What stands out", the coverage counts, the `description`, the three `views` (titles, descriptions, chart labels, the 1990-2025 cut-offs of -7 and +3 million hectares) and the quoted terms against the archived pages.

Recompute every number from the CSVs (Node 18+, no dependencies):

```sh
node scripts/recompute.mjs
```

and rebuild from the archive: `node scripts/build.mjs` (must leave `data/` unchanged: `git diff --stat data/`).

Independent cross-checks from the archive (not via our reader): in `archive/FRA_Years.csv` the column `1a_forestArea` (1000 ha) for Russian Federation is 832,629.93 in 2025, Brazil 486,086.64 and China 227,153.00; the sum of the 236 country rows is about 4,140,490 (thousand ha) in 2025 and 4,343,534 in 1990. The live platform should agree unless revised: https://fra-data.fao.org (download the bulk file, `FRA_Years_*.csv`).

Claims not in the data: the quoted terms (https://www.fao.org/contact-us/terms/db-terms-of-use/en/; archived in `archive/`); FRA's definition of forest (FRA 2025 terms and definitions; the archived report page `archive/fra-2025-report.html` is the table of contents and abstract only); FAO's statement that deforestation is "nearly 11 million hectares per year" (abstract in `archive/fra-2025-report.html`).
