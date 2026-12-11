const STORAGE_KEYS = {
  watchlist: "cinescope-watchlist",
  watchlistMovies: "cinescope-watchlist-movies",
  apiKey: "cinescope-tmdb-key",
};

const tmdbImage = (path, size = "w500") =>
  path ? `https://image.tmdb.org/t/p/${size}${path.startsWith("/") ? "" : "/"}${path}` : "";
const tmdbMovieUrl = (id) => `https://www.themoviedb.org/movie/${id}`;
const tmdbImagePath = (path) => path ? `/${path}` : "";

// Paste your TMDB v3 API key between the quotes. Everyone who opens the site uses it,
// so nobody has to enter a key. Note: anything in this file is public once pushed to GitHub.
const TMDB_API_KEY = "0b3fbc16470922316635300ad05b512f";

const LANGUAGE_NAMES = {
  en: "English", hi: "Hindi", ta: "Tamil", te: "Telugu", ml: "Malayalam",
  kn: "Kannada", bn: "Bengali", mr: "Marathi", pa: "Punjabi", gu: "Gujarati",
  ko: "Korean", ja: "Japanese", fr: "French", es: "Spanish",
  it: "Italian", de: "German", zh: "Chinese", pt: "Portuguese",
};
const INDIAN_LANGUAGE_CODES = new Set(["hi", "ta", "te", "ml", "kn", "bn", "mr", "pa", "gu"]);


const state = {
  movies: [],
  trendingMovies: [],
  featuredMovie: null,
  shelves: { international: [], india: [], underseen: [] },
  catalog: new Map(),
  listLabel: "",
  mode: "loading",
  feed: "trending",
  trendingIsLive: false,
  filters: { query: "", region: "all", language: "all", genre: "all" },
  watchlist: loadStoredArray(STORAGE_KEYS.watchlist),
  watchlistMovies: loadStoredObject(STORAGE_KEYS.watchlistMovies),
  apiKey: loadStoredValue(STORAGE_KEYS.apiKey) || TMDB_API_KEY,
  genreMap: new Map(),
  searchTimer: 0,
  requestId: 0,
  activeDetail: null,
};

const ui = {
  heroArt: document.querySelector("#hero-art"),
  heroTitle: document.querySelector("#hero-title"),
  heroMeta: document.querySelector("#hero-meta"),
  heroDescription: document.querySelector("#hero-description"),
  heroMode: document.querySelector("#hero-mode"),
  heroSource: document.querySelector("#hero-source"),
  heroWatchlist: document.querySelector("#hero-watchlist"),
  movieGrid: document.querySelector("#movie-grid"),
  watchlistGrid: document.querySelector("#watchlist-grid"),
  watchlistEmpty: document.querySelector("#watchlist-empty"),
  movieCount: document.querySelector("#watchlist-count"),
  libraryMode: document.querySelector("#library-mode"),
  filterSummary: document.querySelector("#filter-summary"),
  emptyState: document.querySelector("#empty-state"),
  query: document.querySelector("#search-input"),
  region: document.querySelector("#region-filter"),
  language: document.querySelector("#language-filter"),
  genre: document.querySelector("#genre-filter"),
  detail: document.querySelector("#detail-dialog"),
  settings: document.querySelector("#settings-dialog"),
  toast: document.querySelector("#toast"),
  nav: document.querySelector("#main-nav"),
};

function loadStoredArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value.map(String) : [];
  } catch {
    return [];
  }
}

function loadStoredObject(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function loadStoredValue(key) {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function saveWatchlist() {
  try {
    localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(state.watchlist));
    localStorage.setItem(STORAGE_KEYS.watchlistMovies, JSON.stringify(state.watchlistMovies));
  } catch {
    showToast("Your browser couldn't save the watchlist. Check its storage settings and try again.");
  }
}

function moviePoster(movie) {
  return movie.posterUrl || tmdbImage(movie.posterPath);
}

function movieBackdrop(movie) {
  return movie.backdropUrl || tmdbImage(movie.backdropPath, "w1280") || moviePoster(movie);
}

function movieSourceUrl(movie) {
  return movie.sourceUrl || (movie.tmdbId || movie.id ? tmdbMovieUrl(movie.tmdbId || movie.id) : "");
}

function isSaved(movie) {
  return state.watchlist.includes(String(movie.id));
}

function safeText(value) {
  return value == null ? "" : String(value).trim();
}

function getVisibleMovies(list = state.movies) {
  const { query, region, language, genre } = state.filters;
  const needle = query.trim().toLocaleLowerCase();
  return list.filter((movie) => {
    const searchText = [
      movie.title, movie.originalTitle, movie.year, movie.genres?.join(" "),
      movie.releaseDate, movie.language, movie.countries?.join(" "), movie.overview,
    ].join(" ").toLocaleLowerCase();
    return (!needle || searchText.includes(needle))
      && (region === "all" || (region === "india" ? movie.origin === "India" : movie.origin === "International"))
      && (language === "all" || movie.language === language)
      && (genre === "all" || movie.genres?.includes(genre));
  });
}

function cardMetadata(movie) {
  const details = [movie.language, movie.countries?.join(", ")].filter(Boolean);
  return details.map(escapeHTML).join(" <span aria-hidden=\"true\">·</span> ");
}

function ratingMarkup(movie) {
  if (!Number.isFinite(movie.rating) || !movie.ratingCount) return "";
  return `<span class="database-score" aria-label="TMDB score ${movie.rating.toFixed(1)} out of 10">TMDB ${movie.rating.toFixed(1)}</span>`;
}

function cardMarkup(movie, variant = "poster") {
  const poster = moviePoster(movie);
  const saved = isSaved(movie);
  const fallback = `<span class="artwork-fallback">${escapeHTML(movie.title)}</span>`;
  if (variant === "editorial") {
    return `
      <article class="editorial-card" data-movie-id="${escapeHTML(movie.id)}" tabindex="0" aria-label="Open ${escapeHTML(movie.title)} details">
        <div class="editorial-image">
          ${fallback}${poster ? `<img src="${escapeHTML(movieBackdrop(movie))}" alt="" loading="lazy" data-artwork>` : ""}
          <button class="save-button${saved ? " is-saved" : ""}" type="button" data-watchlist-id="${escapeHTML(movie.id)}" aria-label="${saved ? "Remove from" : "Add to"} watchlist: ${escapeHTML(movie.title)}" aria-pressed="${saved}">${saved ? "−" : "+"}</button>
        </div>
        <div class="editorial-card-copy"><p class="card-overline">${escapeHTML(movie.language || movie.origin || "CINESCOPE PICK")}</p><h3>${escapeHTML(movie.title)}</h3><p>${escapeHTML(movie.editorialNote || movie.overview || "")}</p><span>${escapeHTML(movie.year || "")} <span aria-hidden="true">·</span> ${escapeHTML((movie.genres || []).slice(0, 2).join(" / "))}</span></div>
      </article>`;
  }
  return `
    <article class="film-card" data-movie-id="${escapeHTML(movie.id)}" tabindex="0" aria-label="Open ${escapeHTML(movie.title)} details">
      <div class="film-poster">
        ${fallback}${poster ? `<img src="${escapeHTML(poster)}" alt="Poster artwork for ${escapeHTML(movie.title)}" loading="lazy" data-artwork>` : ""}
        <button class="save-button${saved ? " is-saved" : ""}" type="button" data-watchlist-id="${escapeHTML(movie.id)}" aria-label="${saved ? "Remove from" : "Add to"} watchlist: ${escapeHTML(movie.title)}" aria-pressed="${saved}">${saved ? "−" : "+"}</button>
        <div class="poster-hover"><span>${escapeHTML(movie.editorialNote || movie.overview || "")}</span><span class="hover-action">Read film notes ↗</span></div>
        ${ratingMarkup(movie)}
      </div>
      <div class="film-card-copy"><div class="film-title-line"><h3>${escapeHTML(movie.title)}</h3><span>${escapeHTML(movie.year || "")}</span></div><p class="film-locale">${cardMetadata(movie)}</p><p class="film-genres">${escapeHTML((movie.genres || []).slice(0, 3).join(" · "))}</p></div>
    </article>`;
}

function renderRail(elementId, movies, variant = "poster") {
  const element = document.getElementById(elementId);
  if (!element) return;
  element.innerHTML = movies.map((movie) => cardMarkup(movie, variant)).join("");
}

function renderHero() {
  const movie = state.featuredMovie;
  if (!movie) {
    ui.heroArt.style.backgroundImage = "";
    ui.heroTitle.textContent = state.mode === "error" ? "Couldn't load films" : "Loading films…";
    ui.heroMeta.innerHTML = "";
    ui.heroDescription.textContent = state.mode === "error"
      ? "Check the TMDB API key in app.js and your network connection."
      : "Fetching the latest films from TMDB.";
    ui.heroMode.textContent = "TMDB";
    ui.heroSource.textContent = "";
    return;
  }
  const backdrop = movieBackdrop(movie);
  ui.heroArt.style.backgroundImage = backdrop ? `url("${backdrop}")` : "";
  ui.heroArt.setAttribute("aria-label", `${movie.title} featured film backdrop`);
  ui.heroTitle.textContent = movie.title;
  ui.heroMeta.innerHTML = [
    movie.year ? `<span>${escapeHTML(movie.year)}</span>` : "",
    movie.genres?.length ? `<span>${escapeHTML(movie.genres.slice(0, 2).join(" / "))}</span>` : "",
    movie.language ? `<span>${escapeHTML(movie.language)}</span>` : "",
    ratingMarkup(movie),
  ].filter(Boolean).join("");
  ui.heroDescription.textContent = movie.editorialNote || movie.overview || "A film selected by CineScope.";
  const liveFeature = Boolean(movie.isLive);
  ui.heroMode.textContent = liveFeature
    ? (state.filters.query && !state.trendingIsLive
      ? "TMDB · SEARCH RESULT"
      : `TMDB · LIVE ${state.feed === "popular" ? "POPULAR" : "WEEKLY"} LIST`)
    : "CINESCOPE PICK";
  ui.heroSource.textContent = liveFeature
    ? (state.filters.query && !state.trendingIsLive
      ? "Live search selection · TMDB"
      : `Live ${state.feed === "popular" ? "popular" : "weekly"} selection · TMDB`)
    : "Selection · TMDB";
  ui.heroWatchlist.textContent = isSaved(movie) ? "Remove from watchlist" : "Add to watchlist";
}

function renderEditorialSections() {
  renderRail("editorial-grid", state.trendingMovies.slice(0, 3), "editorial");
  renderRail("international-rail", state.shelves.international);
  renderRail("india-rail", state.shelves.india);
  renderRail("underseen-rail", state.shelves.underseen);
}

function renderWeeklyShelf() {
  const liveFeed = state.trendingIsLive;
  const feedLabel = state.feed === "popular" ? "POPULAR FILMS · TMDB" : "TRENDING THIS WEEK · TMDB";
  document.querySelector("#weekly-kicker").textContent = liveFeed ? feedLabel : "CINESCOPE EDITORIAL SELECTION";
  document.querySelector("#weekly-title").innerHTML = liveFeed
    ? (state.feed === "popular" ? "Popular on <em>TMDB.</em>" : "This week in <em>film.</em>")
    : "A good place to <em>start.</em>";
  document.querySelector("#weekly-description").textContent = liveFeed
    ? (state.feed === "popular" ? "TMDB's current popular-movie list." : "Current weekly trends, supplied by TMDB.")
    : "Loading from TMDB…";
  renderRail("weekly-rail", state.trendingMovies);
  document.querySelectorAll("[data-feed]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.feed === state.feed);
    button.disabled = !state.apiKey;
  });
}

