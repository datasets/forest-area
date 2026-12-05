The world has about 4.1 billion hectares of forest, 32% of its land, and about 200 million hectares less than in 1990: a net loss of 5% in 35 years. This dataset gives forest area for 236 countries and areas in 1990, 2000, 2010, 2015, 2020 and 2025 from FAO's Global Forest Resources Assessment 2025, with forest as a share of land, net change per year, naturally regenerating, planted and primary forest, and totals for the world and FAO's regions.

## What stands out

- **Five countries hold more than half the world's forest.** In 2025 Russia has 830 million hectares, Brazil 490 million, Canada 370 million, the United States 310 million and China 230 million: 54% of the total. Forest covers 32% of the world's land, from 49% in South America and 47% in Europe to 22% in Africa and 20% in Asia. In 65 countries and areas it covers half the land or more; French Guiana (96%), Suriname (94%) and Guyana (93%) lead.
- **Net loss has slowed, but not stopped.** The world lost 10.7 million hectares a year in the 1990s, about 3.6 million a year in the 2000s, 3.9 million in 2010-2015, 3.2 million in 2015-2020 and 5.0 million in 2020-2025 (net of forest that grew back or was planted).
- **Brazil accounts for about two thirds of the net loss since 1990.** It went from 618 million to 486 million hectares, down 132 million (21%). Next are the DR Congo (21 million), Indonesia (20 million), Tanzania (15 million), Angola (14 million) and Myanmar (12 million, an FAO estimate). Paraguay lost the highest share among these big losers: 1.7% a year. In 2020-2025 Brazil's loss (3.3 million a year) was again the world's largest, ahead of Angola and Tanzania (0.5 million each).
- **Africa and South America lost forest; Europe and Asia gained.** Since 1990 net change was -180 million hectares in South America and -117 million in Africa, against +48 million in Asia and +41 million in Europe. North and Central America is about level (+5 million) and Oceania slightly down.
- **China added the most forest.** China added 70 million hectares, from 157 million to 227 million (+45%), more than the next nine gainers combined; Russia added 21 million, India 9 million, Canada 8 million and the United States 6 million. In total 98 countries lost forest, 100 gained and 38 are unchanged: losses add up to 360 million hectares, gains to 157 million.
- **Planted forest is up 70%, natural forest is down.** Planted forest rose from 185 million to 314 million hectares (8% of all forest); naturally regenerating forest fell from 4.14 billion to 3.82 billion.
- **Primary forest, the least disturbed kind, is 1.2 billion hectares in the 167 countries that report it.** Russia (307 million), Brazil (225 million) and Canada (200 million) hold 62% of that; the DR Congo has 100 million and Indonesia 47 million. In the 161 countries that report it in both 1990 and 2025 it fell from 1,238 million to 1,128 million.

## Data

- `data/forest-area.csv`: one row per country or area and FRA reporting year (236 areas x 6 years = 1,416 rows). Columns: `iso3`, `name`, `fao_region`, `fao_subregion`, `year`, `forest_area_ha`, `forest_area_mha`, `forest_pct_land`, `land_area_ha`, `naturally_regenerating_ha`, `planted_ha`, `primary_ha`, `forest_area_source`. Hectares are whole hectares (FRA reports thousands of hectares to two decimals). Blank means the country did not report that part.
- `data/forest-area-regions.csv`: the world, FAO's six regions (Africa, Asia, Europe, North and Central America, Oceania, South America) and nine subregions by year, summed from the country rows. Region and subregion are flagged by `level`; do not add levels together.
- `data/forest-change.csv`: net change in forest area by country for each FRA interval (1990-2000, 2000-2010, 2010-2015, 2015-2020, 2020-2025) and for 1990-2025, in hectares, million hectares, hectares a year and percent a year, plus deforestation, forest expansion, afforestation and natural expansion as the countries reported them to FRA.

FRA collects data only for these six reference years; there are no annual values. Years between them are not estimated here.

## Caveats

