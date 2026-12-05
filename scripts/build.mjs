// Build data/*.csv from the archived FRA 2025 bulk download (archive/FRA_Years.csv, archive/Intervals.csv).
//   node scripts/build.mjs        (Node 18+; no packages)
//
// FRA reports in 1000 ha; this converts to hectares. Regional and world rows are sums of the country rows
// (the bulk file has none). The build stops if a check fails.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const A = (f) => join(ROOT, "archive", f);
const YEARS = [1990, 2000, 2010, 2015, 2020, 2025];
const PERIODS = ["1990-2000", "2000-2010", "2010-2015", "2015-2020", "2020-2025"];
const EXPECT_COUNTRIES = 236;
const fail = (m) => { throw new Error("CHECK FAILED: " + m); };

function parseCsv(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f.replace(/\r$/, "")); rows.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f || row.length) { row.push(f.replace(/\r$/, "")); rows.push(row); }
  const h = rows.shift().map((x) => x.replace(/^﻿/, ""));
  return rows.filter((r) => r.length > 1).map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]])));
}
const years = parseCsv(readFileSync(A("FRA_Years.csv"), "utf8"));
const intervals = parseCsv(readFileSync(A("Intervals.csv"), "utf8"));
const num = (s) => (s === "" || s === undefined ? undefined : Number(s));
const ha = (k) => (k === undefined ? undefined : Math.round(k * 1000));
const fmt = (n, d) => (n === undefined || Number.isNaN(n) ? "" : String(Number(n.toFixed(d))));
const csvq = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const write = (f, t) => writeFileSync(join(ROOT, "data", f), t.map((r) => r.map((c) => csvq(String(c ?? ""))).join(",")).join("\n") + "\n");
const flagName = (f) => (f === "A" ? "reported" : f === "I" ? "FAO estimate" : "");

// Country table.
const T = new Map(); // `${iso3}|${year}` -> row
const meta = new Map(); // iso3 -> {name, region, subregion, m49}
const rows = [];
for (const r of years) {
  const y = Number(r.year);
  if (!YEARS.includes(y)) fail(`unexpected year ${r.year}`);
  if (!/^[A-Z]{3}$/.test(r.iso3)) fail(`bad iso3 "${r.iso3}" for ${r.name}`);
  meta.set(r.iso3, { name: r.name, region: r.regions, subregion: r.subregions, m49: r.m49 });
  const o = {
    iso3: r.iso3, year: y, forest: ha(num(r["1a_forestArea"])), land: ha(num(r["1a_landArea"])),
    nat: ha(num(r["1b_naturallyRegeneratingForest"])), planted: ha(num(r["1b_plantedForest"])), primary: ha(num(r["1b_primary"])),
    source: flagName(r["1a_forestArea_flag"]),
  };
  if (o.forest === undefined || o.land === undefined || !o.source) fail(`${r.name} ${y}: missing forest area, land area or flag`);
  T.set(`${r.iso3}|${y}`, o);
  rows.push(o);
}
const isos = [...meta.keys()].sort((a, b) => meta.get(a).name.localeCompare(meta.get(b).name, "en"));
if (isos.length !== EXPECT_COUNTRIES) fail(`${isos.length} countries, expected ${EXPECT_COUNTRIES}`);
if (T.size !== EXPECT_COUNTRIES * YEARS.length) fail(`duplicate or missing country-year rows (${T.size})`);

const main = [["iso3", "name", "fao_region", "fao_subregion", "year", "forest_area_ha", "forest_area_mha", "forest_pct_land", "land_area_ha", "naturally_regenerating_ha", "planted_ha", "primary_ha", "forest_area_source"]];
for (const iso of isos) for (const y of YEARS) {
  const m = meta.get(iso), o = T.get(`${iso}|${y}`);
  main.push([iso, m.name, m.region, m.subregion, y, o.forest, fmt(o.forest / 1e6, 3), o.land > 0 ? fmt((o.forest / o.land) * 100, 2) : "", o.land, o.nat, o.planted, o.primary, o.source]);
}