function renderLibrary() {
  const movies = getVisibleMovies();
  ui.movieGrid.innerHTML = movies.map((movie) => cardMarkup(movie)).join("");
  ui.movieGrid.hidden = movies.length === 0;
  ui.emptyState.hidden = movies.length !== 0;
  ui.filterSummary.textContent = `${movies.length} ${movies.length === 1 ? "film" : "films"} · ${state.filters.query ? "filtered results" : "in this selection"}`;
  if (state.mode === "live" && state.listLabel) {
    ui.libraryMode.textContent = state.listLabel;
  } else if (state.mode === "live") {
    ui.libraryMode.textContent = state.filters.query
      ? "Live TMDB search results"
      : `Live TMDB ${state.feed === "popular" ? "popular" : "weekly"} list`;
  } else {
    ui.libraryMode.textContent = state.mode === "error" ? "Couldn't reach TMDB" : "Loading from TMDB…";
  }
}

function renderWatchlist() {
  const movies = state.watchlist.map((id) =>
    state.watchlistMovies[id] || state.catalog.get(id),
  ).filter(Boolean);
  ui.watchlistGrid.innerHTML = movies.map((movie) => cardMarkup(movie)).join("");
  ui.watchlistGrid.hidden = movies.length === 0;
  ui.watchlistEmpty.hidden = movies.length !== 0;
  ui.movieCount.textContent = String(state.watchlist.length);
}

function render() {
  renderHero();
  renderWeeklyShelf();
  renderEditorialSections();
  renderLibrary();
  renderWatchlist();
}

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add("is-visible");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => ui.toast.classList.remove("is-visible"), 4000);
}

function getMovie(id) {
  const key = String(id);
  return state.catalog.get(key)
    || state.movies.find((movie) => String(movie.id) === key)
    || state.watchlistMovies[key];
}

function registerMovies(list) {
  list.forEach((movie) => state.catalog.set(String(movie.id), movie));
}

function toggleWatchlist(id) {
  const key = String(id);
  const movie = getMovie(key);
  if (!movie) return;
  if (state.watchlist.includes(key)) {
    state.watchlist = state.watchlist.filter((savedId) => savedId !== key);
    delete state.watchlistMovies[key];
    showToast("Removed from your watchlist.");
  } else {
    state.watchlist = [...state.watchlist, key];
    state.watchlistMovies[key] = movie;
    showToast("Saved to your watchlist on this device.");
  }
  saveWatchlist();
  render();
  if (ui.detail.open && state.activeDetail && String(state.activeDetail.id) === key) updateDetailActions(state.activeDetail);
}

function setOptionalDetail(id, value) {
  const node = document.getElementById(id);
  if (!node) return;
  node.textContent = safeText(value);
  node.hidden = !safeText(value);
}

function renderDetailFacts(movie) {
  const releaseValue = movie.releaseDate
    ? new Date(`${movie.releaseDate}T00:00:00`).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
    : movie.year;
  const facts = [
    [movie.releaseDate ? "Release date" : "Release year", releaseValue],
    ["Runtime", movie.runtime ? `${movie.runtime} min` : ""],
    ["Original language", movie.language],
    ["Country", movie.countries?.join(", ")],
  ].filter(([, value]) => safeText(value));
  document.querySelector("#detail-facts").innerHTML = facts.map(([label, value]) =>
    `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`,
  ).join("");
}

function renderSimilar(movie) {
  const ids = movie.similar || [];
  const similar = ids.map((id) => getMovie(id)).filter(Boolean);
  const section = document.querySelector("#similar-films");
  const list = document.querySelector("#similar-list");
  section.hidden = similar.length === 0;
  list.innerHTML = similar.map((item) =>
    `<button type="button" class="similar-link" data-similar-id="${item.id}">${escapeHTML(item.title)} <span aria-hidden="true">↗</span></button>`,
  ).join("");
}

function updateDetailActions(movie) {
  const saved = isSaved(movie);
  const watchlistButton = document.querySelector("#detail-watchlist");
  watchlistButton.textContent = saved ? "Remove from watchlist" : "Add to watchlist";
  watchlistButton.dataset.watchlistId = movie.id;
  watchlistButton.setAttribute("aria-pressed", String(saved));
  const trailer = document.querySelector("#detail-trailer");
  if (movie.officialTrailerUrl) {
    trailer.href = movie.officialTrailerUrl;
    trailer.hidden = false;
  } else {
    trailer.removeAttribute("href");
    trailer.hidden = true;
  }
  const source = document.querySelector("#detail-source");
  const sourceUrl = movieSourceUrl(movie);
  source.href = sourceUrl || "#";
  source.hidden = !sourceUrl;
}