- **Net change is not deforestation.** Forest area falls when forest is cleared and rises when it is planted or regrows, so a country can clear a lot and still show a gain. FAO's report puts the global rate of deforestation at nearly 11 million hectares a year; the net loss is smaller because forest also expands, by planting and natural regrowth. The deforestation and expansion columns come from the country reports and are blank for about half the countries (112 of 236 report no deforestation figure for 2020-2025), so they cannot be summed to a world total.
- **A forest is a definition, not a satellite picture.** FRA counts land of more than 0.5 hectares with trees taller than 5 metres and more than 10% canopy cover (or trees able to reach those thresholds), excluding land mainly in agricultural or urban use. Plantations, including rubber, count; oil palm and fruit orchards do not.
- **Countries report for themselves.** Values are the country's official figures; 42 countries and areas did not report and FAO estimated them by a desk study (mostly small territories, but also Myanmar, Ukraine, Belarus, North Korea, Greece and Afghanistan) (`forest_area_source` says which). Countries revise past years in each assessment, so 1990 here is the 1990 of the 2025 assessment and differs from older FRA editions: do not splice with FRA 2020.
- **Primary forest is incomplete.** Only 167 of 236 countries report it in 2025 and 163 in 1990; the regional and world totals are sums over reporters, a floor. `countries_reporting_primary` gives the count.
- **Land area is FRA's land area** (excluding inland water), which differs slightly from other sources and, for some countries, between years; `forest_pct_land` divides by the land area of the same year.
- **Hong Kong, Macao and Taiwan have no rows of their own**; FRA lists 236 countries and areas. `China` is as FRA reports it.
- **Region names are FAO's**, not the UN's: for example Mexico sits in North and Central America and Russia in Europe.

## Source and licence

FAO, [Global Forest Resources Assessment 2025](https://www.fao.org/forest-resources-assessment/en/), from the FRA platform bulk download (`https://fra-data.fao.org/api/file/bulk-download?assessmentName=fra&cycleName=2025&countryIso=WO`), retrieved 5 December 2026 and archived in `archive/` (the `FRA_Years` and `Intervals` files). This is the producer's own platform, not a republisher such as the World Bank or Our World in Data.

Terms, recorded as published (retrieved 5 December 2026). FAO, [Statistical Database Terms of Use](https://www.fao.org/contact-us/terms/db-terms-of-use/en/), which list the Global Forest Resources Assessments among FAO's corporate statistical databases:

> FAO encourages you to use datasets contained in FAO corporate statistical databases for research, statistical, scientific and evidence-based decision-making purposes. You may access, download, create copies, adapt and re-disseminate datasets subject to these Database terms. Unless specified otherwise in their metadata or webpage, all datasets disseminated through FAO corporate statistical databases (see examples in Annex 1) are licensed under the Creative Commons Attribution-4.0 International licence (CC BY 4.0) available here as complemented by the Terms of Use outlined below.

The additional terms: datasets "shall not be used for or in conjunction with the promotion of a commercial enterprise and/or its product(s) or services (s), and/or in any way that suggests that FAO endorses any specific company, products or services", and you "shall not use FAO datasets in a manner that falsifies or misrepresents their content". On attribution: "The citation must follow the following format: 'FAO. [YYYY (year of last update)]. [Name of database: Name of dataset OR Name of database]. [Accessed on [DD Month YYYY]]. [URL] Licence: CC-BY-4.0.'" The FRA bulk download's own README asks: "FAO. Year of the download. Global Forest Resources Assessment. URL. Accessed on: date-of-the-download".

Cite as: FAO. 2026. Global Forest Resources Assessment 2025. Accessed on 5 December 2026. https://fra-data.fao.org Licence: CC-BY-4.0.

Changes made here: hectares converted from thousands of hectares, shares of land computed from forest and land area, net change computed from the forest areas, and regional and world rows summed from the countries. FAO has not endorsed these changes.

## Upkeep

Living, updated annually. FRA reports every five years, but FAO revises country submissions on the platform between assessments, so a monthly GitHub Action (`.github/workflows/update.yml`) re-fetches the bulk download and rebuilds the CSVs; when the data changed it pushes a review branch and opens an issue rather than committing to `main`, because this README and the chart labels quote figures. `scripts/fetch.mjs` and `scripts/build.mjs` rebuild everything from the source; `scripts/recompute.mjs` prints every number quoted here. The next assessment (FRA 2030) will need the cycle name changed in `scripts/fetch.mjs`.
