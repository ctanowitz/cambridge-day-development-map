# Release notes: Cambridge Day Development Map

**Version 1.0, December 29, 2026**
Map: https://ctanowitz.github.io/cambridge-day-development-map/

This version maps 167 places covered in 237 Cambridge Day development articles
published from 2020 through 2026. These notes explain where the information came
from, how each place got its color, and how each row in the underlying
spreadsheet was decided.

**The short version:** the facts come from Cambridge Day's own articles. An AI
model (Claude) read them to pick out addresses, subjects, types and dollar values,
and scripts checked its answers where they could. Samples and borderline cases were
reviewed, but no editor has checked every row. Please treat the map as a guide to
the coverage, not as an official record of development.

## By the numbers

| | |
|---|---|
| Articles read | 348 (January 5, 2020 to December 23, 2026) |
| Rows in the spreadsheet | 464 (one for each site in each article) |
| Rows with an address | 356 |
| Primary / secondary | 305 / 51 |
| Rows with a dollar value | 136 |
| Rows on the map | 305, from 237 articles |
| Places on the map | 167: 122 in Cambridge, 43 in Somerville, 2 in Boston |

## How it was built

1. **Articles.** Three WordPress exports supplied every published story filed under
   Development, Commercial Development or Residential Development. Duplicates were
   merged and one unpublished draft was skipped.
2. **Sites.** Claude read each article and listed the sites it was centrally about,
   with the address the article gave.
3. **Locations.** Each address was looked up in Google Places and checked.
4. **Subject and value.** Claude reread each article that had an address, to judge
   whether the address was a main subject and whether the article gave a dollar
   figure for it.
5. **Spreadsheet.** Everything went into a Google Sheet, where it can be corrected.
6. **Map.** A script copies the primary rows to the map. The background map is
   OpenStreetMap data, drawn with MapLibre and OpenFreeMap.

The map is a snapshot. New articles and spreadsheet corrections appear only after
someone runs the update steps in the [README](README.md).

## What each dot shows

- **One dot is one place**, with every primary article about it.
- **Bigger dots have more articles.** There are three sizes: 1-2 articles, 3-7, and 8
  or more. Size says nothing about how large or expensive a project is.
- **Color is the type of place** (see below).
- **The year menu goes by publication date**, not when a project was proposed,
  approved or built. Choosing a year also limits dot sizes, the list and popups to
  that year's articles.
- **"Approximate location"** appears on 17 places whose address was found only by
  name and hasn't been confirmed.

## How places were categorized

| Color | Type | Places | What it covers |
|---|---|---|---|
| Blue | Residential | 80 | Homes are the main use, including public and affordable housing |
| Red | Commercial | 56 | Offices, labs, shops, restaurants, hotels, private utilities |
| Yellow | Academic | 14 | Owned, developed or mainly used by a university or college |
| Purple | General development | 9 | A major mix of homes and business, something else, or not stated |
| Green | Public | 8 | Parks, streets, transit, public schools, city buildings |

Claude read each place's articles and used the first rule that fit:

1. Public or affordable housing is **residential**, whoever owns the land.
2. University and college projects are **academic**, including dorms and private-use
   buildings the school itself is developing. A private project with a university
   tenant is not academic.
3. Publicly owned facilities and land are **public**.
4. If homes are the main use, it is **residential**, even with shops downstairs.
5. If business is the main use, it is **commercial**.
6. Anything else is **general development**.

**The newsroom's own category comes first in one case.** If a place's stories were
filed under Commercial or Residential Development (but not both), that label is
used, unless the place is academic or public. This decided 14 of the 167 places. Most
stories are filed only under Development, so the articles decided the rest.

If plans changed over time, the most recent plan counts. A place has one color, even
if its use has changed.

## How each row was decided

**One row is one site in one article.** An article about three sites has three rows,
and a site covered in five articles has five.

### Address

- An address given in the article is used as written. A script confirmed that its
  number and street really appear in the text. This covers 254 rows.
- If the article names a site but gives no address ("Jefferson Park"), the name was
  matched to one. Those 102 rows are marked **needs checking**. Their addresses came
  from other Cambridge Day articles (38), Cambridge's public development records (36)
  and Google Places (28).
- If neither worked, the row says **no address**. Of these 108 rows, 92 are about
  policy, zoning or people rather than one identifiable site. The other 16 name a
  site that couldn't be located.

### Latitude and longitude

A location was accepted only if it was in Cambridge, Somerville, Arlington or Boston.
Most had to match the street and number exactly. Looser matches are marked "Review"
in the Location Check column; there is one.

### Subject: primary or secondary

- **Primary:** the address is what the article is mainly about.
- **Secondary:** the site is background, an example in a policy story, a neighbor, or
  only listed; or the article shows that the address belongs to a different place.
- **Articles covering several sites:** a site is primary only if it gets its own item
  or at least two sentences. An earlier rule counted every address in a roundup, which
  put one article about Central Square's city-owned lots at 13 places. It now appears
  at three.
- **Blank:** the row has no address.

Only primary rows are on the map. Secondary rows stay in the spreadsheet.

### Value

The dollar figure the article gives for that particular site, whether the row is
primary or secondary. If there were several, the first available of these was used:

| Kind of figure | Rows |
|---|---|
| Project cost | 48 |
| Sale price | 62 |
| Assessed or appraised value | 1 |
| Asking price | 8 |
| Funding, such as a loan or grant | 15 |
| Other | 2 |

- Rents, fees, fines, taxes, payments to the community, prices of single units, and
  totals that also cover unrelated sites were left out.
- Hover over a value in the spreadsheet to see its kind and the sentence it came from.
- **Values shouldn't be added up or compared directly.** They mix different kinds of
  figures from different years, and the same project can appear in many rows.
- Values are not shown on the map.

### Other columns

Headline, link, date, category and header image come straight from WordPress. The first
sentence is taken from the article text. Development is a short name for the site.

## How it was checked

- **Primary or secondary:** a second, independent reading agreed on 103 of 104
  addresses. After the roundup rule was tightened, all 31 articles with more than one
  primary address were read twice more. The readings differed on one address,
  325 Binney St., which stayed primary.
- **Values:** each figure was checked against the article's words. Four were corrected
  by hand, including one that was an average the article never stated.
- **Types:** in a blind test, Claude matched the newsroom's label on all 14 places
  tested.

These checks measure consistency. They don't replace an editor's review.

## Known limits

- **It shows coverage, not all development.** Projects Cambridge Day hasn't written
  about, or filed under other categories, aren't here.
- **Project status isn't tracked.** Proposed, stalled, finished and abandoned projects
  look the same.
- **102 rows still need their address checked.** One known problem is Boynton Gateway,
  whose looked-up address doesn't match the article. It is marked secondary, so it is
  off the map until corrected.
- **Large sites have one dot**, though they may cover several blocks. A site can also
  have two dots if articles give it different addresses.
- **Some calls are debatable.** Examples: Eversource substations are commercial
  because the company is private, Starlight Square is residential, and the Ragon
  Institute is academic. Lesley University's 2023 property sale story appears at two of
  its seven addresses, because the other five are only listed.
- **Location on phones** was tested by simulation, not on a phone in the field.

## Corrections

- **Address, coordinates, subject or value:** edit the spreadsheet.
- **Color:** change the type in `place_types.json`, a file kept on the computer that
  builds the map, and lock it.

Either way, the map changes after the next update. Subject and value corrections
typed into the spreadsheet are not overwritten.