function renderDetails(movie) {
  state.activeDetail = movie;
  const poster = document.querySelector("#detail-poster");
  const posterUrl = moviePoster(movie);
  poster.innerHTML = `<span class="artwork-fallback">${escapeHTML(movie.title)}</span>${posterUrl ? `<img src="${escapeHTML(posterUrl)}" alt="Poster artwork for ${escapeHTML(movie.title)}" data-artwork>` : ""}`;
  const backdrop = movieBackdrop(movie);
  document.querySelector("#detail-cover").style.backgroundImage = backdrop
    ? `linear-gradient(0deg, #111319 0%, rgba(17,19,25,.05) 72%), url("${backdrop}")`
    : "linear-gradient(135deg,#24232a,#0b0c10)";
  document.querySelector("#detail-title").textContent = movie.title;
  setOptionalDetail("detail-original", movie.originalTitle && movie.originalTitle !== movie.title ? `Original title: ${movie.originalTitle}` : "");
  renderDetailFacts(movie);
  document.querySelector("#detail-genres").textContent = movie.genres?.join(" · ") || "";
  document.querySelector("#detail-genres").hidden = !movie.genres?.length;
  setOptionalDetail("detail-overview", movie.overview);
  setOptionalDetail("detail-editorial", movie.editorialNote ? `CINESCOPE NOTE — ${movie.editorialNote}` : "");
  const creditRows = [
    ["Director", movie.director],
    ["Cast", movie.cast?.join(", ")],
  ].filter(([, value]) => safeText(value));
  document.querySelector("#detail-credits").innerHTML = creditRows.map(([label, value]) =>
    `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`,
  ).join("");
  const score = Number.isFinite(movie.rating) && movie.ratingCount
    ? `TMDB ${movie.rating.toFixed(1)} / 10 · ${movie.ratingCount.toLocaleString()} votes`
    : "";
  setOptionalDetail("detail-score", score);
  updateDetailActions(movie);
  renderSimilar(movie);
}

function findOfficialTrailer(videos) {
  return (videos || []).find((video) =>
    video.site === "YouTube" && video.type === "Trailer" && video.official && video.key,
  );
}

async function fetchMovieDetails(movie) {
  const tmdbId = movie.tmdbId || movie.id;
  if (!state.apiKey || !tmdbId) return;
  const loading = document.querySelector("#detail-loading");
  loading.hidden = false;
  try {
    const base = `https://api.themoviedb.org/3/movie/${tmdbId}`;
    const key = `api_key=${encodeURIComponent(state.apiKey)}`;
    const responses = await Promise.all([
      fetch(`${base}?${key}`),
      fetch(`${base}/credits?${key}`),
      fetch(`${base}/videos?${key}`),
      fetch(`${base}/similar?${key}`),
    ]);
    const failed = responses.find((response) => !response.ok);
    if (failed) throw new Error(`TMDB detail request failed (${failed.status}).`);
    const [details, credits, videos, similarData] = await Promise.all(responses.map((response) => response.json()));
    const trailer = findOfficialTrailer(videos.results);
    const similarMovies = (similarData.results || []).slice(0, 6).map(normalizeTMDBMovie);
    registerMovies(similarMovies);
    const updated = {
      ...movie,
      title: details.title || movie.title,
      originalTitle: details.original_title || movie.originalTitle,
      year: (details.release_date || "").slice(0, 4) || movie.year,
      releaseDate: details.release_date || "",
      runtime: details.runtime || null,
      genres: (details.genres || []).map((genre) => genre.name),
      language: languageName(details.original_language) || movie.language,
      countries: (details.production_countries || []).map((country) => country.name),
      posterPath: details.poster_path || movie.posterPath,
      backdropPath: details.backdrop_path || movie.backdropPath,
      overview: details.overview || "",
      rating: Number.isFinite(details.vote_average) ? details.vote_average : null,
      ratingCount: details.vote_count || 0,
      director: credits.crew?.find((person) => person.job === "Director")?.name || "",
      cast: (credits.cast || []).slice(0, 6).map((person) => person.name),
      officialTrailerUrl: trailer ? `https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}` : "",
      sourceUrl: tmdbMovieUrl(details.id),
      origin: details.production_countries?.length
        ? (details.production_countries.some((country) => country.iso_3166_1 === "IN") ? "India" : "International")
        : "",
      similar: similarMovies.map((item) => item.id),
      isLive: true,
    };
    registerMovies([updated]);
    if (state.watchlist.includes(String(movie.id))) {
      state.watchlistMovies[String(movie.id)] = updated;
      saveWatchlist();
    }
    if (state.activeDetail && String(state.activeDetail.id) === String(movie.id)) renderDetails(updated);
  } catch (error) {
    console.error("Could not load TMDB film details:", error);
    showToast(`${error.message} Showing available catalogue details.`);
  } finally {
    loading.hidden = true;
  }
}

function openDetails(movie) {
  if (!movie) return;
  renderDetails(movie);
  if (!ui.detail.open) ui.detail.showModal();
  fetchMovieDetails(movie);
}

function languageName(code) {
  return LANGUAGE_NAMES[code] || "";
}

function languageCode(name) {
  return Object.keys(LANGUAGE_NAMES).find((code) => LANGUAGE_NAMES[code] === name) || "";
}

function normalizeTMDBMovie(movie) {
  const countries = movie.origin_country || [];
  return {
    id: movie.id,
    tmdbId: movie.id,
    title: movie.title || movie.name || "",
    originalTitle: movie.original_title || "",
    year: (movie.release_date || "").slice(0, 4),
    releaseDate: movie.release_date || "",
    runtime: null,
    genres: (movie.genre_ids || []).map((id) => state.genreMap.get(id)).filter(Boolean),
    language: languageName(movie.original_language),
    languageCode: movie.original_language || "",
    countries: countries.map(countryName).filter(Boolean),
    origin: countries.length
      ? (countries.includes("IN") ? "India" : "International")
      : (INDIAN_LANGUAGE_CODES.has(movie.original_language) ? "India" : "International"),
    posterPath: tmdbImagePath(movie.poster_path),
    backdropPath: tmdbImagePath(movie.backdrop_path),
    overview: movie.overview || "",
    rating: Number.isFinite(movie.vote_average) ? movie.vote_average : null,
    ratingCount: movie.vote_count || 0,
    director: "",
    cast: [],
    editorialNote: "",
    sourceUrl: tmdbMovieUrl(movie.id),
    isLive: true,
  };
}

function countryName(code) {
  const countryNames = {
    US: "United States", IN: "India", GB: "United Kingdom", KR: "South Korea",
    CA: "Canada", AU: "Australia", JP: "Japan", FR: "France", DE: "Germany",
    ES: "Spain", IT: "Italy", MX: "Mexico",
  };
  return countryNames[code] || "";
}

async function fetchMovies(query = "") {
  if (!state.apiKey) return false;
  const requestId = ++state.requestId;
  ui.libraryMode.textContent = query ? "Searching TMDB…" : "Loading TMDB weekly list…";
  const path = query
    ? "search/movie"
    : state.feed === "popular"
      ? "movie/popular"
      : "trending/movie/week";
  const url = new URL(`https://api.themoviedb.org/3/${path}`);
  url.searchParams.set("api_key", state.apiKey);
  if (query) url.searchParams.set("query", query);
  try {
    const [movieResponse, genreResponse] = await Promise.all([
      fetch(url),
      fetch(`https://api.themoviedb.org/3/genre/movie/list?api_key=${encodeURIComponent(state.apiKey)}`),
    ]);
    if (!movieResponse.ok) throw new Error(`TMDB request failed (${movieResponse.status}). Check the API key and network connection.`);
    if (!genreResponse.ok) throw new Error(`TMDB genre request failed (${genreResponse.status}).`);
    const [movieData, genreData] = await Promise.all([movieResponse.json(), genreResponse.json()]);
    if (requestId !== state.requestId) return;
    state.genreMap = new Map((genreData.genres || []).map((genre) => [genre.id, genre.name]));
    const liveMovies = (movieData.results || []).filter((movie) => movie.media_type !== "person").map(normalizeTMDBMovie);
    state.movies = liveMovies;
    registerMovies(liveMovies);
    state.listLabel = "";
    state.mode = "live";
    if (!query) {
      state.trendingMovies = liveMovies;
      state.trendingIsLive = true;
      if (liveMovies.length) state.featuredMovie = liveMovies.find((movie) => movie.backdropPath) || liveMovies[0];
    } else if (!state.trendingIsLive && liveMovies.length) {
      state.featuredMovie = liveMovies[0];
    }
    render();
    if (!query && !state.shelvesLoaded) loadShelves();
    return true;
  } catch (error) {
    if (requestId !== state.requestId) return false;
    console.error("Unable to load the TMDB movie list:", error);
    if (!state.movies.length) state.mode = "error";
    render();
    showToast(error.message);
    return false;
  }
}

