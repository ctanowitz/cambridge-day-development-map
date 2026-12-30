# Cambridge Day Development Map

**Live:** https://ctanowitz.github.io/cambridge-day-development-map/

**How it was built and what the data means:** [release notes](RELEASE_NOTES.md)

A 3D map of the development stories in the "Cambridge Day Developments" Google
Sheet. Same setup as the restaurant map: a plain static page using MapLibre GL
and free OpenStreetMap tiles from OpenFreeMap (no API key), with Pym.js for
embedding.

## Dot colors

- **Red**: commercial
- **Blue**: residential, including public and affordable housing
- **Yellow**: academic; related to a university or college, including dorms and
  projects the school is developing
- **Green**: public; parks, streets, transit, public schools, city buildings
- **Purple**: general; a major mix of homes and business, something else (such as
  a religious building), or the articles don't say

Click a color in the key to show only that type; click more to add them.

The year menu shows places with a story published that year. Dot sizes, the list
and popups then count only that year's stories.

One dot is one place, with all its articles. Only articles marked "primary" in
the sheet's Subject column are used, so a place only mentioned in passing is not
on the map. In a roundup, a site counts only if it gets its own item or at least
two sentences. Claude reads the articles and picks
the type. Where the newsroom filed a story under Commercial Development or
Residential Development, that label is kept unless the place is academic or
public. Each answer and its reason is in `place_types.json`. To correct one,
change its `"type"` there, add `"locked": true`, and run the update below. The
rules themselves are in `PROMPT` in `export_data.py`.

"Approximate location" in a popup means every row for that place is still marked
"needs checking" (or flagged "Review") in the sheet.

## Location on phones

On phones and tablets the page asks to share the reader's location. If they are
in Cambridge, Somerville, or a Boston neighborhood with places on the map
(boundaries outside Cambridge are in `data/nearby_neighborhoods.geojson`,
from Somerville's and Boston's open data), it marks the
spot and zooms to that neighborhood. A button does the same on demand. The
location is used only in the page and is not stored or sent anywhere.

Browsers allow this only on an **https** address (or localhost).

## Embedding

Location is blocked inside an iframe unless the embed allows it, so use this
version of the restaurant map's snippet:

```html
<div id="cambridgeday-dev-map"></div>
<script src="https://pym.nprapps.org/pym.v1.min.js"></script>
<script>
  (function init() {
    if (window.pym) {
      var map = new pym.Parent('cambridgeday-dev-map', 'https://ctanowitz.github.io/cambridge-day-development-map/', {});
      map.iframe.setAttribute('allow', 'geolocation');
      map.iframe.src = map.iframe.src; // reload so the permission applies
    } else {
      setTimeout(init, 50);
    }
  })();
</script>
```

## Updating

After adding articles with `../Development/cambridgeday_developments.py`, fill in
their Subject and Value, then give each site in a roundup its own subhead (or
place name), first sentence and image (this uses Anthropic API credit, about a cent an article for each step):

```bash
"../Cambridge Day Restaurants/venv/bin/python3" ../Development/review_articles.py
"../Cambridge Day Restaurants/venv/bin/python3" ../Development/split_roundups.py
```

Then, or after editing the sheet by hand:

```bash
"../Cambridge Day Restaurants/venv/bin/python3" export_data.py
```

Rows without a latitude and longitude, or not marked "primary", are left off the
map.

Then publish the update:

```bash
git commit -am "Update development data"
```

```bash
git push
```

`place_types.json` stays on this computer and is not published.

## Viewing it on this computer

The page needs a small local server; opening `index.html` directly won't load
the data.

```bash
python3 -m http.server 8744 --bind 127.0.0.1
```

Then open http://localhost:8744/

3D buildings only appear from zoom 14 in, because the map tiles have no building
heights farther out.
