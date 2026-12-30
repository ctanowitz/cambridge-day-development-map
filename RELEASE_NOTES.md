# Release notes: Cambridge Day Development Map

**Version 1.2, December 29, 2026**
Map: https://ctanowitz.github.io/cambridge-day-development-map/

This version maps 168 places covered in 237 Cambridge Day development articles
published from 2020 through 2026. These notes explain where the information came
from, how each place got its color, and how each row in the underlying
spreadsheet was decided.

**The short version:** the facts come from Cambridge Day's own articles. An AI
model (Claude) read them to pick out addresses, subjects, types and dollar values,
and scripts checked its answers where they could. Samples and borderline cases were
reviewed, but no editor has checked every row. The exact instructions Claude was
given are under [Prompts](#prompts). Please treat the map as a guide to
the coverage, not as an official record of development.

**New in 1.2:** a place in a roundup article with no subhead of its own now shows the place
name instead of the article's headline. **New in 1.1:** places in roundups got their own
subhead, first sentence and photo where the article has them. See
[Roundup articles](#roundup-articles).

## By the numbers

| | |
|---|---|
| Articles read | 348 (January 5, 2020 to December 23, 2026) |
| Rows in the spreadsheet | 464 (one for each site in each article) |
| Rows with an address | 356 |
| Primary / secondary | 306 / 50 |
| Rows with a dollar value | 136 |
| Rows on the map | 306, from 237 articles |
| Places on the map | 168: 122 in Cambridge, 44 in Somerville, 2 in Boston |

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
| Red | Commercial | 57 | Offices, labs, shops, restaurants, hotels, private utilities |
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
used, unless the place is academic or public. This decided 14 of the 168 places. Most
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
  matched to one. Those 102 rows were marked **needs checking**; one has been confirmed since. Their addresses came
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
Roundups are the exception.

### Roundup articles

A roundup covers several sites, each in its own passage. For the 117 rows from the 25
roundups, the article's lead headline, sentence and photo were replaced this way:

- **Headline:** the subhead over that site's item. Only 18 rows have one. Most roundup items
  are bullets under a general label such as "In other development news", so the other 99 rows
  use the place name from the Development column. Those names are labels Claude gave the
  sites, not headlines Cambridge Day wrote.
- **First sentence:** the first sentence of the paragraph or bullet about that site. Sites
  that share a paragraph share a sentence.
- **Image:** kept if it shows that site, otherwise swapped for one in the article that does,
  otherwise left blank. 37 rows have an image and 80 are blank.

Claude chose which passage, subhead and image belong to each site. A script copied the words
from the article.

## How it was checked

- **Primary or secondary:** a second, independent reading agreed on 103 of 104
  addresses. After the roundup rule was tightened, all 31 articles with more than one
  primary address were read twice more. The readings differed on one address,
  325 Binney St., which stayed primary.
- **Values:** each figure was checked against the article's words. Four were corrected
  by hand, including one that was an average the article never stated.
- **Roundups:** the possible roundups were read more than once, and disagreements were settled
  by looking at the articles. Every new headline and sentence was matched to the article's
  text, and all 36 photos in use were looked at.
- **Types:** in a blind test, Claude matched the newsroom's label on all 14 places
  tested.

These checks measure consistency. They don't replace an editor's review.

## Known limits

- **It shows coverage, not all development.** Projects Cambridge Day hasn't written
  about, or filed under other categories, aren't here.
- **Project status isn't tracked.** Proposed, stalled, finished and abandoned projects
  look the same.
- **101 rows still need their address checked.**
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

## Prompts

These are the instructions the scripts gave Claude for every decision it made. The model was
Claude Sonnet 5.6 (`claude-sonnet-5-6`). Words in curly braces, such as `{title}` and `{text}`,
were replaced with the article's own headline, text or addresses. The wording is copied from the
scripts; only the line breaks were changed to fit the page.

### 1. Which sites is the article about?

Asked once for each of the 348 articles. A script then dropped any address whose number and
street did not appear in the article.

```text
This is a news article from Cambridge Day, which covers Cambridge and Somerville, Massachusetts.

Headline: {title}

"""
{text}
"""

List the real-estate development(s), building(s) or site(s) this article is centrally about.
Return ONLY a JSON array, no prose. Each element:
- "name": short name of the development or site
- "address": its street address as given in the headline or text, with street number (ranges are
  fine, e.g. "32-44 White St.", as are spelled-out numbers, e.g. "One Canal Park"). null if the
  article gives no numbered street address for it.
- "city": the city or town it is in, judged from the article; null if you cannot tell

Rules:
- Only main subjects. Leave out places mentioned in passing, as comparison or background,
  meeting venues, and offices of developers or agencies.
- A roundup that really covers several projects gets one element for each.
- One site with several addresses gets one element with its principal address.
- Never supply an address from your own knowledge.
- For articles about policy, zoning in general, or people, with no particular site, return [].
```

### 2. What is the site called?

Asked for articles that gave no address for a site, or named no site.

```text
This Cambridge Day article (Cambridge/Somerville, Massachusetts) gives no street address for the
item(s) below.

Headline: {title}

"""
{text}
"""

Items: {items}

For each item, find what in the article identifies its physical location, so it can be looked up
in a directory. Return ONLY a JSON array with one element per item, in order:
- "place": the proper name of the specific building, complex, park or site, as people would look
  it up (e.g. "Jefferson Park Federal"); null if there isn't one
- "aliases": up to 4 other searchable names or clues from the article for the same site: former
  or alternate names, a business occupying it, developer plus project name, a street
  intersection, a street address of the site
- "city": the city it is in, or null

Rules:
- It must be a specific site. A whole neighborhood, district, square, corridor or street is too
  broad: null.
- For "(whole article)", give a place only if the article is substantially about that one site.
  Policy, zoning or people stories are null, even if they mention buildings as examples.
- Never use a meeting venue, or the office of a developer or agency.
```

### 3. Which directory entry is that site?

Asked for each named place. The entries offered came from Cambridge's public development
records, Google Places and sites already located from other articles. Claude could only pick from
the list or answer "none"; it could not supply an address.

```text
Which directory entry, if any, is the site a news article is about?

Article headline: {title}
Article opening: {text}

Site: {place}
Also known as / clues: {aliases}
City: {city}

Directory entries:
{listing}

Return ONLY JSON: {"choice": <entry number or null>}

Choose an entry only if it is the same site, or a building or address clearly within it. For a
phase or building of a larger complex, prefer the entry for that phase, else the complex as a
whole. If the site is the article's project, prefer an entry for that project over a business
that shares its name. A nearby place, a developer's office, a similar name, or a different
project by the same developer is not a match: use null.
```

### 4. Which names are the same site?

Asked once, for all the named places together, so that a site found under one name also
located its other names.

```text
These are sites named in Cambridge Day development articles (Cambridge/Somerville,
Massachusetts). Different articles often name the same site or project differently.

{listing}

Group the entries that are the same project on the same site. Do not group projects that merely
share a developer, neighborhood or square, and do not group a project with a separate building
near it. Return ONLY a JSON array of arrays of entry numbers, listing only groups of two or
more.
```

### 5. Is the address primary, and what is its value?

Asked for each of the 247 articles with an address. A script then checked that the quoted
words were in the article and that the number matched them.

This is the current wording. The first pass used a looser rule for roundups and asked for values
only for primary sites. After each change, only the articles it could affect were read again:
those with more than one primary address, then those with a secondary address.

```text
This is a news article from Cambridge Day, which covers Cambridge and Somerville, Massachusetts.

Headline: {title}

"""
{text}
"""

A spreadsheet lists these addresses for the article:

{items}

First decide what the article is primarily about. Then, for each address, judge:

"subject":
- "primary": this site is the article's main subject or one of its main subjects. In a roundup,
  or any article that covers several sites, a site is primary only if the article gives it a
  section or news item of its own, or really discusses it: at least two sentences that are
  specifically about that site. Judge each site by itself; the others in the same article may
  differ. Photo captions don't count.
- "secondary": the site is not what the article is mainly about, or is one of several that the
  article only lists or gives a single sentence or part of one. For example it is background, a
  comparison, an example in a story about policy or a wider trend, a neighbor, a meeting place
  or an office; or the address belongs to a different place than the article's subject.
Some addresses were looked up from the site's name and are not in the article. Don't mark one
secondary just because the address isn't in the text; do so only if the site isn't a main
subject, or the article shows the address is a different place.

"value": for every site, primary or secondary, the dollar value the article gives directly for
that site, as a plain number in dollars ("$1.2 million" is 1200000). If there are several, take
the first of these that the article gives:
1. project cost: the total cost of the development, construction or renovation
2. sale price: what the property sold for, or is being bought for
3. assessed or appraised value
4. asking price
5. funding: a loan, grant or public money for this site's project
6. other: another sum that measures what this site or project is worth
Use the most recent figure if it changed, and the middle of a range. Use null if there is none.
Never use rents, prices of single units, prices per square foot, fees, fines, taxes, donations
to the community, a developer's payments to the city, or a figure that covers other sites as
well. Never use your own knowledge.

Return ONLY a JSON object:
{"main_subject": "short phrase", "roundup": true or false, "rows": [{"n": 1, "subject": "...",
"reason": "one short sentence", "value": number or null, "kind": "project cost|sale
price|assessed or appraised value|asking price|funding|other" or null, "quote": "the exact words
from the article that give the figure" or null}]}
with one entry in "rows" for each address, in order.
```

### 6. What type of place is it?

Asked for each place, with all its primary articles. The newsroom's own category can override
the answer, as described under [How places were categorized](#how-places-were-categorized).

```text
These are news articles from Cambridge Day, all about one place in the Cambridge, Massachusetts
area.

Place: {name}
Address: {address}

{articles}

What is being built, planned, renovated or fought over at THIS place? Some articles also cover
other places; ignore those. If plans changed over time, go by the most recent plan. Go down this
list and choose the first that fits:
1. "residential": public, subsidized or affordable housing, whoever owns the land or used to own
  it (including former university property that is becoming affordable housing, and city lots
  planned for housing).
2. "academic": related to a university or college (MIT, Harvard, Lesley, Tufts and so on): it is
  owned, being developed, being sold or mainly used by the school. Includes dorms, classrooms,
  campus buildings, and housing, labs, shops or mixed projects the school itself is developing.
  Not academic: a private company's project that merely has a university tenant, partner or
  neighbor, or property the school has already sold to someone with other plans.
3. "public": parks, plazas, gardens, streets, paths, transit, public schools, libraries,
  courthouses, government buildings, city-owned community centers, public art, public parking,
  and other publicly owned facilities and land.
4. "residential": homes are the main use (apartments, condos, senior housing, shelters), even
  with some shops or community space on the ground floor.
5. "commercial": business is the main use (offices, labs, retail, restaurants, hotels, theaters
  and other entertainment run as businesses, private utility companies' facilities).
6. "general": homes and commercial space are both major parts; or it is something else
  (religious or nonprofit buildings); or the articles don't say what the use is.

Return ONLY a JSON object: {"type": "...", "reason": "one short sentence with the facts from the
articles"}
```

### 7. Which part of a roundup belongs to each site?

Asked for each article with more than one site in the spreadsheet, or with a headline that joins
several stories. The article was split into numbered pieces, and Claude answered with numbers, so
the words come from the article. The script ignored a subhead unless it was the one directly over
the chosen text. One article was treated as a roundup by hand, because the readings disagreed: the
2023 story on Central Square's city-owned lots.

```text
This is an article from Cambridge Day, which covers Cambridge and Somerville, Massachusetts. It
is split into numbered pieces.

Headline: {title}

{pieces}

A spreadsheet has one row for each of these sites:

{sites}

First decide whether the article is a roundup: it covers two or more sites (or a site and other
separate news), and different passages, sections or list items are about different ones. It is
not a roundup if it is one continuous story or trend piece that only refers to the sites as it
goes along.

Then, for each site, give:
- "text": the number of the TEXT piece where the article begins its item about that site: the
  first paragraph or list item that is mainly about it. If no piece is mainly about it, the
  piece that says the most about it. Not a passing mention in an introduction that lists several
  sites, if the site has its own piece later.
- "subhead": the number of the SUBHEAD piece that heads that site's own item, only if the
  subhead is specifically about that site or its item. null if there is none, or if the subhead
  covers several sites or is a general label such as "In other development news".
- "image": the number of an IMAGE piece that shows that site (the place itself, a rendering or
  plan of it, or people or an event at it), judging by the caption and file name. If the
  featured image shows it, give the featured image. null if no image shows that site. Never
  guess: an image of a different site, or one you can't tell is this site, is null.

Return ONLY a JSON object:
{"roundup": true or false, "why": "one short sentence", "sites": [{"n": 1, "text": number,
"subhead": number or null, "image": number or null}]}
with one entry for each site, in order.
```