async function discoverMovies(params, forceOrigin = "") {
  const url = new URL("https://api.themoviedb.org/3/discover/movie");
  url.searchParams.set("api_key", state.apiKey);
  Object.entries(params).forEach(([name, value]) => url.searchParams.set(name, value));
  const response = await fetch(url);
  if (!response.ok) throw new Error(`TMDB request failed (${response.status}).`);
  const data = await response.json();
  const movies = (data.results || []).map(normalizeTMDBMovie)
    .map((movie) => (forceOrigin ? { ...movie, origin: forceOrigin } : movie));
  registerMovies(movies);
  return movies;
}

async function loadShelves() {
  if (!state.apiKey) return;
  state.shelvesLoaded = true;
  const [international, india, underseen] = await Promise.allSettled([
    discoverMovies({ sort_by: "popularity.desc", with_original_language: "en|ko|fr|es|it|ja|de", "vote_count.gte": 300 }, "International"),
    discoverMovies({ sort_by: "popularity.desc", with_origin_country: "IN", "vote_count.gte": 50 }, "India"),
    discoverMovies({ sort_by: "vote_average.desc", "vote_average.gte": 7.3, "vote_count.gte": 300, "vote_count.lte": 4000 }),
  ]);
  const value = (result) => (result.status === "fulfilled" ? result.value : []);
  state.shelves = { international: value(international), india: value(india), underseen: value(underseen) };
  if ([international, india, underseen].some((result) => result.status === "rejected")) {
    state.shelvesLoaded = false;
    console.error("Some TMDB shelves failed to load.");
  }
  renderEditorialSections();
}

function setFilters({ query = state.filters.query, region = state.filters.region, language = state.filters.language, genre = state.filters.genre } = {}) {
  state.filters = { query, region, language, genre };
  ui.query.value = query;
  ui.region.value = region;
  ui.language.value = language;
  ui.genre.value = genre;
  renderLibrary();
}

function resetFilters() {
  setFilters({ query: "", region: "all", language: "all", genre: "all" });
  if (state.apiKey && state.mode === "live") fetchMovies();
}

async function selectIndianLanguage(language) {
  setFilters({ region: "india", language, genre: "all" });
  document.querySelector("#films").scrollIntoView({ behavior: "smooth" });
  const code = languageCode(language);
  if (!state.apiKey || !code) return;
  const requestId = ++state.requestId;
  try {
    const movies = await discoverMovies({ sort_by: "popularity.desc", with_original_language: code, with_origin_country: "IN", "vote_count.gte": 20 }, "India");
    if (requestId !== state.requestId) return;
    state.movies = movies;
    state.mode = "live";
    state.listLabel = `Live TMDB · popular ${language} films`;
    renderLibrary();
  } catch (error) {
    if (requestId === state.requestId) showToast(`${error.message} Showing the current list.`);
  }
}

function closeMobileNav() {
  ui.nav.classList.remove("is-open");
  document.querySelector("[data-action='menu']").setAttribute("aria-expanded", "false");
}

document.addEventListener("click", (event) => {
  const saveButton = event.target.closest("[data-watchlist-id]");
  if (saveButton) {
    event.stopPropagation();
    toggleWatchlist(saveButton.dataset.watchlistId);
    return;
  }
  const similarButton = event.target.closest("[data-similar-id]");
  if (similarButton) {
    openDetails(getMovie(similarButton.dataset.similarId));
    return;
  }
  const movieCard = event.target.closest("[data-movie-id]");
  if (movieCard) {
    openDetails(getMovie(movieCard.dataset.movieId));
    return;
  }
  const languageButton = event.target.closest("[data-language]");
  if (languageButton) {
    selectIndianLanguage(languageButton.dataset.language);
    return;
  }
  const genreButton = event.target.closest("[data-genre]");
  if (genreButton) {
    setFilters({ genre: genreButton.dataset.genre });
    document.querySelector("#films").scrollIntoView({ behavior: "smooth" });
    return;
  }
  const scrollButton = event.target.closest("[data-scroll]");
  if (scrollButton) {
    document.getElementById(scrollButton.dataset.scroll).scrollBy({ left: 620, behavior: "smooth" });
    return;
  }
  const feedButton = event.target.closest("[data-feed]");
  if (feedButton) {
    if (!state.apiKey) {
      showToast("Connect a TMDB API key to view live weekly and popular lists.");
      return;
    }
    state.feed = feedButton.dataset.feed;
    state.filters.query = "";
    ui.query.value = "";
    fetchMovies();
    return;
  }
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  if (action === "hero-details") openDetails(state.featuredMovie);
  if (action === "hero-watchlist") toggleWatchlist(state.featuredMovie?.id);
  if (action === "settings") {
    closeMobileNav();
    document.querySelector("#api-key-input").value = state.apiKey;
    ui.settings.showModal();
  }
  if (action === "close-dialog") event.target.closest("dialog").close();
  if (action === "clear-filters") resetFilters();
  if (action === "sample-mode") {
    // Clears any key saved in this browser and goes back to the built-in key.
    state.apiKey = TMDB_API_KEY;
    try {
      localStorage.removeItem(STORAGE_KEYS.apiKey);
    } catch {
      /* ignore */
    }
    ui.settings.close();
    state.shelvesLoaded = false;
    if (state.apiKey) {
      fetchMovies();
      showToast("Using the built-in TMDB key.");
    } else {
      showToast("No built-in TMDB key is set in app.js.");
    }
  }
  if (action === "menu") {
    const isOpen = ui.nav.classList.toggle("is-open");
    event.currentTarget.setAttribute("aria-expanded", String(isOpen));
  }
});

document.querySelector("#settings-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const apiKey = document.querySelector("#api-key-input").value.trim();
  if (!apiKey) {
    showToast("Enter an API key, or close this dialog to keep the built-in key.");
    return;
  }
  state.apiKey = apiKey;
  let storageError = false;
  try {
    localStorage.setItem(STORAGE_KEYS.apiKey, apiKey);
  } catch {
    storageError = true;
  }
  state.feed = "trending";
  state.shelvesLoaded = false;
  setFilters({ query: "", region: "all", language: "all", genre: "all" });
  ui.settings.close();
  const connected = await fetchMovies();
  if (storageError) showToast(connected
    ? "TMDB is connected for this page, but your browser couldn't save the key."
    : "The key couldn't be saved and TMDB could not be reached. Check the key and network.");
});

ui.query.addEventListener("input", () => {
  const query = ui.query.value;
  setFilters({ query });
  state.requestId += 1;
  clearTimeout(state.searchTimer);
  if (state.apiKey) {
    state.searchTimer = setTimeout(() => fetchMovies(query.trim()), query.trim() ? 350 : 0);
  }
});

ui.query.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    ui.query.value = "";
    setFilters({ query: "" });
  }
});

ui.region.addEventListener("change", () => setFilters({ region: ui.region.value }));
ui.language.addEventListener("change", () => setFilters({ language: ui.language.value }));
ui.genre.addEventListener("change", () => setFilters({ genre: ui.genre.value }));

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    ui.query.focus();
  }
  if (event.key === "Escape") closeMobileNav();
});

document.addEventListener("keydown", (event) => {
  const card = event.target.closest?.("[data-movie-id]");
  if (card && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    openDetails(getMovie(card.dataset.movieId));
  }
});

document.addEventListener("error", (event) => {
  if (event.target.matches?.("[data-artwork]")) event.target.remove();
}, true);

document.querySelectorAll(".main-nav a").forEach((link) => link.addEventListener("click", closeMobileNav));

