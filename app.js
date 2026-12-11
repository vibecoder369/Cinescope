const STORAGE_KEYS = {
  watchlist: "cinescope-watchlist",
  watchlistMovies: "cinescope-watchlist-movies",
  apiKey: "cinescope-tmdb-key",
};

const tmdbImage = (path, size = "w500") =>
  path ? `https://image.tmdb.org/t/p/${size}${path.startsWith("/") ? "" : "/"}${path}` : "";
const tmdbMovieUrl = (id) => `https://www.themoviedb.org/movie/${id}`;
const tmdbImagePath = (path) => path ? `/${path}` : "";

// The sample catalogue is hand-curated; ratings and popularity are intentionally omitted.
const sampleMovies = [
  {
    id: 693134, title: "Dune: Part Two", originalTitle: "Dune: Part Two", year: 2024, runtime: 166,
    genres: ["Science Fiction", "Adventure"], language: "English", countries: ["United States", "Canada"], origin: "International",
    posterPath: "1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg", backdropPath: "xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
    overview: "Paul Atreides joins Chani and the Fremen on a journey shaped by revenge, love, and the future of an entire world.",
    director: "Denis Villeneuve", cast: ["Timothée Chalamet", "Zendaya", "Rebecca Ferguson"],
    editorialNote: "A vast science-fiction epic that keeps its focus on the intimate choices at its centre.",
    shelves: ["starting", "international", "editors"], similar: [157336, 329865],
  },
  {
    id: 666277, title: "Past Lives", originalTitle: "Past Lives", year: 2023, runtime: 106,
    genres: ["Drama", "Romance"], language: "English", countries: ["United States", "South Korea"], origin: "International",
    posterPath: "k3waqVXSnvCZWfJYNtdamTgTtTA.jpg",
    overview: "Two childhood friends reconnect years after their lives diverge, considering the people they were and the lives they chose.",
    director: "Celine Song", cast: ["Greta Lee", "Teo Yoo", "John Magaro"],
    editorialNote: "A quietly observed story about distance, memory, and the meanings we give to chance.",
    shelves: ["starting", "international", "underseen", "editors"], similar: [313369, 575351],
  },
  {
    id: 569094, title: "Spider-Man: Across the Spider-Verse", originalTitle: "Spider-Man: Across the Spider-Verse", year: 2023, runtime: 140,
    genres: ["Animation", "Action", "Adventure", "Science Fiction"], language: "English", countries: ["United States"], origin: "International",
    posterPath: "8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
    overview: "Miles Morales crosses paths with a new team of Spider-heroes and discovers that protecting the multiverse comes at a cost.",
    director: "Joaquim Dos Santos, Kemp Powers, Justin K. Thompson", cast: ["Shameik Moore", "Hailee Steinfeld", "Brian Tyree Henry"],
    editorialNote: "A hand-crafted visual universe that makes animation feel newly expansive.",
    shelves: ["starting", "international", "editors"], similar: [508442, 1184918],
  },
  {
    id: 120467, title: "The Grand Budapest Hotel", originalTitle: "The Grand Budapest Hotel", year: 2014, runtime: 99,
    genres: ["Comedy", "Drama", "Adventure"], language: "English", countries: ["United States", "Germany"], origin: "International",
    posterPath: "eWdyYQreja6JGCzqHWXpWHDrrPo.jpg",
    overview: "A hotel concierge and his young protégé become entangled in a stolen painting, a family fortune, and a rapidly changing Europe.",
    director: "Wes Anderson", cast: ["Ralph Fiennes", "Tony Revolori", "Saoirse Ronan"],
    editorialNote: "A precise, playful comedy with a melancholy view of the worlds we lose.",
    shelves: ["international", "editors"], similar: [313369, 546554],
  },
  {
    id: 157336, title: "Interstellar", originalTitle: "Interstellar", year: 2014, runtime: 169,
    genres: ["Adventure", "Drama", "Science Fiction"], language: "English", countries: ["United States", "United Kingdom"], origin: "International",
    posterPath: "gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    overview: "As Earth becomes harder to inhabit, a pilot joins an expedition beyond the solar system in search of a future for humanity.",
    director: "Christopher Nolan", cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
    editorialNote: "Big-screen science fiction grounded by a surprisingly personal question about family and time.",
    shelves: ["starting", "international", "editors"], similar: [693134, 329865],
  },
  {
    id: 545611, title: "Everything Everywhere All at Once", originalTitle: "Everything Everywhere All at Once", year: 2022, runtime: 140,
    genres: ["Action", "Adventure", "Science Fiction", "Comedy"], language: "English", countries: ["United States"], origin: "International",
    posterPath: "u68AjlvlutfEIcpmbYpKcdi09ut.jpg",
    overview: "An overwhelmed laundromat owner is pulled into a multiverse-spanning crisis that reframes her relationship with her family.",
    director: "Daniel Kwan, Daniel Scheinert", cast: ["Michelle Yeoh", "Stephanie Hsu", "Ke Huy Quan"],
    editorialNote: "Its unruly inventiveness keeps circling back to a small, human act of understanding.",
    shelves: ["starting", "international", "underseen", "editors"], similar: [569094, 157336],
  },
  {
    id: 546554, title: "Knives Out", originalTitle: "Knives Out", year: 2019, runtime: 130,
    genres: ["Mystery", "Thriller", "Crime", "Comedy"], language: "English", countries: ["United States"], origin: "International",
    posterPath: "pThyQovXQrw2m0s9x82twj48Jq4.jpg",
    overview: "A detective investigates a celebrated novelist's death, finding that every member of the family has a story to tell.",
    director: "Rian Johnson", cast: ["Daniel Craig", "Ana de Armas", "Chris Evans"],
    editorialNote: "A lively ensemble mystery built around sharp character work as much as its puzzle.",
    shelves: ["international"], similar: [419430, 593643],
  },
  {
    id: 313369, title: "La La Land", originalTitle: "La La Land", year: 2016, runtime: 128,
    genres: ["Comedy", "Drama", "Romance", "Music"], language: "English", countries: ["United States"], origin: "International",
    posterPath: "uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
    overview: "An actor and a jazz musician fall in love while building separate creative lives in Los Angeles.",
    director: "Damien Chazelle", cast: ["Ryan Gosling", "Emma Stone", "John Legend"],
    editorialNote: "A modern musical about ambition, affection, and the compromises that accompany both.",
    shelves: ["international", "underseen"], similar: [666277, 120467],
  },
  {
    id: 414906, title: "The Batman", originalTitle: "The Batman", year: 2022, runtime: 176,
    genres: ["Crime", "Mystery", "Thriller"], language: "English", countries: ["United States"], origin: "International",
    posterPath: "74xTEgt7R36Fpooo50r9T25onhq.jpg", backdropPath: "djCPA8NYhhsDT1DVTViOgH4INqY.jpg",
    overview: "A young Batman follows a trail of clues through Gotham's corruption as a killer begins targeting the city's elite.",
    director: "Matt Reeves", cast: ["Robert Pattinson", "Zoë Kravitz", "Jeffrey Wright"],
    editorialNote: "A rain-soaked detective story that treats Gotham as a character in its own right.",
    shelves: ["international"], similar: [546554, 419430],
  },
  {
    id: 1184918, title: "The Wild Robot", originalTitle: "The Wild Robot", year: 2024, runtime: 102,
    genres: ["Animation", "Science Fiction", "Family"], language: "English", countries: ["United States"], origin: "International",
    posterPath: "pZM7mqVI9gnjbZZaKwIBrIc7s70.jpg",
    overview: "A service robot is stranded in the wilderness and learns to live among the animals who share the island.",
    director: "Chris Sanders", cast: ["Lupita Nyong'o", "Pedro Pascal", "Kit Connor"],
    editorialNote: "An animated adventure attentive to the fragile bonds formed between very different lives.",
    shelves: ["international"], similar: [569094, 508442],
  },
  {
    id: 419430, title: "Get Out", originalTitle: "Get Out", year: 2017, runtime: 104,
    genres: ["Mystery", "Thriller", "Horror"], language: "English", countries: ["United States"], origin: "International",
    posterPath: "tFXcEccSQMf3lfhfXKSU9iRBpa3.jpg",
    overview: "A weekend visit to his girlfriend's family begins awkwardly and grows increasingly unsettling as a Black photographer notices the house's strange routines.",
    director: "Jordan Peele", cast: ["Daniel Kaluuya", "Allison Williams", "Bradley Whitford"],
    editorialNote: "A tightly controlled thriller whose unease builds through ordinary social exchanges.",
    shelves: ["international", "underseen"], similar: [546554, 593643],
  },
  {
    id: 278, title: "The Shawshank Redemption", originalTitle: "The Shawshank Redemption", year: 1994, runtime: 142,
    genres: ["Drama", "Crime"], language: "English", countries: ["United States"], origin: "International",
    posterPath: "9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg",
    overview: "Two men form a friendship over decades in prison, holding on to possibility in circumstances designed to extinguish it.",
    director: "Frank Darabont", cast: ["Tim Robbins", "Morgan Freeman", "Bob Gunton"],
    editorialNote: "A patient character drama about friendship and the work of keeping hope alive.",
    shelves: ["international"], similar: [120467, 666277],
  },
  {
    id: 361743, title: "Top Gun: Maverick", originalTitle: "Top Gun: Maverick", year: 2022, runtime: 131,
    genres: ["Action", "Drama"], language: "English", countries: ["United States"], origin: "International",
    posterPath: "n0YuM4f5lvGAP6MAW2kBIzugXnc.jpg",
    overview: "A veteran naval aviator returns to train a new generation of pilots for a demanding mission.",
    director: "Joseph Kosinski", cast: ["Tom Cruise", "Miles Teller", "Jennifer Connelly"],
    editorialNote: "A craft-first action film that makes its practical spectacle feel tactile and immediate.",
    shelves: ["international"], similar: [76341, 693134],
  },
  {
    id: 354912, title: "Coco", originalTitle: "Coco", year: 2017, runtime: 105,
    genres: ["Family", "Animation", "Comedy", "Adventure", "Music"], language: "English", countries: ["United States"], origin: "International",
    posterPath: "6Ryitt95xrO8KXuqRGm1fUuNwqF.jpg",
    overview: "A young musician crosses into the Land of the Dead and uncovers the family history behind the music he loves.",
    director: "Lee Unkrich", cast: ["Anthony Gonzalez", "Gael García Bernal", "Benjamin Bratt"],
    editorialNote: "A colorful family adventure that takes memory and intergenerational care seriously.",
    shelves: ["international"], similar: [508442, 1184918],
  },
  {
    id: 329865, title: "Arrival", originalTitle: "Arrival", year: 2016, runtime: 116,
    genres: ["Drama", "Science Fiction", "Mystery"], language: "English", countries: ["United States", "Canada"], origin: "International",
    posterPath: "pEzNVQfdzYDzVK0XqxERIw2x2se.jpg",
    overview: "A linguist is asked to communicate with visitors from beyond Earth, and the way she understands time begins to change.",
    director: "Denis Villeneuve", cast: ["Amy Adams", "Jeremy Renner", "Forest Whitaker"],
    editorialNote: "A thoughtful first-contact story more interested in listening than spectacle.",
    shelves: ["international", "underseen"], similar: [693134, 157336],
  },
  {
    id: 593643, title: "The Menu", originalTitle: "The Menu", year: 2022, runtime: 107,
    genres: ["Comedy", "Horror", "Thriller"], language: "English", countries: ["United States"], origin: "International",
    posterPath: "fPtUgMcLIboqlTlPrq0bQpKK8eq.jpg",
    overview: "A couple joins an exclusive dinner on a remote island where the carefully planned evening takes a darker turn.",
    director: "Mark Mylod", cast: ["Ralph Fiennes", "Anya Taylor-Joy", "Nicholas Hoult"],
    editorialNote: "A compact, mordant thriller whose setting does as much work as its guests.",
    shelves: ["international"], similar: [546554, 419430],
  },
  {
    id: 76341, title: "Mad Max: Fury Road", originalTitle: "Mad Max: Fury Road", year: 2015, runtime: 120,
    genres: ["Action", "Adventure", "Science Fiction"], language: "English", countries: ["Australia"], origin: "International",
    posterPath: "ulcAi4dKpAjHwYGS08vNyx9H6I9.jpg",
    overview: "In a resource-starved wasteland, a drifter and a determined driver attempt a dangerous escape across the desert.",
    director: "George Miller", cast: ["Tom Hardy", "Charlize Theron", "Nicholas Hoult"],
    editorialNote: "An action film told in movement, with unusually clear visual storytelling.",
    shelves: ["international"], similar: [361743, 693134],
  },
  {
    id: 508442, title: "Soul", originalTitle: "Soul", year: 2020, runtime: 100,
    genres: ["Animation", "Comedy", "Drama", "Music"], language: "English", countries: ["United States"], origin: "International",
    posterPath: "hm58Jw4Lw8OIeECIq5qyPYhAeRJ.jpg",
    overview: "A musician's plans take an unexpected detour, leading him to reconsider what makes a life meaningful.",
    director: "Pete Docter", cast: ["Jamie Foxx", "Tina Fey", "Graham Norton"],
    editorialNote: "An animated reflection on creativity and the small moments that make a life.",
    shelves: ["international"], similar: [1184918, 354912],
  },
  {
    id: 496243, title: "Parasite", originalTitle: "기생충", year: 2019, runtime: 133,
    genres: ["Comedy", "Thriller", "Drama"], language: "Korean", countries: ["South Korea"], origin: "International",
    posterPath: "igICOruFgiqdY1HXwTNRuXJute.jpg",
    overview: "A struggling family gradually becomes entangled in the household and routines of a wealthy family in Seoul.",
    director: "Bong Joon Ho", cast: ["Song Kang-ho", "Lee Sun-kyun", "Cho Yeo-jeong"],
    editorialNote: "A precise social thriller that shifts tone without losing sight of its characters.",
    shelves: ["international", "editors"], similar: [546554, 419430],
  },
  {
    id: 194, title: "Amélie", originalTitle: "Le Fabuleux Destin d'Amélie Poulain", year: 2001, runtime: 122,
    genres: ["Comedy", "Romance"], language: "French", countries: ["France"], origin: "International",
    posterPath: "nSxDa3M9aMvGVLoItzWTepQ5h5d.jpg",
    overview: "A shy café worker in Paris begins quietly improving the lives of people around her while searching for a connection of her own.",
    director: "Jean-Pierre Jeunet", cast: ["Audrey Tautou", "Mathieu Kassovitz", "Rufus"],
    editorialNote: "A playful Paris-set character study, told through small gestures and carefully composed details.",
    shelves: ["international", "underseen"], similar: [313369, 666277],
  },
  {
    id: 1417, title: "Pan's Labyrinth", originalTitle: "El laberinto del fauno", year: 2006, runtime: 118,
    genres: ["Fantasy", "Drama", "War"], language: "Spanish", countries: ["Spain", "Mexico"], origin: "International",
    posterPath: "khBQ6nN5FLfg9XgPXIZDkABJjqo.jpg",
    overview: "In postwar Spain, a young girl discovers a labyrinth and a series of tests that complicate the harsh reality around her.",
    director: "Guillermo del Toro", cast: ["Ivana Baquero", "Sergi López", "Maribel Verdú"],
    editorialNote: "A dark fable whose imagined world never softens the historical one around it.",
    shelves: ["international", "underseen"], similar: [538858, 693134],
  },
  {
    id: 11216, title: "Cinema Paradiso", originalTitle: "Nuovo Cinema Paradiso", year: 1988, runtime: 123,
    genres: ["Drama", "Romance"], language: "Italian", countries: ["Italy"], origin: "International",
    posterPath: "gMNPJmXEEG5OxeRDEudY6oXa5Xm.jpg",
    overview: "A filmmaker looks back on his childhood friendship with a cinema projectionist and the theatre that introduced him to movies.",
    director: "Giuseppe Tornatore", cast: ["Philippe Noiret", "Jacques Perrin", "Salvatore Cascio"],
    editorialNote: "A personal remembrance of moviegoing, friendship, and the places that make both possible.",
    shelves: ["international", "editors", "underseen"], similar: [666277, 120467],
  },
  {
    id: 20453, title: "3 Idiots", originalTitle: "3 Idiots", year: 2009, runtime: 171,
    genres: ["Drama", "Comedy"], language: "Hindi", countries: ["India"], origin: "India",
    posterPath: "gmSRHU1Wtiatj8KoyVt8rT9ockx.jpg",
    overview: "Three engineering students negotiate friendship, family expectations, and a rigid academic culture.",
    director: "Rajkumar Hirani", cast: ["Aamir Khan", "R. Madhavan", "Sharman Joshi"],
    editorialNote: "A campus comedy with a warm-hearted critique of measuring young lives by achievement alone.",
    shelves: ["india"], similar: [538858, 575351],
  },
  {
    id: 538858, title: "Tumbbad", originalTitle: "तुम्बाड", year: 2018, runtime: 113,
    genres: ["Fantasy", "Horror"], language: "Hindi", countries: ["India"], origin: "India",
    posterPath: "z1xOCxw780WFJC5uCTMfCkQ4Agi.jpg",
    overview: "Across several decades, a family becomes entangled with a forbidden ancestral treasure in a village shaped by rain and folklore.",
    director: "Rahi Anil Barve", cast: ["Sohum Shah", "Jyoti Malshe", "Anita Date"],
    editorialNote: "A carefully textured folk-horror story about inheritance and the appetite for more.",
    shelves: ["india", "underseen"], similar: [419430, 693134],
  },
  {
    id: 587030, title: "Kaithi", originalTitle: "கைதி", year: 2019, runtime: 147,
    genres: ["Action", "Thriller", "Crime"], language: "Tamil", countries: ["India"], origin: "India",
    posterPath: "hOF9CgPsy9aLr5GJEBESC8MEXFy.jpg",
    overview: "A man released from prison for one night tries to reach his daughter while helping a group of endangered police officers.",
    director: "Lokesh Kanagaraj", cast: ["Karthi", "Narain", "Arjun Das"],
    editorialNote: "A propulsive, mostly single-night action story built around a surprisingly tender motive.",
    shelves: ["india"], similar: [579974, 858485],
  },
  {
    id: 579974, title: "RRR", originalTitle: "RRR", year: 2022, runtime: 187,
    genres: ["Action", "History", "Drama"], language: "Telugu", countries: ["India"], origin: "India",
    posterPath: "tjpiEnZBUAA8pdNPRKa5vP2Zpqw.jpg",
    overview: "A fictional story follows two revolutionaries whose paths cross in a friendship tested by an impossible choice.",
    director: "S. S. Rajamouli", cast: ["N. T. Rama Rao Jr.", "Ram Charan", "Alia Bhatt"],
    editorialNote: "An exuberant historical fantasy, staged with a scale and rhythm all its own.",
    shelves: ["india"], similar: [587030, 361743],
  },
  {
    id: 575351, title: "Kumbalangi Nights", originalTitle: "കുമ്പളങ്ങി നൈറ്റ്‌സ്", year: 2019, runtime: 135,
    genres: ["Comedy", "Drama", "Romance"], language: "Malayalam", countries: ["India"], origin: "India",
    posterPath: "lJ3RvIirE2C7gdBKvPRaoQ3iCo2.jpg",
    overview: "Four brothers in a coastal village navigate their uneasy family life as one of them tries to build a relationship.",
    director: "Madhu C. Narayanan", cast: ["Shane Nigam", "Soubin Shahir", "Sreenath Bhasi"],
    editorialNote: "A lived-in family drama attentive to home, masculinity, and the possibility of change.",
    shelves: ["india", "underseen"], similar: [666277, 20453],
  },
  {
    id: 858485, title: "Kantara", originalTitle: "ಕಾಂತಾರ", year: 2022, runtime: 149,
    genres: ["Action", "Adventure", "Thriller"], language: "Kannada", countries: ["India"], origin: "India",
    posterPath: "9kZSZlmj0nxxYvrBhKcs615xUIL.jpg",
    overview: "A village's relationship with its land and traditions comes into conflict with local power and a forest officer.",
    director: "Rishab Shetty", cast: ["Rishab Shetty", "Sapthami Gowda", "Kishore"],
    editorialNote: "A rooted Kannada film that brings landscape, folklore, and conflict into the same frame.",
    shelves: ["india"], similar: [587030, 538858],
  },
];

