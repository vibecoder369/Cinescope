# CineScope

**Discover. Explore. Experience cinema.**

CineScope is a small, static film-discovery publication built with HTML, CSS, and vanilla JavaScript. It needs no package manager, backend, or build step.

## Run locally

Open `index.html` in a browser. The site-wide TMDB key enables live data by default; choose **Use sample catalogue** in Data settings to browse the hand-curated catalogue without live TMDB data. Internet access is needed for poster artwork and web fonts; if artwork is unavailable, title fallbacks remain visible.

The sample catalogue contains 22 international films and six Indian films, spanning Hindi, Tamil, Telugu, Malayalam, and Kannada cinema. Sample ratings and live popularity claims are intentionally omitted. Each film's TMDB record is linked from its details view.

## Optional TMDB data

The site-wide key configured in `app.js` enables live TMDB data for all visitors. Since CineScope is a static site, that key is public in the page's source and should not be treated as a secret.

To use a personal key, request one from [TMDB API settings](https://www.themoviedb.org/settings/api), select **Data settings**, and connect it. It is saved in this browser's local storage and sent directly to TMDB; local storage is not encrypted, so don't save a personal key on a shared device. Choose **Use sample catalogue** to disable live TMDB data in this browser; use **Restore site key** to re-enable the configured site-wide key, or connect a personal key instead. If a request fails, CineScope reports the error and returns to the catalogue. Live database scores appear only when supplied by TMDB; verified official YouTube trailers appear only when TMDB identifies one as official.

Movie data and artwork are provided by TMDB. This product is not endorsed or certified by TMDB. CineScope links to trailer pages only; it does not host or stream films.

## GitHub Pages

In the repository's **Settings → Pages**, select the `main` branch and `/ (root)` as the publishing source. The root `index.html` is the entry point; no build configuration is needed.

## Manual testing checklist

- Open `index.html` and confirm live TMDB data loads; choose **Use sample catalogue** and verify the hand-curated catalogue appears without live scores.
- Search by title, original title, year, language, and country; submit with the search button or Enter to bring matching TMDB and cached-film results into view.
- Combine filters (for example **India + Tamil + Action**) and use **Clear filters**.
- Open a film's details; confirm missing fields stay hidden and its TMDB source link works.
- Add and remove films from the watchlist, then reload to verify it persists.
- On a touch-sized viewport, test the menu, search, filters, cards, and carousel shelves.
- Test the site-wide TMDB feeds, database scores, and details/trailer lookup. Choose **Use sample catalogue**, reload, and verify live TMDB data remains disabled in this browser; use **Restore site key** to enable it again.