render();
if (state.apiKey) {
  fetchMovies();
} else {
  state.mode = "error";
  render();
  showToast("No TMDB API key set. Add it to TMDB_API_KEY at the top of app.js.");
}
const STORAGE_KEYS = {
  watchlist: "cinescope-watchlist",
  watchlistMovies: "cinescope-watchlist-movies",
  apiKey: "cinescope-tmdb-key",
};

const tmdbImage = (path, size = "w500") =>
  path ? `https://image.tmdb.org/t/p/${size}${path.startsWith("/") ? "" : "/"}${path}` : "";
const tmdbMovieUrl = (id) => `https://www.themoviedb.org/movie/${id}`;
const tmdbImagePath = (path) => path ? `/${path}` : "";

// Paste your TMDB v3 API key between the quotes. Everyone who opens the site uses it,
// so nobody has to enter a key. Note: anything in this file is public once pushed to GitHub.
const TMDB_API_KEY = "";

const LANGUAGE_NAMES = {
  en: "English", hi: "Hindi", ta: "Tamil", te: "Telugu", ml: "Malayalam",
  kn: "Kannada", bn: "Bengali", mr: "Marathi", pa: "Punjabi", gu: "Gujarati",
  ko: "Korean", ja: "Japanese", fr: "French", es: "Spanish",
  it: "Italian", de: "German", zh: "Chinese", pt: "Portuguese",
};
const INDIAN_LANGUAGE_CODES = new Set(["hi", "ta", "te", "ml", "kn", "bn", "mr", "pa", "gu"]);


const state = {
  movies: [],
  trendingMovies: [],
  featuredMovie: null,
  shelves: { international: [], india: [], underseen: [] },
  catalog: new Map(),
  listLabel: "",
  mode: "loading",
  feed: "trending",
  trendingIsLive: false,
  filters: { query: "", region: "all", language: "all", genre: "all" },
  watchlist: loadStoredArray(STORAGE_KEYS.watchlist),
  watchlistMovies: loadStoredObject(STORAGE_KEYS.watchlistMovies),
  apiKey: loadStoredValue(STORAGE_KEYS.apiKey) || TMDB_API_KEY,
  genreMap: new Map(),
  searchTimer: 0,
  requestId: 0,
  activeDetail: null,
};

const ui = {
  heroArt: document.querySelector("#hero-art"),
  heroTitle: document.querySelector("#hero-title"),
  heroMeta: document.querySelector("#hero-meta"),
  heroDescription: document.querySelector("#hero-description"),
  heroMode: document.querySelector("#hero-mode"),
  heroSource: document.querySelector("#hero-source"),
  heroWatchlist: document.querySelector("#hero-watchlist"),
  movieGrid: document.querySelector("#movie-grid"),
  watchlistGrid: document.querySelector("#watchlist-grid"),
  watchlistEmpty: document.querySelector("#watchlist-empty"),
  movieCount: document.querySelector("#watchlist-count"),
  libraryMode: document.querySelector("#library-mode"),
  filterSummary: document.querySelector("#filter-summary"),
  emptyState: document.querySelector("#empty-state"),
  query: document.querySelector("#search-input"),
  region: document.querySelector("#region-filter"),
  language: document.querySelector("#language-filter"),
  genre: document.querySelector("#genre-filter"),
  detail: document.querySelector("#detail-dialog"),
  settings: document.querySelector("#settings-dialog"),
  toast: document.querySelector("#toast"),
  nav: document.querySelector("#main-nav"),
};

function loadStoredArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value.map(String) : [];
  } catch {
    return [];
  }
}

function loadStoredObject(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function loadStoredValue(key) {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function saveWatchlist() {
  try {
    localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(state.watchlist));
    localStorage.setItem(STORAGE_KEYS.watchlistMovies, JSON.stringify(state.watchlistMovies));
  } catch {
    showToast("Your browser couldn't save the watchlist. Check its storage settings and try again.");
  }
}

function moviePoster(movie) {
  return movie.posterUrl || tmdbImage(movie.posterPath);
}

function movieBackdrop(movie) {
  return movie.backdropUrl || tmdbImage(movie.backdropPath, "w1280") || moviePoster(movie);
}

function movieSourceUrl(movie) {
  return movie.sourceUrl || (movie.tmdbId || movie.id ? tmdbMovieUrl(movie.tmdbId || movie.id) : "");
}

function isSaved(movie) {
  return state.watchlist.includes(String(movie.id));
}

function safeText(value) {
  return value == null ? "" : String(value).trim();
}

function getVisibleMovies(list = state.movies) {
  const { query, region, language, genre } = state.filters;
  const needle = query.trim().toLocaleLowerCase();
  return list.filter((movie) => {
    const searchText = [
      movie.title, movie.originalTitle, movie.year, movie.genres?.join(" "),
      movie.releaseDate, movie.language, movie.countries?.join(" "), movie.overview,
    ].join(" ").toLocaleLowerCase();
    return (!needle || searchText.includes(needle))
      && (region === "all" || (region === "india" ? movie.origin === "India" : movie.origin === "International"))
      && (language === "all" || movie.language === language)
      && (genre === "all" || movie.genres?.includes(genre));
  });
}

function cardMetadata(movie) {
  const details = [movie.language, movie.countries?.join(", ")].filter(Boolean);
  return details.map(escapeHTML).join(" <span aria-hidden=\"true\">·</span> ");
}

function ratingMarkup(movie) {
  if (!Number.isFinite(movie.rating) || !movie.ratingCount) return "";
  return `<span class="database-score" aria-label="TMDB score ${movie.rating.toFixed(1)} out of 10">TMDB ${movie.rating.toFixed(1)}</span>`;
}

function cardMarkup(movie, variant = "poster") {
  const poster = moviePoster(movie);
  const saved = isSaved(movie);
  const fallback = `<span class="artwork-fallback">${escapeHTML(movie.title)}</span>`;
  if (variant === "editorial") {
    return `
      <article class="editorial-card" data-movie-id="${escapeHTML(movie.id)}" tabindex="0" aria-label="Open ${escapeHTML(movie.title)} details">
        <div class="editorial-image">
          ${fallback}${poster ? `<img src="${escapeHTML(movieBackdrop(movie))}" alt="" loading="lazy" data-artwork>` : ""}
          <button class="save-button${saved ? " is-saved" : ""}" type="button" data-watchlist-id="${escapeHTML(movie.id)}" aria-label="${saved ? "Remove from" : "Add to"} watchlist: ${escapeHTML(movie.title)}" aria-pressed="${saved}">${saved ? "−" : "+"}</button>
        </div>
        <div class="editorial-card-copy"><p class="card-overline">${escapeHTML(movie.language || movie.origin || "CINESCOPE PICK")}</p><h3>${escapeHTML(movie.title)}</h3><p>${escapeHTML(movie.editorialNote || movie.overview || "")}</p><span>${escapeHTML(movie.year || "")} <span aria-hidden="true">·</span> ${escapeHTML((movie.genres || []).slice(0, 2).join(" / "))}</span></div>
      </article>`;
  }
  return `
    <article class="film-card" data-movie-id="${escapeHTML(movie.id)}" tabindex="0" aria-label="Open ${escapeHTML(movie.title)} details">
      <div class="film-poster">
        ${fallback}${poster ? `<img src="${escapeHTML(poster)}" alt="Poster artwork for ${escapeHTML(movie.title)}" loading="lazy" data-artwork>` : ""}
        <button class="save-button${saved ? " is-saved" : ""}" type="button" data-watchlist-id="${escapeHTML(movie.id)}" aria-label="${saved ? "Remove from" : "Add to"} watchlist: ${escapeHTML(movie.title)}" aria-pressed="${saved}">${saved ? "−" : "+"}</button>
        <div class="poster-hover"><span>${escapeHTML(movie.editorialNote || movie.overview || "")}</span><span class="hover-action">Read film notes ↗</span></div>
        ${ratingMarkup(movie)}
      </div>
      <div class="film-card-copy"><div class="film-title-line"><h3>${escapeHTML(movie.title)}</h3><span>${escapeHTML(movie.year || "")}</span></div><p class="film-locale">${cardMetadata(movie)}</p><p class="film-genres">${escapeHTML((movie.genres || []).slice(0, 3).join(" · "))}</p></div>
    </article>`;
}

function renderRail(elementId, movies, variant = "poster") {
  const element = document.getElementById(elementId);
  if (!element) return;
  element.innerHTML = movies.map((movie) => cardMarkup(movie, variant)).join("");
}

function renderHero() {
  const movie = state.featuredMovie;
  if (!movie) {
    ui.heroArt.style.backgroundImage = "";
    ui.heroTitle.textContent = state.mode === "error" ? "Couldn't load films" : "Loading films…";
    ui.heroMeta.innerHTML = "";
    ui.heroDescription.textContent = state.mode === "error"
      ? "Check the TMDB API key in app.js and your network connection."
      : "Fetching the latest films from TMDB.";
    ui.heroMode.textContent = "TMDB";
    ui.heroSource.textContent = "";
    return;
  }
  const backdrop = movieBackdrop(movie);
  ui.heroArt.style.backgroundImage = backdrop ? `url("${backdrop}")` : "";
  ui.heroArt.setAttribute("aria-label", `${movie.title} featured film backdrop`);
  ui.heroTitle.textContent = movie.title;
  ui.heroMeta.innerHTML = [
    movie.year ? `<span>${escapeHTML(movie.year)}</span>` : "",
    movie.genres?.length ? `<span>${escapeHTML(movie.genres.slice(0, 2).join(" / "))}</span>` : "",
    movie.language ? `<span>${escapeHTML(movie.language)}</span>` : "",
    ratingMarkup(movie),
  ].filter(Boolean).join("");
  ui.heroDescription.textContent = movie.editorialNote || movie.overview || "A film selected by CineScope.";
  const liveFeature = Boolean(movie.isLive);
  ui.heroMode.textContent = liveFeature
    ? (state.filters.query && !state.trendingIsLive
      ? "TMDB · SEARCH RESULT"
      : `TMDB · LIVE ${state.feed === "popular" ? "POPULAR" : "WEEKLY"} LIST`)
    : "CINESCOPE PICK";
  ui.heroSource.textContent = liveFeature
    ? (state.filters.query && !state.trendingIsLive
      ? "Live search selection · TMDB"
      : `Live ${state.feed === "popular" ? "popular" : "weekly"} selection · TMDB`)
    : "Selection · TMDB";
  ui.heroWatchlist.textContent = isSaved(movie) ? "Remove from watchlist" : "Add to watchlist";
}

function renderEditorialSections() {
  renderRail("editorial-grid", state.trendingMovies.slice(0, 3), "editorial");
  renderRail("international-rail", state.shelves.international);
  renderRail("india-rail", state.shelves.india);
  renderRail("underseen-rail", state.shelves.underseen);
}

function renderWeeklyShelf() {
  const liveFeed = state.trendingIsLive;
  const feedLabel = state.feed === "popular" ? "POPULAR FILMS · TMDB" : "TRENDING THIS WEEK · TMDB";
  document.querySelector("#weekly-kicker").textContent = liveFeed ? feedLabel : "CINESCOPE EDITORIAL SELECTION";
  document.querySelector("#weekly-title").innerHTML = liveFeed
    ? (state.feed === "popular" ? "Popular on <em>TMDB.</em>" : "This week in <em>film.</em>")
    : "A good place to <em>start.</em>";
  document.querySelector("#weekly-description").textContent = liveFeed
    ? (state.feed === "popular" ? "TMDB's current popular-movie list." : "Current weekly trends, supplied by TMDB.")
    : "Loading from TMDB…";
  renderRail("weekly-rail", state.trendingMovies);
  document.querySelectorAll("[data-feed]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.feed === state.feed);
    button.disabled = !state.apiKey;
  });
}