const state = {
  movies: [...sampleMovies],
  trendingMovies: sampleMovies.filter((movie) => movie.shelves.includes("starting")),
  featuredMovie: sampleMovies[0],
  mode: "sample",
  feed: "trending",
  trendingIsLive: false,
  filters: { query: "", region: "all", language: "all", genre: "all" },
  watchlist: loadStoredArray(STORAGE_KEYS.watchlist),
  watchlistMovies: loadStoredObject(STORAGE_KEYS.watchlistMovies),
  apiKey: loadStoredValue(STORAGE_KEYS.apiKey),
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
  const movie = state.featuredMovie || sampleMovies[0];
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
    : "CINESCOPE PICK · SAMPLE CATALOGUE";
  ui.heroSource.textContent = liveFeature
    ? (state.filters.query && !state.trendingIsLive
      ? "Live search selection · TMDB"
      : `Live ${state.feed === "popular" ? "popular" : "weekly"} selection · TMDB`)
    : "Editorial selection · No live scores in sample mode";
  ui.heroWatchlist.textContent = isSaved(movie) ? "Remove from watchlist" : "Add to watchlist";
}

function renderEditorialSections() {
  const get = (id) => sampleMovies.find((movie) => movie.id === id);
  renderRail("editorial-grid", [get(693134), get(545611), get(666277)].filter(Boolean), "editorial");
  renderRail("international-rail", sampleMovies.filter((movie) => movie.origin === "International"));
  renderRail("india-rail", sampleMovies.filter((movie) => movie.origin === "India"));
  renderRail("underseen-rail", sampleMovies.filter((movie) => movie.shelves.includes("underseen")));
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
    : "A considered selection from the sample catalogue; not a live popularity ranking.";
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
  if (state.mode === "live") {
    ui.libraryMode.textContent = state.filters.query
      ? "Live TMDB search results"
      : `Live TMDB ${state.feed === "popular" ? "popular" : "weekly"} list`;
  } else {
    ui.libraryMode.textContent = "Sample catalogue · editorial selections · no live trend claims";
  }
}

