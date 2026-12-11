# CineScope

**Discover. Explore. Experience cinema.**

CineScope is a small, static film-discovery publication built with HTML, CSS, and vanilla JavaScript. It needs no package manager, backend, or build step.

## Run locally

Open `index.html` in a browser. The hand-curated sample catalogue works without a key. Internet access is needed for TMDB poster artwork and web fonts; if artwork is unavailable, title fallbacks remain visible.

The sample catalogue contains 22 international films and six Indian films, spanning Hindi, Tamil, Telugu, Malayalam, and Kannada cinema. Sample ratings and live popularity claims are intentionally omitted. Each film's TMDB record is linked from its details view.

## Optional TMDB data

1. Request an API key from [TMDB API settings](https://www.themoviedb.org/settings/api).
2. Select **Data settings** and enter the key.
3. Use the weekly or popular feed controls to choose a live list.

The browser stores the key in local storage and sends it directly to TMDB. Don't save a key on a shared device. Choose **Use sample catalogue** to clear it. If a request fails, CineScope reports the error and returns to the sample catalogue. Live database scores appear only when supplied by TMDB; verified official YouTube trailers appear only when TMDB identifies one as official.

Movie data and artwork are provided by TMDB. This product is not endorsed or certified by TMDB. CineScope links to trailer pages only; it does not host or stream films.

## GitHub Pages

In the repository's **Settings → Pages**, select the `main` branch and `/ (root)` as the publishing source. The root `index.html` is the entry point; no build configuration is needed.

## Manual testing checklist

- Open `index.html` with no API key; confirm the sample catalogue and editorial labels appear without live scores.
- Search by title, original title, year, language, and country.
- Combine filters (for example **India + Tamil + Action**) and use **Clear filters**.
- Open a film's details; confirm missing fields stay hidden and its TMDB source link works.
- Add and remove films from the watchlist, then reload to verify it persists.
- On a touch-sized viewport, test the menu, search, filters, cards, and carousel shelves.
- With a TMDB key, test weekly and popular feeds, database scores, and the details/trailer lookup. Remove the key and verify the sample catalogue returns.