function renderLibrary() {
  const movies = getVisibleMovies();
  ui.movieGrid.innerHTML = movies.map((movie) => cardMarkup(movie)).join("");
  ui.movieGrid.hidden = movies.length === 0;
  ui.emptyState.hidden = movies.length !== 0;
  ui.filterSummary.textContent = `${movies.length} ${movies.length === 1 ? "film" : "films"} · ${state.filters.query ? "filtered results" : "in this selection"}`;
  if (state.mode === "live" && state.listLabel) {
    ui.libraryMode.textContent = state.listLabel;
  } else if (state.mode === "live") {
    ui.libraryMode.textContent = state.filters.query
      ? "Live TMDB search results"
      : `Live TMDB ${state.feed === "popular" ? "popular" : "weekly"} list`;
  } else {
    ui.libraryMode.textContent = state.mode === "error" ? "Couldn't reach TMDB" : "Loading from TMDB…";
  }
}

function renderWatchlist() {
  const movies = state.watchlist.map((id) =>
    state.watchlistMovies[id] || state.catalog.get(id),
  ).filter(Boolean);
  ui.watchlistGrid.innerHTML = movies.map((movie) => cardMarkup(movie)).join("");
  ui.watchlistGrid.hidden = movies.length === 0;
  ui.watchlistEmpty.hidden = movies.length !== 0;
  ui.movieCount.textContent = String(state.watchlist.length);
}

function render() {
  renderHero();
  renderWeeklyShelf();
  renderEditorialSections();
  renderLibrary();
  renderWatchlist();
}

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add("is-visible");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => ui.toast.classList.remove("is-visible"), 4000);
}

function getMovie(id) {
  const key = String(id);
  return state.catalog.get(key)
    || state.movies.find((movie) => String(movie.id) === key)
    || state.watchlistMovies[key];
}

function registerMovies(list) {
  list.forEach((movie) => state.catalog.set(String(movie.id), movie));
}

function toggleWatchlist(id) {
  const key = String(id);
  const movie = getMovie(key);
  if (!movie) return;
  if (state.watchlist.includes(key)) {
    state.watchlist = state.watchlist.filter((savedId) => savedId !== key);
    delete state.watchlistMovies[key];
    showToast("Removed from your watchlist.");
  } else {
    state.watchlist = [...state.watchlist, key];
    state.watchlistMovies[key] = movie;
    showToast("Saved to your watchlist on this device.");
  }
  saveWatchlist();
  render();
  if (ui.detail.open && state.activeDetail && String(state.activeDetail.id) === key) updateDetailActions(state.activeDetail);
}

function setOptionalDetail(id, value) {
  const node = document.getElementById(id);
  if (!node) return;
  node.textContent = safeText(value);
  node.hidden = !safeText(value);
}

function renderDetailFacts(movie) {
  const releaseValue = movie.releaseDate
    ? new Date(`${movie.releaseDate}T00:00:00`).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
    : movie.year;
  const facts = [
    [movie.releaseDate ? "Release date" : "Release year", releaseValue],
    ["Runtime", movie.runtime ? `${movie.runtime} min` : ""],
    ["Original language", movie.language],
    ["Country", movie.countries?.join(", ")],
  ].filter(([, value]) => safeText(value));
  document.querySelector("#detail-facts").innerHTML = facts.map(([label, value]) =>
    `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`,
  ).join("");
}

function renderSimilar(movie) {
  const ids = movie.similar || [];
  const similar = ids.map((id) => getMovie(id)).filter(Boolean);
  const section = document.querySelector("#similar-films");
  const list = document.querySelector("#similar-list");
  section.hidden = similar.length === 0;
  list.innerHTML = similar.map((item) =>
    `<button type="button" class="similar-link" data-similar-id="${item.id}">${escapeHTML(item.title)} <span aria-hidden="true">↗</span></button>`,
  ).join("");
}

function updateDetailActions(movie) {
  const saved = isSaved(movie);
  const watchlistButton = document.querySelector("#detail-watchlist");
  watchlistButton.textContent = saved ? "Remove from watchlist" : "Add to watchlist";
  watchlistButton.dataset.watchlistId = movie.id;
  watchlistButton.setAttribute("aria-pressed", String(saved));
  const trailer = document.querySelector("#detail-trailer");
  if (movie.officialTrailerUrl) {
    trailer.href = movie.officialTrailerUrl;
    trailer.hidden = false;
  } else {
    trailer.removeAttribute("href");
    trailer.hidden = true;
  }
  const source = document.querySelector("#detail-source");
  const sourceUrl = movieSourceUrl(movie);
  source.href = sourceUrl || "#";
  source.hidden = !sourceUrl;
}