// Regions: sums of countries. A part (natural, planted, primary) is summed over the countries that report it.
const groups = [["World", "world", () => true]];
for (const reg of [...new Set([...meta.values()].map((m) => m.region))].sort()) groups.push([reg, "region", (m) => m.region === reg]);
for (const sub of [...new Set([...meta.values()].map((m) => m.subregion).filter(Boolean))].sort()) groups.push([sub, "subregion", (m) => m.subregion === sub]);
const reg = [["name", "level", "year", "forest_area_ha", "forest_area_mha", "forest_pct_land", "land_area_ha", "naturally_regenerating_ha", "planted_ha", "primary_ha", "countries", "countries_reporting_primary"]];
const R = new Map();
for (const [name, level, test] of groups) for (const y of YEARS) {
  const members = isos.filter((i) => test(meta.get(i))).map((i) => T.get(`${i}|${y}`));
  const s = (k) => members.reduce((a, o) => a + (o[k] ?? 0), 0);
  const o = { forest: s("forest"), land: s("land") };
  R.set(`${name}|${y}`, o);
  reg.push([name, level, y, o.forest, fmt(o.forest / 1e6, 3), fmt((o.forest / o.land) * 100, 2), o.land, s("nat"), s("planted"), s("primary"), members.length, members.filter((m) => m.primary !== undefined).length]);
}

// Change table: net change from the forest area in the two FRA years; deforestation and expansion as
// reported in FRA's Intervals file (about half of countries report them).
const chg = [["iso3", "name", "fao_region", "fao_subregion", "period", "start_year", "end_year", "forest_start_ha", "forest_end_ha", "net_change_ha", "net_change_mha", "net_change_ha_per_year", "annual_change_pct", "deforestation_ha_per_year", "expansion_ha_per_year", "afforestation_ha_per_year", "natural_expansion_ha_per_year"]];
const I = new Map();
for (const r of intervals) {
  if (!PERIODS.includes(r.year)) fail(`unexpected interval ${r.year}`);
  I.set(`${r.iso3}|${r.year}`, r);
}
if (I.size !== EXPECT_COUNTRIES * PERIODS.length) fail(`Intervals has ${I.size} rows`);
const periods = [...PERIODS, "1990-2025"];
for (const iso of isos) for (const p of periods) {
  const [a, b] = p.split("-").map(Number), s = T.get(`${iso}|${a}`), t = T.get(`${iso}|${b}`), m = meta.get(iso), n = b - a;
  const net = t.forest - s.forest;
  const rate = s.forest > 0 && t.forest > 0 ? (Math.pow(t.forest / s.forest, 1 / n) - 1) * 100 : undefined;
  const iv = I.get(`${iso}|${p}`);
  const g = (k) => ha(num(iv?.[k]));
  chg.push([iso, m.name, m.region, m.subregion, p, a, b, s.forest, t.forest, net, fmt(net / 1e6, 3), Math.round(net / n), fmt(rate, 3), g("1d_deforestation"), g("1d_expansion"), g("1d_afforestation"), g("1d_nat_exp")]);
}

// CHECKS
for (const o of rows) {
  if (o.forest > o.land) fail(`${o.iso3} ${o.year}: forest above land`);
  if (o.nat !== undefined && o.planted !== undefined && Math.abs(o.nat + o.planted - o.forest) > Math.max(2000, o.forest * 0.002)) fail(`${o.iso3} ${o.year}: natural + planted is ${o.nat + o.planted}, forest ${o.forest}`);
  if (o.primary !== undefined && o.nat !== undefined && o.primary > o.nat + 2000) fail(`${o.iso3} ${o.year}: primary above naturally regenerating`);
}
for (const r of intervals) for (const k of ["1d_deforestation", "1d_expansion", "1d_afforestation", "1d_nat_exp"]) if (num(r[k]) < 0) fail(`${r.iso3} ${r.year} negative ${k}`);
const w25 = R.get("World|2025").forest, w90 = R.get("World|1990").forest;
if (w25 < 4.0e9 || w25 > 4.3e9 || w90 < 4.2e9 || w90 > 4.5e9) fail(`world totals out of range: ${w90}, ${w25}`);
const regTotal = (y) => groups.filter((g) => g[1] === "region").reduce((a, g) => a + R.get(`${g[0]}|${y}`).forest, 0);
for (const y of YEARS) if (regTotal(y) !== R.get(`World|${y}`).forest) fail(`regions do not add to the world in ${y}`);

mkdirSync(join(ROOT, "data"), { recursive: true });
write("forest-area.csv", main);
write("forest-area-regions.csv", reg);
write("forest-change.csv", chg);
console.log(`forest-area.csv ${main.length - 1} rows, forest-area-regions.csv ${reg.length - 1}, forest-change.csv ${chg.length - 1}; world ${w90} -> ${w25} ha`);
