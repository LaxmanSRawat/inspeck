# Probe results (Friday 2026-12-11, about midnight ET)

## String (`POST https://request.usestring.ai/v1/fetch`, body `{"url": ...}`)

Returns `{statusCode, headers, data}` where `data` is the raw page HTML. We parse it ourselves.

| Site | Page | Result | Time | What we can parse |
|---|---|---|---|---|
| Craigslist | search (`newyork.craigslist.org/search/mnh/apa?query=east village`) | 200 | 1.5 s | JSON-LD `ld_searchpage_results`: 58 items with lat/lng, beds, baths, title. Static `<li class="cl-static-search-result">` has URL, price, neighborhood |
| Craigslist | listing | 200 | 0.6 s | `#postingbody` text, price, `data-latitude/longitude`, attrs (BR/Ba). **No street address and no floor** in the sample; coordinates are approximate |
| StreetEasy | search (`/for-rent/east-village`) | 200 | 20 s | JSON-LD per listing: full street address, unit (`#3C`), zip, lat/lng, beds, baths, URL |
| StreetEasy | listing | 200 | 0.8 s | JSON-LD `RealEstateListing`: name with unit, description, price |
| Zillow | search | 200 | 0.9 s | page returned (618 KB), not parsed yet |

**Consequence:** StreetEasy works through String and gives exact address plus unit, which the floor highlight and BBL lookup need. Craigslist lacks an address. Proposal: make StreetEasy the primary paste target (as in the original demo script) and keep Craigslist as the second site using its coordinates.

## NYC Open Data (no token yet, all worked unthrottled)

Confirmed dataset IDs: HPD violations `wvxf-dwi5` (has `story` = floor), HPD complaints `ygpa-z7cr`, 311 `erm2-nwe9` (has `bbl`), DOB permits `ipu4-2q9a`, DOB NOW filings `w9ak-ipjd`, DOB complaints `eabe-havv`, PLUTO `64uk-42ks`, building footprints `5zhs-2jue`. GeoSearch v2 returns `addendum.pad.bbl` and `.bin`.

## Demo building candidates (from the live StreetEasy East Village page)

| Listing | Rent | Claims in listing | Record |
|---|---|---|---|
| **234 East 14th Street #3C** (BBL 1004690025, BIN 1006904, 6 floors, built 1920) | $3,700 | "you don't hear anything outside", "elevator building", "renovated bathroom", "brand new fridge" | 49 open HPD violations; since 2024: 12 heat/hot water and 10 noise 311 complaints |
| 322 East 11th Street #4 (BBL 1004520019) | $3,995 | "luxury", "comfort", furnished | 119 open HPD violations, heat violations on floor 6, floor spread 0:12, 1:24, 6:18 |

Recommended demo: **234 E 14th #3C**. The "quiet" claim against noise complaints and "heat" against 12 heat complaints read instantly on video. Listings can disappear, so the parsed listing gets cached as a fixture.