function renderDetails(movie) {
  state.activeDetail = movie;
  const poster = document.querySelector("#detail-poster");
  const posterUrl = moviePoster(movie);
  poster.innerHTML = `<span class="artwork-fallback">${escapeHTML(movie.title)}</span>${posterUrl ? `<img src="${escapeHTML(posterUrl)}" alt="Poster artwork for ${escapeHTML(movie.title)}" data-artwork>` : ""}`;
  const backdrop = movieBackdrop(movie);
  document.querySelector("#detail-cover").style.backgroundImage = backdrop
    ? `linear-gradient(0deg, #111319 0%, rgba(17,19,25,.05) 72%), url("${backdrop}")`
    : "linear-gradient(135deg,#24232a,#0b0c10)";
  document.querySelector("#detail-title").textContent = movie.title;
  setOptionalDetail("detail-original", movie.originalTitle && movie.originalTitle !== movie.title ? `Original title: ${movie.originalTitle}` : "");
  renderDetailFacts(movie);
  document.querySelector("#detail-genres").textContent = movie.genres?.join(" · ") || "";
  document.querySelector("#detail-genres").hidden = !movie.genres?.length;
  setOptionalDetail("detail-overview", movie.overview);
  setOptionalDetail("detail-editorial", movie.editorialNote ? `CINESCOPE NOTE — ${movie.editorialNote}` : "");
  const creditRows = [
    ["Director", movie.director],
    ["Cast", movie.cast?.join(", ")],
  ].filter(([, value]) => safeText(value));
  document.querySelector("#detail-credits").innerHTML = creditRows.map(([label, value]) =>
    `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`,
  ).join("");
  const score = Number.isFinite(movie.rating) && movie.ratingCount
    ? `TMDB ${movie.rating.toFixed(1)} / 10 · ${movie.ratingCount.toLocaleString()} votes`
    : "";
  setOptionalDetail("detail-score", score);
  updateDetailActions(movie);
  renderSimilar(movie);
}

function findOfficialTrailer(videos) {
  return (videos || []).find((video) =>
    video.site === "YouTube" && video.type === "Trailer" && video.official && video.key,
  );
}

async function fetchMovieDetails(movie) {
  const tmdbId = movie.tmdbId || movie.id;
  if (!state.apiKey || !tmdbId) return;
  const loading = document.querySelector("#detail-loading");
  loading.hidden = false;
  try {
    const base = `https://api.themoviedb.org/3/movie/${tmdbId}`;
    const key = `api_key=${encodeURIComponent(state.apiKey)}`;
    const responses = await Promise.all([
      fetch(`${base}?${key}`),
      fetch(`${base}/credits?${key}`),
      fetch(`${base}/videos?${key}`),
      fetch(`${base}/similar?${key}`),
    ]);
    const failed = responses.find((response) => !response.ok);
    if (failed) throw new Error(`TMDB detail request failed (${failed.status}).`);
    const [details, credits, videos, similarData] = await Promise.all(responses.map((response) => response.json()));
    const trailer = findOfficialTrailer(videos.results);
    const similarMovies = (similarData.results || []).slice(0, 6).map(normalizeTMDBMovie);
    registerMovies(similarMovies);
    const updated = {
      ...movie,
      title: details.title || movie.title,
      originalTitle: details.original_title || movie.originalTitle,
      year: (details.release_date || "").slice(0, 4) || movie.year,
      releaseDate: details.release_date || "",
      runtime: details.runtime || null,
      genres: (details.genres || []).map((genre) => genre.name),
      language: languageName(details.original_language) || movie.language,
      countries: (details.production_countries || []).map((country) => country.name),
      posterPath: details.poster_path || movie.posterPath,
      backdropPath: details.backdrop_path || movie.backdropPath,
      overview: details.overview || "",
      rating: Number.isFinite(details.vote_average) ? details.vote_average : null,
      ratingCount: details.vote_count || 0,
      director: credits.crew?.find((person) => person.job === "Director")?.name || "",
      cast: (credits.cast || []).slice(0, 6).map((person) => person.name),
      officialTrailerUrl: trailer ? `https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}` : "",
      sourceUrl: tmdbMovieUrl(details.id),
      origin: details.production_countries?.length
        ? (details.production_countries.some((country) => country.iso_3166_1 === "IN") ? "India" : "International")
        : "",
      similar: similarMovies.map((item) => item.id),
      isLive: true,
    };
    registerMovies([updated]);
    if (state.watchlist.includes(String(movie.id))) {
      state.watchlistMovies[String(movie.id)] = updated;
      saveWatchlist();
    }
    if (state.activeDetail && String(state.activeDetail.id) === String(movie.id)) renderDetails(updated);
  } catch (error) {
    console.error("Could not load TMDB film details:", error);
    showToast(`${error.message} Showing available catalogue details.`);
  } finally {
    loading.hidden = true;
  }
}

function openDetails(movie) {
  if (!movie) return;
  renderDetails(movie);
  if (!ui.detail.open) ui.detail.showModal();
  fetchMovieDetails(movie);
}

function languageName(code) {
  return LANGUAGE_NAMES[code] || "";
}

function languageCode(name) {
  return Object.keys(LANGUAGE_NAMES).find((code) => LANGUAGE_NAMES[code] === name) || "";
}

function normalizeTMDBMovie(movie) {
  const countries = movie.origin_country || [];
  return {
    id: movie.id,
    tmdbId: movie.id,
    title: movie.title || movie.name || "",
    originalTitle: movie.original_title || "",
    year: (movie.release_date || "").slice(0, 4),
    releaseDate: movie.release_date || "",
    runtime: null,
    genres: (movie.genre_ids || []).map((id) => state.genreMap.get(id)).filter(Boolean),
    language: languageName(movie.original_language),
    languageCode: movie.original_language || "",
    countries: countries.map(countryName).filter(Boolean),
    origin: countries.length
      ? (countries.includes("IN") ? "India" : "International")
      : (INDIAN_LANGUAGE_CODES.has(movie.original_language) ? "India" : "International"),
    posterPath: tmdbImagePath(movie.poster_path),
    backdropPath: tmdbImagePath(movie.backdrop_path),
    overview: movie.overview || "",
    rating: Number.isFinite(movie.vote_average) ? movie.vote_average : null,
    ratingCount: movie.vote_count || 0,
    director: "",
    cast: [],
    editorialNote: "",
    sourceUrl: tmdbMovieUrl(movie.id),
    isLive: true,
  };
}

function countryName(code) {
  const countryNames = {
    US: "United States", IN: "India", GB: "United Kingdom", KR: "South Korea",
    CA: "Canada", AU: "Australia", JP: "Japan", FR: "France", DE: "Germany",
    ES: "Spain", IT: "Italy", MX: "Mexico",
  };
  return countryNames[code] || "";
}

async function fetchMovies(query = "") {
  if (!state.apiKey) return false;
  const requestId = ++state.requestId;
  ui.libraryMode.textContent = query ? "Searching TMDB…" : "Loading TMDB weekly list…";
  const path = query
    ? "search/movie"
    : state.feed === "popular"
      ? "movie/popular"
      : "trending/movie/week";
  const url = new URL(`https://api.themoviedb.org/3/${path}`);
  url.searchParams.set("api_key", state.apiKey);
  if (query) url.searchParams.set("query", query);
  try {
    const [movieResponse, genreResponse] = await Promise.all([
      fetch(url),
      fetch(`https://api.themoviedb.org/3/genre/movie/list?api_key=${encodeURIComponent(state.apiKey)}`),
    ]);
    if (!movieResponse.ok) throw new Error(`TMDB request failed (${movieResponse.status}). Check the API key and network connection.`);
    if (!genreResponse.ok) throw new Error(`TMDB genre request failed (${genreResponse.status}).`);
    const [movieData, genreData] = await Promise.all([movieResponse.json(), genreResponse.json()]);
    if (requestId !== state.requestId) return;
    state.genreMap = new Map((genreData.genres || []).map((genre) => [genre.id, genre.name]));
    const liveMovies = (movieData.results || []).filter((movie) => movie.media_type !== "person").map(normalizeTMDBMovie);
    state.movies = liveMovies;
    registerMovies(liveMovies);
    state.listLabel = "";
    state.mode = "live";
    if (!query) {
      state.trendingMovies = liveMovies;
      state.trendingIsLive = true;
      if (liveMovies.length) state.featuredMovie = liveMovies.find((movie) => movie.backdropPath) || liveMovies[0];
    } else if (!state.trendingIsLive && liveMovies.length) {
      state.featuredMovie = liveMovies[0];
    }
    render();
    if (!query && !state.shelvesLoaded) loadShelves();
    return true;
  } catch (error) {
    if (requestId !== state.requestId) return false;
    console.error("Unable to load the TMDB movie list:", error);
    if (!state.movies.length) state.mode = "error";
    render();
    showToast(error.message);
    return false;
  }
}