function renderWatchlist() {
  const movies = state.watchlist.map((id) =>
    state.watchlistMovies[id] || state.movies.find((movie) => String(movie.id) === id) || sampleMovies.find((movie) => String(movie.id) === id),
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
  return state.movies.find((movie) => String(movie.id) === key)
    || state.watchlistMovies[key]
    || sampleMovies.find((movie) => String(movie.id) === key);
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
  const similar = ids.map((id) => sampleMovies.find((item) => item.id === id)).filter(Boolean);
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
    ]);
    const failed = responses.find((response) => !response.ok);
    if (failed) throw new Error(`TMDB detail request failed (${failed.status}).`);
    const [details, credits, videos] = await Promise.all(responses.map((response) => response.json()));
    const trailer = findOfficialTrailer(videos.results);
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
      isLive: true,
    };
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
  const names = {
    en: "English", hi: "Hindi", ta: "Tamil", te: "Telugu", ml: "Malayalam",
    kn: "Kannada", ko: "Korean", ja: "Japanese", fr: "French", es: "Spanish",
    it: "Italian", de: "German", zh: "Chinese", pt: "Portuguese",
  };
  return names[code] || "";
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
    origin: countries.length ? (countries.includes("IN") ? "India" : "International") : "",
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
    state.mode = "live";
    if (!query) {
      state.trendingMovies = liveMovies;
      state.trendingIsLive = true;
      if (liveMovies.length) state.featuredMovie = liveMovies.find((movie) => movie.backdropPath) || liveMovies[0];
    } else if (!state.trendingIsLive && liveMovies.length) {
      state.featuredMovie = liveMovies[0];
    }
    render();
    return true;
  } catch (error) {
    if (requestId !== state.requestId) return false;
    console.error("Unable to load the TMDB movie list:", error);
    state.movies = [...sampleMovies];
    state.trendingMovies = sampleMovies.filter((movie) => movie.shelves.includes("starting"));
    state.featuredMovie = sampleMovies[0];
    state.mode = "sample";
    state.trendingIsLive = false;
    render();
    showToast(`${error.message} Returning to the sample catalogue.`);
    return false;
  }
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

function selectIndianLanguage(language) {
  setFilters({ region: "india", language, genre: "all" });
  document.querySelector("#films").scrollIntoView({ behavior: "smooth" });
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
    openDetails(sampleMovies.find((movie) => movie.id === Number(similarButton.dataset.similarId)));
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
    state.requestId += 1;
    state.apiKey = "";
    state.mode = "sample";
    state.feed = "trending";
    state.trendingIsLive = false;
    state.movies = [...sampleMovies];
    state.trendingMovies = sampleMovies.filter((movie) => movie.shelves.includes("starting"));
    state.featuredMovie = sampleMovies[0];
    let storageError = false;
    try {
      localStorage.removeItem(STORAGE_KEYS.apiKey);
    } catch {
      storageError = true;
    }
    ui.settings.close();
    render();
    showToast(storageError
      ? "Showing the sample catalogue, but the saved API key could not be cleared."
      : "Showing the sample catalogue. No live scores or trends are shown.");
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
    showToast("Enter an API key, or continue with the sample catalogue.");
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
if (state.apiKey) fetchMovies();
