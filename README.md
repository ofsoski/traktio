<p align="center">
  <img src="public/logo.svg" alt="Traktio" width="96">
</p>

<h2 align="center">Traktio</h2>

<p align="center">Trakt lists on your Stremio home screen.</p>

<p align="center"><a href="https://traktio.ofsoski.com">traktio.ofsoski.com</a></p>

<p align="center">
  <img src="docs/screenshot.png" alt="Traktio configure page" width="720">
</p>

- Smart lists, Up Next, Airing This Week, Watchlist, Recommended, Friends Activity, your lists and liked lists
- Public lists from Trakt
- Rename, reorder and sort rows, hide watched titles, and preview the result
- Optional Trakt rating, your activity, Trakt stats, the top comment, watchlist and rating buttons on title pages
- Optional Mark as watched buttons for movies and episodes
- Reorder your Stremio addons and hide their rows (your Stremio login stays in your browser)

Scrobbling is left to Stremio's built-in Trakt integration.

## Run your own

1. Create an app at <https://developer.trakt.tv> and copy its Client ID.
2. `cp .env.example .env` and set `TRAKT_CLIENT_ID`.
3. `docker compose up -d`, or `npm install && npm start` with Node 22.18+.
4. Open <http://localhost:7070>, connect Trakt, pick your lists and install the addon.

For a TV or phone, serve it over HTTPS and set `BASE_URL` to that address.

## Develop

`npm run demo` serves the configure page with sample data at <http://localhost:7124/configure>, no Trakt account needed. CI runs `npm run check` and `npm test`; `npm run format` fixes formatting.

## Your data

Trakt tokens and row settings live in `traktio.db`, in the `traktio-data` Docker volume or `./data` with `npm start`. **Delete my data** in Settings revokes access and deletes them.

---

Traktio uses Trakt but is not endorsed or certified by Trakt. Not affiliated with Stremio. The Stremio icon is Stremio's official monochrome icon from [stremio-web](https://github.com/Stremio/stremio-web), unmodified. MIT © ofsoski