async function discoverMovies(params, forceOrigin = "") {
  const url = new URL("https://api.themoviedb.org/3/discover/movie");
  url.searchParams.set("api_key", state.apiKey);
  Object.entries(params).forEach(([name, value]) => url.searchParams.set(name, value));
  const response = await fetch(url);
  if (!response.ok) throw new Error(`TMDB request failed (${response.status}).`);
  const data = await response.json();
  const movies = (data.results || []).map(normalizeTMDBMovie)
    .map((movie) => (forceOrigin ? { ...movie, origin: forceOrigin } : movie));
  registerMovies(movies);
  return movies;
}

async function loadShelves() {
  if (!state.apiKey) return;
  state.shelvesLoaded = true;
  const [international, india, underseen] = await Promise.allSettled([
    discoverMovies({ sort_by: "popularity.desc", with_original_language: "en|ko|fr|es|it|ja|de", "vote_count.gte": 300 }, "International"),
    discoverMovies({ sort_by: "popularity.desc", with_origin_country: "IN", "vote_count.gte": 50 }, "India"),
    discoverMovies({ sort_by: "vote_average.desc", "vote_average.gte": 7.3, "vote_count.gte": 300, "vote_count.lte": 4000 }),
  ]);
  const value = (result) => (result.status === "fulfilled" ? result.value : []);
  state.shelves = { international: value(international), india: value(india), underseen: value(underseen) };
  if ([international, india, underseen].some((result) => result.status === "rejected")) {
    state.shelvesLoaded = false;
    console.error("Some TMDB shelves failed to load.");
  }
  renderEditorialSections();
}

function setFilters({ query = state.filters.query, region = state.filters.region, language = state.filters.language, genre = state.filters.genre } = {}) {
  state.filters = { query, region, language, genre };
  ui.query.value = query;
  ui.region.value = region;
  ui.language.value = language;
  ui.genre.value = genre;
  renderLibrary();
}

function resetFilters() {
  setFilters({ query: "", region: "all", language: "all", genre: "all" });
  if (state.apiKey && state.mode === "live") fetchMovies();
}

async function selectIndianLanguage(language) {
  setFilters({ region: "india", language, genre: "all" });
  document.querySelector("#films").scrollIntoView({ behavior: "smooth" });
  const code = languageCode(language);
  if (!state.apiKey || !code) return;
  const requestId = ++state.requestId;
  try {
    const movies = await discoverMovies({ sort_by: "popularity.desc", with_original_language: code, with_origin_country: "IN", "vote_count.gte": 20 }, "India");
    if (requestId !== state.requestId) return;
    state.movies = movies;
    state.mode = "live";
    state.listLabel = `Live TMDB · popular ${language} films`;
    renderLibrary();
  } catch (error) {
    if (requestId === state.requestId) showToast(`${error.message} Showing the current list.`);
  }
}

function closeMobileNav() {
  ui.nav.classList.remove("is-open");
  document.querySelector("[data-action='menu']").setAttribute("aria-expanded", "false");
}

document.addEventListener("click", (event) => {
  const saveButton = event.target.closest("[data-watchlist-id]");
  if (saveButton) {
    event.stopPropagation();
    toggleWatchlist(saveButton.dataset.watchlistId);
    return;
  }
  const similarButton = event.target.closest("[data-similar-id]");
  if (similarButton) {
    openDetails(getMovie(similarButton.dataset.similarId));
    return;
  }
  const movieCard = event.target.closest("[data-movie-id]");
  if (movieCard) {
    openDetails(getMovie(movieCard.dataset.movieId));
    return;
  }
  const languageButton = event.target.closest("[data-language]");
  if (languageButton) {
    selectIndianLanguage(languageButton.dataset.language);
    return;
  }
  const genreButton = event.target.closest("[data-genre]");
  if (genreButton) {
    setFilters({ genre: genreButton.dataset.genre });
    document.querySelector("#films").scrollIntoView({ behavior: "smooth" });
    return;
  }
  const scrollButton = event.target.closest("[data-scroll]");
  if (scrollButton) {
    document.getElementById(scrollButton.dataset.scroll).scrollBy({ left: 620, behavior: "smooth" });
    return;
  }
  const feedButton = event.target.closest("[data-feed]");
  if (feedButton) {
    if (!state.apiKey) {
      showToast("Connect a TMDB API key to view live weekly and popular lists.");
      return;
    }
    state.feed = feedButton.dataset.feed;
    state.filters.query = "";
    ui.query.value = "";
    fetchMovies();
    return;
  }
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  if (action === "hero-details") openDetails(state.featuredMovie);
  if (action === "hero-watchlist") toggleWatchlist(state.featuredMovie?.id);
  if (action === "settings") {
    closeMobileNav();
    document.querySelector("#api-key-input").value = state.apiKey;
    ui.settings.showModal();
  }
  if (action === "close-dialog") event.target.closest("dialog").close();
  if (action === "clear-filters") resetFilters();
  if (action === "sample-mode") {
    // Clears any key saved in this browser and goes back to the built-in key.
    state.apiKey = TMDB_API_KEY;
    try {
      localStorage.removeItem(STORAGE_KEYS.apiKey);
    } catch {
      /* ignore */
    }
    ui.settings.close();
    state.shelvesLoaded = false;
    if (state.apiKey) {
      fetchMovies();
      showToast("Using the built-in TMDB key.");
    } else {
      showToast("No built-in TMDB key is set in app.js.");
    }
  }
  if (action === "menu") {
    const isOpen = ui.nav.classList.toggle("is-open");
    event.currentTarget.setAttribute("aria-expanded", String(isOpen));
  }
});

document.querySelector("#settings-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const apiKey = document.querySelector("#api-key-input").value.trim();
  if (!apiKey) {
    showToast("Enter an API key, or close this dialog to keep the built-in key.");
    return;
  }
  state.apiKey = apiKey;
  let storageError = false;
  try {
    localStorage.setItem(STORAGE_KEYS.apiKey, apiKey);
  } catch {
    storageError = true;
  }
  state.feed = "trending";
  state.shelvesLoaded = false;
  setFilters({ query: "", region: "all", language: "all", genre: "all" });
  ui.settings.close();
  const connected = await fetchMovies();
  if (storageError) showToast(connected
    ? "TMDB is connected for this page, but your browser couldn't save the key."
    : "The key couldn't be saved and TMDB could not be reached. Check the key and network.");
});

ui.query.addEventListener("input", () => {
  const query = ui.query.value;
  setFilters({ query });
  state.requestId += 1;
  clearTimeout(state.searchTimer);
  if (state.apiKey) {
    state.searchTimer = setTimeout(() => fetchMovies(query.trim()), query.trim() ? 350 : 0);
  }
});

ui.query.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    ui.query.value = "";
    setFilters({ query: "" });
  }
});

ui.region.addEventListener("change", () => setFilters({ region: ui.region.value }));
ui.language.addEventListener("change", () => setFilters({ language: ui.language.value }));
ui.genre.addEventListener("change", () => setFilters({ genre: ui.genre.value }));

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    ui.query.focus();
  }
  if (event.key === "Escape") closeMobileNav();
});

document.addEventListener("keydown", (event) => {
  const card = event.target.closest?.("[data-movie-id]");
  if (card && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    openDetails(getMovie(card.dataset.movieId));
  }
});

document.addEventListener("error", (event) => {
  if (event.target.matches?.("[data-artwork]")) event.target.remove();
}, true);

document.querySelectorAll(".main-nav a").forEach((link) => link.addEventListener("click", closeMobileNav));

render();
if (state.apiKey) {
  fetchMovies();
} else {
  state.mode = "error";
  render();
  showToast("No TMDB API key set. Add it to TMDB_API_KEY at the top of app.js.");
}
