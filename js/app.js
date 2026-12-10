const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/";
const KEY = CONFIG.TMDB_KEY;
const isToken = KEY.length > 40;

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const LANGUAGES = {
  all: { label: "All Languages", short: "Global" },
  en: { label: "English", short: "EN" },
  ml: { label: "Malayalam", short: "ML" },
  hi: { label: "Hindi", short: "HI" },
  ta: { label: "Tamil", short: "TA" }
};

const GENRES = [
  { id: "action", title: "Action & Adventure", movie: "28|12", tv: "10759" },
  { id: "thriller", title: "Thriller & Crime", movie: "53|80", tv: "80|9648" },
  { id: "comedy", title: "Comedy", movie: "35", tv: "35" },
  { id: "drama", title: "Drama", movie: "18", tv: "18" },
  { id: "scifi", title: "Sci-Fi & Fantasy", movie: "878|14", tv: "10765" },
  { id: "romance", title: "Romance", movie: "10749", tv: null },
  { id: "horror", title: "Horror", movie: "27", tv: null },
  { id: "family", title: "Family", movie: "10751", tv: "10751" },
  { id: "animation", title: "Animation", movie: "16", tv: "16" },
  { id: "documentary", title: "Documentary", movie: "99", tv: "99" }
];

const ROW_ICONS = {
  trending: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  popular: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  "coming-soon": '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01"/>',
  "top10-movies": '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  "top10-tv": '<rect x="2" y="7" width="20" height="15" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/>',
  action: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  thriller: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  comedy: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2.5 4 2.5 4-2.5 4-2.5"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
  drama: '<path d="M4 5c0-1.1.9-2 2-2h12a2 2 0 0 1 2 2v6a8 8 0 0 1-16 0V5Z"/><path d="M9 9h.01M15 9h.01M9.5 14a3.5 3.5 0 0 1 5 0"/>',
  scifi: '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-45 12 12)"/>',
  romance: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  horror: '<path d="M9 10h.01M15 10h.01M12 2a8 8 0 0 0-8 8v11l3-2 2.5 2 2.5-2 2.5 2 2.5-2 3 2V10a8 8 0 0 0-8-8Z"/>',
  family: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  animation: '<path d="m12 3-1.91 5.81a2 2 0 0 1-1.28 1.28L3 12l5.81 1.91a2 2 0 0 1 1.28 1.28L12 21l1.91-5.81a2 2 0 0 1 1.28-1.28L21 12l-5.81-1.91a2 2 0 0 1-1.28-1.28L12 3Z"/>',
  documentary: '<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>'
};

function getRowIcon(id) {
  const paths = ROW_ICONS[id] || '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3V9z"/>';
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

const langDisplay = typeof Intl !== "undefined" && Intl.DisplayNames
  ? new Intl.DisplayNames(["en"], { type: "language" })
  : null;

const getLanguageName = (code) => {
  if (!code) return "";
  if (LANGUAGES[code]) return LANGUAGES[code].label;
  try {
    return langDisplay ? langDisplay.of(code) : code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
};

const state = {
  tab: "home",
  lang: "all",
  query: "",
  catalogKey: "",
  heroSlides: [],
  heroIndex: 0,
  heroTimer: null,
  loadSeq: 0,
  searchSeq: 0
};

const apiCache = new Map();
const reducedMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

async function tmdb(path, params = {}) {
  const isImages = path.endsWith("/images");
  const all = isImages
    ? { ...params }
    : { language: CONFIG.LANG, region: CONFIG.REGION, ...params };
  const entries = Object.entries(all).filter(([, v]) => v !== undefined && v !== null && v !== "");
  entries.sort(([a], [b]) => a.localeCompare(b));

  const url = new URL(API + path);
  for (const [k, v] of entries) url.searchParams.set(k, v);
  const cacheKey = url.toString();
  if (apiCache.has(cacheKey)) return apiCache.get(cacheKey);

  if (!isToken) url.searchParams.set("api_key", KEY);
  const res = await fetch(url, isToken ? { headers: { Authorization: "Bearer " + KEY } } : {});
  if (!res.ok) throw new Error("TMDB " + res.status);
  const data = await res.json();
  apiCache.set(cacheKey, data);
  return data;
}

const normalize = (item, fallbackType) => {
  const type = item.media_type === "tv" || item.media_type === "movie" ? item.media_type : fallbackType;
  const date = item.release_date || item.first_air_date || "";
  return {
    ...item,
    _type: type,
    _title: item.title || item.name || "Untitled",
    _releaseDate: date,
    _year: date.slice(0, 4)
  };
};

function formatReleaseDate(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  }).format(dt);
}

function interleave(lists, limit = 20) {
  const seen = new Set();
  const out = [];
  const maxLen = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < maxLen && out.length < limit; i++) {
    for (const list of lists) {
      const item = list[i];
      if (!item || !item.poster_path) continue;
      const uid = `${item._type}-${item.id}`;
      if (seen.has(uid)) continue;
      seen.add(uid);
      out.push(item);
      if (out.length >= limit) break;
    }
  }
  return out;
}

function isoDaysAgo(days) {
  const d = new Date(Date.now() - days * 86400000);
  return d.toISOString().slice(0, 10);
}

async function discover(type, params = {}) {
  const base = {
    include_adult: false,
    sort_by: "popularity.desc",
    ...params
  };
  const data = await tmdb(`/discover/${type}`, base);
  return (data.results || []).map((x) => normalize(x, type)).filter((x) => x.poster_path);
}

async function fetchTrending(tab, lang) {
  if (lang === "all") {
    const endpoint = tab === "movies" ? "/trending/movie/week" : tab === "tv" ? "/trending/tv/week" : "/trending/all/week";
    const data = await tmdb(endpoint);
    return (data.results || [])
      .filter((x) => x.media_type !== "person" && x.poster_path)
      .map((x) => normalize(x, tab === "tv" ? "tv" : "movie"));
  }

  const since = isoDaysAgo(240);
  const today = isoDaysAgo(0);
  const minVotes = lang === "en" ? 40 : 2;

  const getLangTrending = async (type) => {
    const dateKey = type === "movie" ? "primary_release_date" : "air_date";
    let list = await discover(type, {
      with_original_language: lang,
      [`${dateKey}.gte`]: since,
      [`${dateKey}.lte`]: today,
      "vote_count.gte": minVotes
    });
    if (list.length < 8) {
      const fallback = await discover(type, { with_original_language: lang, "vote_count.gte": 1 });
      list = interleave([list, fallback]);
    }
    return list;
  };

  if (tab === "movies") return getLangTrending("movie");
  if (tab === "tv") return getLangTrending("tv");
  const [movies, tv] = await Promise.all([getLangTrending("movie"), getLangTrending("tv")]);
  return interleave([movies, tv]);
}

async function fetchPopular(tab, lang) {
  if (lang === "all") {
    if (tab === "movies") {
      const d = await tmdb("/movie/popular");
      return (d.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    }
    if (tab === "tv") {
      const d = await tmdb("/tv/popular");
      return (d.results || []).map((x) => normalize(x, "tv")).filter((x) => x.poster_path);
    }
    const [m, t] = await Promise.all([tmdb("/movie/popular"), tmdb("/tv/popular")]);
    return interleave([
      (m.results || []).map((x) => normalize(x, "movie")),
      (t.results || []).map((x) => normalize(x, "tv"))
    ]);
  }

  const minVotes = lang === "en" ? 80 : 3;
  if (tab === "movies") return discover("movie", { with_original_language: lang, "vote_count.gte": minVotes });
  if (tab === "tv") return discover("tv", { with_original_language: lang, "vote_count.gte": Math.min(minVotes, 5) });
  const [m, t] = await Promise.all([
    discover("movie", { with_original_language: lang, "vote_count.gte": minVotes }),
    discover("tv", { with_original_language: lang, "vote_count.gte": 2 })
  ]);
  return interleave([m, t]);
}

async function fetchComingSoon(tab, lang) {
  const today = isoDaysAgo(0);

  if (tab === "tv") {
    const params = {
      "first_air_date.gte": today,
      ...(lang !== "all" ? { with_original_language: lang } : {})
    };
    let list = await discover("tv", params);
    if (list.length < 6 && lang === "all") {
      const onAir = await tmdb("/tv/on_the_air");
      list = interleave([list, (onAir.results || []).map((x) => normalize(x, "tv"))]);
    }
    return list;
  }

  if (lang === "all") {
    const d = await tmdb("/movie/upcoming");
    const items = (d.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    const future = items.filter((x) => x._releaseDate && x._releaseDate >= today);
    return future.length >= 6 ? future : items;
  }

  let list = await discover("movie", {
    with_original_language: lang,
    "primary_release_date.gte": today
  });
  if (list.length < 6) {
    const recentWindow = await discover("movie", {
      with_original_language: lang,
      "primary_release_date.gte": isoDaysAgo(30)
    });
    list = interleave([list, recentWindow]);
  }
  return list;
}

async function fetchTop10(type, lang) {
  if (lang === "all") {
    const data = await tmdb(`/trending/${type}/day`);
    return (data.results || [])
      .map((x) => normalize(x, type))
      .filter((x) => x.poster_path)
      .slice(0, 10);
  }

  const dateKey = type === "movie" ? "primary_release_date" : "air_date";
  const since = isoDaysAgo(180);
  const today = isoDaysAgo(0);
  const minVotes = lang === "en" ? 20 : 1;

  let list = await discover(type, {
    with_original_language: lang,
    [`${dateKey}.gte`]: since,
    [`${dateKey}.lte`]: today,
    "vote_count.gte": minVotes
  });
  if (list.length < 10) {
    const fallback = await discover(type, { with_original_language: lang });
    list = interleave([list, fallback], 10);
  }
  return list.slice(0, 10);
}

async function fetchGenre(genre, tab, lang) {
  const minVotes = lang === "all" ? 25 : lang === "en" ? 30 : 1;
  const langParam = lang === "all" ? {} : { with_original_language: lang };

  const fetchType = (type, genreIds) =>
    genreIds
      ? discover(type, { ...langParam, with_genres: genreIds, "vote_count.gte": minVotes })
      : Promise.resolve([]);

  if (tab === "movies") return fetchType("movie", genre.movie);
  if (tab === "tv") return fetchType("tv", genre.tv);

  const [m, t] = await Promise.all([fetchType("movie", genre.movie), fetchType("tv", genre.tv)]);
  return interleave([m, t]);
}

/* Rendering */
const card = (item, options = {}) => {
  if (!item.poster_path) return "";
  const rank = options.rank || 0;
  const showTypeBadge = state.tab === "home" && !options.hideTypeBadge;
  const typeLabel = item._type === "tv" ? "TV" : "Movie";
  const rating = item.vote_average
    ? `<span class="rate"><span class="rate-star" aria-hidden="true">★</span> ${item.vote_average.toFixed(1)}</span>`
    : "";

  const today = isoDaysAgo(0);
  const showRelease = Boolean(options.showReleaseDate || (item._releaseDate && item._releaseDate > today));
  const formattedDate = showRelease ? formatReleaseDate(item._releaseDate) : "";
  const releaseBadge = formattedDate
    ? `<div class="poster-date"><span class="poster-date-pill"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="3"></rect><path d="M16 2v4M8 2v4M3 10h18"></path></svg><span>${esc(formattedDate)}</span></span></div>`
    : "";

  const subParts = formattedDate
    ? [showTypeBadge ? typeLabel : "Coming Soon"].filter(Boolean)
    : [item._year, showTypeBadge ? typeLabel : ""].filter(Boolean);

  const rankClass = rank ? `is-ranked${rank >= 10 ? " is-rank-10" : ""}` : "";
  const rankMarkup = rank ? `<span class="rank-num" aria-hidden="true">${rank}</span>` : "";

  return `
    <div class="card ${formattedDate ? "has-release-date" : ""} ${rankClass}" data-id="${item.id}" data-type="${item._type}" tabindex="0" role="button" aria-label="${esc(rank ? `#${rank} ${item._title}` : item._title)}">
      <div class="card-frame">
        ${rankMarkup}
        <div class="card-media">
          <div class="card-poster">
            <img loading="lazy" decoding="async" src="${IMG}w342${item.poster_path}" alt="${esc(item._title)}">
            ${rating}
            ${releaseBadge}
            <div class="card-overlay">
              <button type="button" class="card-action primary" data-action="watch" data-id="${item.id}" data-type="${item._type}">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
                Watch Now
              </button>
              <button type="button" class="card-action secondary" data-action="trailer" data-id="${item.id}" data-type="${item._type}">
                Watch Trailer
              </button>
            </div>
          </div>
        </div>
      </div>
      <span class="t">${esc(item._title)}</span>
      ${subParts.length ? `<span class="sub">${esc(subParts.join(" · "))}</span>` : ""}
    </div>`;
};

function renderSkeletons() {
  $("#hero").hidden = false;
  $("#hero").innerHTML = `<div class="skeleton-hero"></div>`;
  $("#genreBar").hidden = true;
  const rowCount = 4;
  $("#rows").innerHTML = Array.from({ length: rowCount }, () => `
    <section class="row">
      <div class="row-head"><h2 class="row-title"><span class="row-bar" aria-hidden="true"></span><span>Loading…</span></h2></div>
      <div class="scroller">
        ${Array.from({ length: 8 }, () => `<div class="skeleton-card"></div>`).join("")}
      </div>
    </section>
  `).join("");
}

function pickBestLogo(logos, item) {
  if (!Array.isArray(logos) || !logos.length) return "";
  const pref = state.lang !== "all" ? state.lang : "en";
  const allowed = new Set([pref, "en", item.original_language, null].filter((x) => x !== undefined));
  const langScore = (iso) => {
    const code = iso ? String(iso).toLowerCase().split("-")[0] : null;
    if (code === pref) return 4;
    if (code === "en") return 3;
    if (code === item.original_language) return 2;
    if (code === null) return 1;
    return 0;
  };
  const ranked = logos
    .filter((l) => {
      if (!l || !l.file_path) return false;
      const code = l.iso_639_1 ? String(l.iso_639_1).toLowerCase().split("-")[0] : null;
      return allowed.has(code);
    })
    .slice()
    .sort((a, b) => {
      const ls = langScore(b.iso_639_1) - langScore(a.iso_639_1);
      if (ls !== 0) return ls;
      const wideA = (a.aspect_ratio || 1) >= 1.25 ? 1 : 0;
      const wideB = (b.aspect_ratio || 1) >= 1.25 ? 1 : 0;
      if (wideB !== wideA) return wideB - wideA;
      const pngA = /\.svg$/i.test(a.file_path) ? 0 : 1;
      const pngB = /\.svg$/i.test(b.file_path) ? 0 : 1;
      if (pngB !== pngA) return pngB - pngA;
      return (b.vote_average || 0) - (a.vote_average || 0) || (b.width || 0) - (a.width || 0);
    });
  return ranked[0]?.file_path || "";
}

function getLogoSrc(logoPath) {
  if (!logoPath) return "";
  return /\.svg$/i.test(logoPath) ? `${IMG}original${logoPath}` : `${IMG}w500${logoPath}`;
}

function formatHeroHeading(title) {
  const idx = title.indexOf(": ");
  if (idx > 0 && idx < title.length - 2) {
    const main = title.slice(0, idx).trim();
    const sub = title.slice(idx + 2).trim();
    return `<span class="hero-title-main">${esc(main)}</span><span class="hero-title-sub">${esc(sub)}</span>`;
  }
  return `<span class="hero-title-sub">${esc(title)}</span>`;
}

function hydrateHeroLogo(item) {
  if (!item) return Promise.resolve();
  if (item._logoPromise) return item._logoPromise;
  item._logoPromise = (async () => {
    try {
      const data = await tmdb(`/${item._type}/${item.id}/images`);
      item._logoPath = pickBestLogo(data.logos, item);
    } catch {
      item._logoPath = "";
    }
  })();
  return item._logoPromise;
}

function renderHeroSlide(index) {
  const slides = state.heroSlides;
  const heroEl = $("#hero");
  if (!slides.length) {
    heroEl.hidden = true;
    $("#rows").classList.add("is-compact");
    return;
  }
  heroEl.hidden = false;
  $("#rows").classList.remove("is-compact");

  const safeIdx = ((index % slides.length) + slides.length) % slides.length;
  state.heroIndex = safeIdx;
  const m = slides[safeIdx];
  if (!m._logoPath && m._logoPromise) {
    m._logoPromise.then(() => {
      if (state.heroSlides[state.heroIndex] === m && m._logoPath && !state.query) {
        renderHeroSlide(state.heroIndex);
      }
    });
  }
  const typeLabel = m._type === "tv" ? "TV Series" : "Movie";
  const langLabel = getLanguageName(m.original_language);
  const ratingMarkup = m.vote_average ? `<span class="hero-meta-star" aria-hidden="true">★</span> ${m.vote_average.toFixed(1)}` : "";
  const metaText = [esc(typeLabel), m._year ? esc(m._year) : "", langLabel ? esc(langLabel) : "", ratingMarkup]
    .filter(Boolean)
    .join(`<span class="hero-dot-sep" aria-hidden="true">·</span>`);
  const headingHtml = formatHeroHeading(m._title);
  const titleMarkup = m._logoPath
    ? `<h1 class="sr-only">${headingHtml}</h1><img class="hero-logo" src="${esc(getLogoSrc(m._logoPath))}" alt="${esc(m._title)}" onerror="this.style.display='none';this.previousElementSibling.classList.remove('sr-only')">`
    : `<h1>${headingHtml}</h1>`;

  const dots = slides.length > 1
    ? `
      <div class="hero-controls" aria-label="Featured slides">
        <button type="button" class="hero-nav-btn" data-hero-step="-1" aria-label="Previous featured title">&#8249;</button>
        <div class="hero-dots">
          ${slides
            .map((_, i) => `<button type="button" class="hero-dot ${i === safeIdx ? "is-active" : ""}" data-hero-index="${i}" aria-label="Slide ${i + 1}"></button>`)
            .join("")}
        </div>
        <button type="button" class="hero-nav-btn" data-hero-step="1" aria-label="Next featured title">&#8250;</button>
      </div>`
    : "";

  heroEl.innerHTML = `
    <div class="hero-bg">
      <img src="${IMG}w1280${m.backdrop_path}" alt="">
    </div>
    <div class="hero-txt">
      ${titleMarkup}
      <div class="hero-badges">
        <span class="hero-pill accent">Trending #${safeIdx + 1}</span>
        <span class="hero-meta-line">${metaText}</span>
      </div>
      <div class="hero-actions">
        <button type="button" class="btn" data-action="watch" data-id="${m.id}" data-type="${m._type}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
          Watch Now
        </button>
        <button type="button" class="btn-ghost" data-action="trailer" data-id="${m.id}" data-type="${m._type}">Watch Trailer</button>
      </div>
      <p>${esc(m.overview || "Explore details, trailers, and where to watch.")}</p>
    </div>
    ${dots}
  `;
}

function startHeroAutoplay() {
  stopHeroAutoplay();
  if (reducedMotion() || state.heroSlides.length < 2) return;
  state.heroTimer = setInterval(() => {
    if (!$("#modal").hidden || state.query) return;
    renderHeroSlide(state.heroIndex + 1);
  }, 7500);
}

function stopHeroAutoplay() {
  if (state.heroTimer) {
    clearInterval(state.heroTimer);
    state.heroTimer = null;
  }
}

function renderGenreBar(renderedRows) {
  const bar = $("#genreBar");
  if (!renderedRows.length) {
    bar.hidden = true;
    bar.innerHTML = "";
    return;
  }
  bar.hidden = false;
  bar.innerHTML = renderedRows
    .map((r, i) => `<button type="button" class="genre-chip ${i === 0 ? "is-active" : ""}" data-scroll-to="row-${r.id}">${esc(r.title)}</button>`)
    .join("");
}

function renderRows(renderedRows) {
  const langTag = state.lang === "all" ? "" : LANGUAGES[state.lang].label;
  const tabTag = state.tab === "movies" ? "Movies" : state.tab === "tv" ? "TV Series" : "";
  const badgeText = [langTag, tabTag].filter(Boolean).join(" · ");

  if (!renderedRows.length) {
    $("#rows").innerHTML = `<p class="msg">No titles matched this combination yet. Try switching language or category.</p>`;
    return;
  }

  $("#rows").innerHTML = renderedRows
    .map((row) => `
      <section class="row" id="row-${row.id}">
        <div class="row-head">
          <h2 class="row-title">
            <span class="row-icon" aria-hidden="true">${getRowIcon(row.id)}</span>
            <span class="row-bar" aria-hidden="true"></span>
            <span>${esc(row.title)}</span>
          </h2>
          ${badgeText ? `<span class="row-tag">${esc(badgeText)}</span>` : ""}
        </div>
        <div class="row-track">
          <button type="button" class="row-arrow prev is-disabled" data-row-scroll="-1" aria-label="Scroll left">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <div class="scroller ${row.ranked ? "is-ranked" : ""}">
            ${row.items.map((item, idx) => card(item, {
              showReleaseDate: row.id === "coming-soon",
              rank: row.ranked ? idx + 1 : 0,
              hideTypeBadge: Boolean(row.ranked)
            })).join("")}
          </div>
          <button type="button" class="row-arrow next" data-row-scroll="1" aria-label="Scroll right">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>
      </section>
    `)
    .join("");

  setupRowScrollers();
  observeRowsForGenreBar();
}

function updateRowArrows(scroller) {
  const track = scroller.closest(".row-track");
  if (!track) return;
  const prev = track.querySelector(".row-arrow.prev");
  const next = track.querySelector(".row-arrow.next");
  const atStart = scroller.scrollLeft <= 6;
  const atEnd = scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 6;
  if (prev) prev.classList.toggle("is-disabled", atStart);
  if (next) next.classList.toggle("is-disabled", atEnd);
}

function setupRowScrollers() {
  $$(".scroller", $("#rows")).forEach((scroller) => {
    updateRowArrows(scroller);
    scroller.addEventListener("scroll", () => updateRowArrows(scroller), { passive: true });
  });
}

let rowObserver = null;
function observeRowsForGenreBar() {
  if (rowObserver) rowObserver.disconnect();
  if (typeof IntersectionObserver === "undefined") return;

  rowObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries.find((e) => e.isIntersecting);
      if (!visible) return;
      const targetId = visible.target.id;
      $$(".genre-chip", $("#genreBar")).forEach((chip) => {
        chip.classList.toggle("is-active", chip.dataset.scrollTo === targetId);
      });
    },
    { rootMargin: "-30% 0px -55% 0px", threshold: 0.05 }
  );

  $$(".row", $("#rows")).forEach((row) => rowObserver.observe(row));
}

async function loadCatalog() {
  const seq = ++state.loadSeq;
  const targetKey = `${state.tab}:${state.lang}`;
  stopHeroAutoplay();

  if (KEY.startsWith("PASTE")) {
    $("#hero").hidden = true;
    $("#genreBar").hidden = true;
    $("#rows").innerHTML = `<p class="msg">Add your TMDB key in <code>js/config.js</code> to load movies and TV series.</p>`;
    return;
  }

  renderSkeletons();

  try {
    const activeGenres = GENRES.filter((g) => (state.tab === "tv" ? Boolean(g.tv) : Boolean(g.movie)));
    const wantTop10Movies = state.tab !== "tv";
    const wantTop10Tv = state.tab !== "movies";
    const [trending, popular, comingSoon, top10Movies, top10Tv, ...genreResults] = await Promise.all([
      fetchTrending(state.tab, state.lang),
      fetchPopular(state.tab, state.lang),
      fetchComingSoon(state.tab, state.lang),
      wantTop10Movies ? fetchTop10("movie", state.lang) : Promise.resolve([]),
      wantTop10Tv ? fetchTop10("tv", state.lang) : Promise.resolve([]),
      ...activeGenres.map((g) => fetchGenre(g, state.tab, state.lang))
    ]);

    if (seq !== state.loadSeq) return;

    const allRows = [
      { id: "trending", title: "Trending Now", items: trending },
      { id: "popular", title: "Popular", items: popular },
      { id: "coming-soon", title: "Coming Soon", items: comingSoon },
      ...(wantTop10Movies ? [{ id: "top10-movies", title: "Top 10 Movies Today", items: top10Movies, ranked: true }] : []),
      ...(wantTop10Tv ? [{ id: "top10-tv", title: "Top 10 TV Series Today", items: top10Tv, ranked: true }] : []),
      ...activeGenres.map((g, i) => ({
        id: g.id,
        title: g.title,
        items: genreResults[i] || []
      }))
    ].filter((r) => r.items.length > 0);

    const heroCandidates = [...trending, ...popular].filter((x) => x.backdrop_path);
    const seenHero = new Set();
    state.heroSlides = heroCandidates.filter((x) => {
      const k = `${x._type}-${x.id}`;
      if (seenHero.has(k)) return false;
      seenHero.add(k);
      return true;
    }).slice(0, 5);

    state.catalogKey = targetKey;

    if (!state.query) {
      renderGenreBar(allRows);
      renderRows(allRows);
      if (state.heroSlides.length) {
        await hydrateHeroLogo(state.heroSlides[0]);
        if (seq !== state.loadSeq || state.query) return;
        renderHeroSlide(0);
        startHeroAutoplay();
        Promise.allSettled(state.heroSlides.slice(1).map((slide) => hydrateHeroLogo(slide)));
      } else {
        renderHeroSlide(0);
      }
    }
  } catch (e) {
    if (seq !== state.loadSeq) return;
    state.catalogKey = "";
    $("#hero").hidden = true;
    $("#genreBar").hidden = true;
    $("#rows").innerHTML = `<p class="msg">Couldn’t load titles. Check your TMDB key in <code>js/config.js</code> and your connection.</p>`;
  }
}

/* Search */
async function search(q) {
  state.query = q;
  const searchWrap = $("#searchForm");
  searchWrap.classList.toggle("has-value", Boolean(q));
  $("#clearSearch").hidden = !q;

  const home = !q;
  $("#hero").hidden = !home || !state.heroSlides.length;
  $("#genreBar").hidden = !home || !$("#genreBar").children.length;
  $("#rows").hidden = !home;
  $("#results").hidden = home;

  if (home) {
    if (state.catalogKey !== `${state.tab}:${state.lang}`) {
      loadCatalog();
    } else {
      startHeroAutoplay();
    }
    return;
  }

  stopHeroAutoplay();
  const seq = ++state.searchSeq;
  $("#resultsTitle").textContent = `Searching “${q}”…`;
  $("#grid").innerHTML = Array.from({ length: 8 }, () => `<div class="skeleton-card"></div>`).join("");

  try {
    const endpoint = state.tab === "movies" ? "/search/movie" : state.tab === "tv" ? "/search/tv" : "/search/multi";
    const fallbackType = state.tab === "tv" ? "tv" : "movie";

    const fetchPage = async (page) => {
      const d = await tmdb(endpoint, { query: q, include_adult: false, page });
      return (d.results || [])
        .filter((x) => (endpoint === "/search/multi" ? x.media_type === "movie" || x.media_type === "tv" : true))
        .map((x) => normalize(x, fallbackType))
        .filter((x) => x.poster_path);
    };

    let items = await fetchPage(1);
    if (state.lang !== "all") {
      items = items.filter((x) => x.original_language === state.lang);
      if (items.length < 8) {
        const page2 = (await fetchPage(2)).filter((x) => x.original_language === state.lang);
        items = interleave([items, page2], 24);
      }
    }

    if (seq !== state.searchSeq) return;

    const scopeParts = [
      state.tab === "movies" ? "Movies" : state.tab === "tv" ? "TV Series" : "",
      state.lang !== "all" ? LANGUAGES[state.lang].label : ""
    ].filter(Boolean);
    const scopeSuffix = scopeParts.length ? ` (${scopeParts.join(" · ")})` : "";
    $("#resultsTitle").textContent = `Results for “${q}”${scopeSuffix}`;
    $("#grid").innerHTML = items.length
      ? items.map((item) => card(item)).join("")
      : `<p class="msg" style="padding:36px 0;grid-column:1/-1">No matching titles found. Try another search or switch language to All Languages.</p>`;
  } catch (e) {
    if (seq !== state.searchSeq) return;
    $("#grid").innerHTML = `<p class="msg" style="padding:36px 0;grid-column:1/-1">Search failed. Check your connection and try again.</p>`;
  }
}

function syncBodyLock() {
  document.body.classList.toggle("lock", !$("#modal").hidden || !$("#playerModal").hidden);
}

/* Modal */
async function openModal(id, type = "movie", options = {}) {
  const modal = $("#modal");
  modal.classList.remove("is-closing");
  modal.hidden = false;
  syncBodyLock();

  const body = $("#modalBody");
  body.innerHTML = `<div class="loader">Loading details…</div>`;

  try {
    const d = await tmdb(`/${type}/${id}`, {
      append_to_response: "videos,watch/providers,credits",
      include_video_language: "en,ml,hi,ta,null"
    });

    const vids = (d.videos?.results || []).filter((v) => v.site === "YouTube");
    const trailer = vids.find((v) => v.type === "Trailer") || vids.find((v) => v.type === "Teaser") || vids[0];
    const wp = (d["watch/providers"]?.results || {})[CONFIG.REGION];

    const logos = (label, list) =>
      list && list.length
        ? `<div class="prov"><span>${label}</span>${list
            .map(
              (p) =>
                `<a href="${esc(wp.link)}" target="_blank" rel="noopener" title="${esc(p.provider_name)}"><img src="${IMG}w92${p.logo_path}" alt="${esc(p.provider_name)}"></a>`
            )
            .join("")}</div>`
        : "";

    const providers = wp ? logos("Stream", wp.flatrate) + logos("Rent", wp.rent) + logos("Buy", wp.buy) : "";
    const autoParam = options.autoplayTrailer ? "?autoplay=1&rel=0" : "?rel=0";
    const media = trailer
      ? `<iframe id="modalTrailerFrame" src="https://www.youtube-nocookie.com/embed/${esc(trailer.key)}${autoParam}" title="Trailer" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
      : d.backdrop_path
        ? `<img src="${IMG}w780${d.backdrop_path}" alt="">`
        : "";

    const title = d.title || d.name || "Untitled";
    const year = (d.release_date || d.first_air_date || "").slice(0, 4);
    const runtime =
      type === "movie"
        ? d.runtime
          ? `${d.runtime} min`
          : ""
        : d.number_of_seasons
          ? `${d.number_of_seasons} Season${d.number_of_seasons > 1 ? "s" : ""}`
          : d.episode_run_time?.[0]
            ? `${d.episode_run_time[0]} min/ep`
            : "";

    const langName = getLanguageName(d.original_language);
    const genres = (d.genres || []).map((g) => g.name).slice(0, 4).join(", ");

    const metaPills = [
      d.vote_average ? `<span class="meta-pill score">★ ${d.vote_average.toFixed(1)}</span>` : "",
      `<span class="meta-pill">${type === "tv" ? "TV Series" : "Movie"}</span>`,
      year ? `<span class="meta-pill">${esc(year)}</span>` : "",
      runtime ? `<span class="meta-pill">${esc(runtime)}</span>` : "",
      langName ? `<span class="meta-pill">${esc(langName)}</span>` : "",
      genres ? `<span class="meta-pill">${esc(genres)}</span>` : ""
    ]
      .filter(Boolean)
      .join("");

    const cast = (d.credits?.cast || []).slice(0, 8);
    const castHtml = cast.length
      ? `
        <div class="cast-section">
          <h3>Top Cast</h3>
          <div class="cast-list">
            ${cast
              .map((person) => {
                const avatar = person.profile_path
                  ? `<img src="${IMG}w185${person.profile_path}" alt="${esc(person.name)}">`
                  : `<span class="cast-fallback">${esc((person.name || "?")[0])}</span>`;
                return `<div class="cast-chip">${avatar}<span>${esc(person.name)}</span></div>`;
              })
              .join("")}
          </div>
        </div>`
      : "";

    body.innerHTML = `
      <div class="video" id="modalMediaBox">${media}</div>
      <div class="info">
        <h2>${esc(title)}</h2>
        ${d.tagline ? `<p class="tagline">${esc(d.tagline)}</p>` : ""}
        <div class="meta">${metaPills}</div>
        <div class="modal-actions">
          <button type="button" class="btn" data-action="watch" data-id="${esc(id)}" data-type="${esc(type)}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
            Watch Now
          </button>
          <button type="button" class="btn-ghost" data-modal-trailer="${trailer ? esc(trailer.key) : ""}">
            Watch Trailer
          </button>
        </div>
        <p class="ov">${esc(d.overview || "No description available yet.")}</p>
        ${castHtml}
        <div class="watch">
          <h3>Where to watch</h3>
          ${providers || `<p class="note">Not listed for your region (${esc(CONFIG.REGION)}) yet.</p>`}
          ${wp ? `<p class="note">Availability data by JustWatch.</p>` : ""}
        </div>
      </div>`;
  } catch (e) {
    body.innerHTML = `<div class="loader">Couldn’t load this title. Close this window and try again.</div>`;
  }
}

function closeModal(immediate = false) {
  const modal = $("#modal");
  if (modal.hidden) return;
  if (immediate || reducedMotion()) {
    modal.hidden = true;
    modal.classList.remove("is-closing");
    $("#modalBody").innerHTML = "";
    syncBodyLock();
    return;
  }
  modal.classList.add("is-closing");
  setTimeout(() => {
    modal.hidden = true;
    modal.classList.remove("is-closing");
    $("#modalBody").innerHTML = "";
    syncBodyLock();
  }, 190);
}

/* Modern Movie / Series Player + NextStream Hook */
const playerState = {
  id: null,
  type: "movie",
  title: "",
  year: "",
  backdrop: "",
  trailerKey: "",
  season: 1,
  episode: 1,
  episodeName: "",
  serverIndex: 0,
  seasons: [],
  episodes: [],
  stream: null,
  isPlaying: false,
  isMuted: false,
  volume: 1,
  speed: 1,
  theater: false,
  ccEnabled: false,
  seq: 0
};

function getNextStreamServers() {
  const ns = CONFIG.NEXTSTREAM || {};
  if (Array.isArray(ns.SOURCES) && ns.SOURCES.length) return ns.SOURCES;
  if (ns.API_BASE || ns.MOVIE_URL || ns.TV_URL) {
    return [{ name: "NextStream", apiBase: ns.API_BASE, apiKey: ns.API_KEY, movie: ns.MOVIE_URL, tv: ns.TV_URL }];
  }
  return [{ name: "NextStream Primary" }, { name: "NextStream Backup" }];
}

function fillStreamTemplate(tpl, params) {
  return String(tpl || "")
    .replace(/\{id\}/g, encodeURIComponent(params.id))
    .replace(/\{type\}/g, encodeURIComponent(params.type))
    .replace(/\{season\}/g, encodeURIComponent(params.season))
    .replace(/\{episode\}/g, encodeURIComponent(params.episode))
    .replace(/\{apikey\}/gi, encodeURIComponent(params.apiKey || ""));
}

function detectStreamMode(url) {
  if (!url) return "pending";
  const clean = url.split("?")[0].toLowerCase();
  return /\.(mp4|webm|ogg|m3u8)$/.test(clean) ? "video" : "iframe";
}

async function resolveNextStream({ id, type, season, episode, serverIndex }) {
  const servers = getNextStreamServers();
  const server = servers[serverIndex] || servers[0] || {};
  const ns = CONFIG.NEXTSTREAM || {};
  const apiBase = server.apiBase || ns.API_BASE;
  const apiKey = server.apiKey || ns.API_KEY;

  if (typeof ns.resolve === "function") {
    const custom = await ns.resolve({ id, type, season, episode, serverIndex, server });
    if (custom && custom.url) {
      return {
        url: custom.url,
        mode: custom.mode || detectStreamMode(custom.url),
        subtitles: custom.subtitles || []
      };
    }
  }

  if (apiBase) {
    const path = type === "tv" ? `/tv/${id}/${season}/${episode}` : `/movie/${id}`;
    const res = await fetch(apiBase.replace(/\/$/, "") + path, {
      headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : {}
    });
    if (!res.ok) throw new Error("NextStream " + res.status);
    const data = await res.json();
    const url = data.streamUrl || data.url || data.embedUrl || data.src || "";
    return {
      url,
      mode: detectStreamMode(url),
      subtitles: Array.isArray(data.subtitles) ? data.subtitles : []
    };
  }

  const tpl = type === "tv" ? (server.tv || ns.TV_URL) : (server.movie || ns.MOVIE_URL);
  if (tpl) {
    const url = fillStreamTemplate(tpl, { id, type, season, episode, apiKey });
    return { url, mode: detectStreamMode(url), subtitles: [] };
  }

  return { url: "", mode: "pending", subtitles: [] };
}

function formatClock(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(r).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

function renderPlayerUI() {
  const host = $("#playerContent");
  const servers = getNextStreamServers();
  const stream = playerState.stream || { url: "", mode: "pending", subtitles: [] };
  const isSeries = playerState.type === "tv";
  const subTitle = isSeries
    ? `TV Series · S${playerState.season} E${playerState.episode}${playerState.episodeName ? ` — ${playerState.episodeName}` : ""}`
    : `Movie${playerState.year ? ` · ${playerState.year}` : ""}`;

  const serverPills = servers
    .map(
      (srv, idx) =>
        `<button type="button" class="player-server-pill ${idx === playerState.serverIndex ? "is-active" : ""}" data-player-server="${idx}">${esc(srv.name || `Server ${idx + 1}`)}</button>`
    )
    .join("");

  const backdropImg = playerState.backdrop
    ? `<img class="player-backdrop" src="${IMG}w1280${playerState.backdrop}" alt="">`
    : "";

  let stageMedia = "";
  let stageClass = "";
  if (stream.mode === "iframe") {
    stageClass = "has-iframe";
    stageMedia = `<iframe class="player-iframe" src="${esc(stream.url)}" title="${esc(playerState.title)}" referrerpolicy="origin" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  } else if (stream.mode === "video") {
    stageClass = "has-video";
    const tracks = (stream.subtitles || [])
      .map(
        (t, idx) =>
          `<track kind="subtitles" label="${esc(t.label || `Sub ${idx + 1}`)}" srclang="${esc(t.lang || "en")}" src="${esc(t.src)}" ${idx === 0 && playerState.ccEnabled ? "default" : ""}>`
      )
      .join("");
    const corsAttr = stream.subtitles?.length ? ' crossorigin="anonymous"' : "";
    stageMedia = `
      <video id="playerVideo" class="player-video" src="${esc(stream.url)}"${corsAttr} playsinline autoplay>${tracks}</video>
      <div class="player-subtitles" id="playerSubtitles" aria-live="polite" hidden></div>`;
  } else {
    const activeServerName = servers[playerState.serverIndex]?.name || "NextStream";
    stageMedia = `
      ${backdropImg}
      <div class="player-center">
        <span class="player-status-badge"><span class="player-status-dot"></span>${esc(activeServerName)} · Source Pending</span>
        <button type="button" class="player-big-play" id="playerCenterPlay" aria-label="${playerState.isPlaying ? "Pause" : "Play"}">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            ${playerState.isPlaying ? '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>' : '<path d="M8 5v14l11-7z"/>'}
          </svg>
        </button>
        <h3>${esc(playerState.title)}</h3>
        <p>NextStream API &amp; stream source will be connected here later in <code>js/config.js</code>.</p>
        <div class="player-center-actions">
          <button type="button" class="btn-ghost" data-player-trailer>Watch Trailer Instead</button>
        </div>
      </div>`;
  }

  const controlsHtml =
    stream.mode === "iframe"
      ? ""
      : `
        <div class="player-controls" id="playerControls">
          <div class="player-seek-row">
            <input type="range" id="playerSeek" class="player-range" min="0" max="100" value="0" aria-label="Seek timeline" style="--pct:0%">
          </div>
          <div class="player-ctrl-row">
            <div class="player-ctrl-left">
              <button type="button" class="ctrl-btn" id="ctrlPlay" aria-label="Play or pause">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  ${playerState.isPlaying ? '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>' : '<path d="M8 5v14l11-7z"/>'}
                </svg>
              </button>
              <button type="button" class="ctrl-btn" id="ctrlBack10" aria-label="Rewind 10 seconds">-10s</button>
              <button type="button" class="ctrl-btn" id="ctrlFwd10" aria-label="Forward 10 seconds">+10s</button>
              <div class="player-vol-wrap">
                <button type="button" class="ctrl-btn" id="ctrlMute" aria-label="Mute or unmute">
                  ${playerState.isMuted || playerState.volume === 0 ? "Muted" : "Vol"}
                </button>
                <input type="range" id="playerVol" class="player-range player-vol" min="0" max="1" step="0.05" value="${playerState.isMuted ? 0 : playerState.volume}" aria-label="Volume" style="--pct:${(playerState.isMuted ? 0 : playerState.volume) * 100}%">
              </div>
              <span class="player-time" id="playerTime">00:00 / --:--</span>
            </div>
            <div class="player-ctrl-right">
              <button type="button" class="ctrl-btn player-speed-btn" id="ctrlSpeed" aria-label="Playback speed">${playerState.speed}x</button>
              <button type="button" class="ctrl-btn ${playerState.ccEnabled ? "is-active" : ""}" id="ctrlCC" aria-label="Subtitles">CC</button>
              <button type="button" class="ctrl-btn ${playerState.theater ? "is-active" : ""}" id="ctrlTheater" aria-label="Theater mode">Wide</button>
              <button type="button" class="ctrl-btn" id="ctrlFs" aria-label="Fullscreen">Full</button>
            </div>
          </div>
        </div>`;

  const episodesHtml = isSeries && playerState.seasons.length
    ? `
      <section class="player-episodes" aria-label="Episodes">
        <div class="player-ep-head">
          <h3>Seasons &amp; Episodes</h3>
          <div class="season-pills">
            ${playerState.seasons
              .map(
                (s) =>
                  `<button type="button" class="season-pill ${s.season_number === playerState.season ? "is-active" : ""}" data-player-season="${s.season_number}">Season ${s.season_number}</button>`
              )
              .join("")}
          </div>
        </div>
        <div class="ep-grid">
          ${playerState.episodes.length
            ? playerState.episodes
                .map((ep) => {
                  const thumb = ep.still_path
                    ? `<img loading="lazy" decoding="async" src="${IMG}w300${ep.still_path}" alt="${esc(ep.name || `Episode ${ep.episode_number}`)}">`
                    : playerState.backdrop
                      ? `<img loading="lazy" decoding="async" src="${IMG}w300${playerState.backdrop}" alt="">`
                      : "";
                  const playing = ep.episode_number === playerState.episode;
                  return `
                    <button type="button" class="ep-card ${playing ? "is-playing" : ""}" data-player-episode="${ep.episode_number}">
                      <div class="ep-thumb">
                        ${thumb}
                        <span class="ep-num">E${ep.episode_number}</span>
                      </div>
                      <span class="ep-title">${esc(ep.name || `Episode ${ep.episode_number}`)}</span>
                      <span class="ep-meta">${ep.runtime ? `${ep.runtime} min` : ep.air_date || "Episode"}</span>
                    </button>`;
                })
                .join("")
            : `<p class="note">Loading episodes…</p>`}
        </div>
      </section>`
    : "";

  const shell = $("#playerModal .player-shell");
  if (shell) shell.classList.toggle("is-theater", playerState.theater);

  host.innerHTML = `
    <div class="player-topbar">
      <div class="player-title-group">
        <button type="button" class="player-back" data-player-close>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
          Back
        </button>
        <div class="player-heading">
          <h2>${esc(playerState.title || "Loading…")}</h2>
          <p class="player-sub">${esc(subTitle)}</p>
        </div>
      </div>
      <div class="player-top-actions">
        ${serverPills}
        <button type="button" class="player-server-pill" data-player-trailer>Watch Trailer</button>
        <button type="button" class="player-server-pill" data-player-close aria-label="Close player">&times;</button>
      </div>
    </div>
    <div class="player-stage ${stageClass}" id="playerStage">
      ${stageMedia}
      ${controlsHtml}
    </div>
    ${episodesHtml}
  `;

  wirePlayerControls();
}

function wirePlayerControls() {
  const video = $("#playerVideo");
  const seek = $("#playerSeek");
  const vol = $("#playerVol");
  const timeEl = $("#playerTime");
  const playBtn = $("#ctrlPlay");
  const centerPlay = $("#playerCenterPlay");

  const updatePlayIcons = (playing) => {
    playerState.isPlaying = playing;
    const icon = playing ? '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>' : '<path d="M8 5v14l11-7z"/>';
    if (playBtn) playBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icon}</svg>`;
    if (centerPlay) centerPlay.innerHTML = `<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icon}</svg>`;
  };

  const togglePlay = () => {
    if (video) {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    } else {
      updatePlayIcons(!playerState.isPlaying);
    }
  };

  if (playBtn) playBtn.addEventListener("click", togglePlay);
  if (centerPlay) centerPlay.addEventListener("click", togglePlay);

  $("#ctrlBack10")?.addEventListener("click", () => {
    if (video) video.currentTime = Math.max(0, video.currentTime - 10);
  });
  $("#ctrlFwd10")?.addEventListener("click", () => {
    if (video) video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
  });

  $("#ctrlMute")?.addEventListener("click", () => {
    playerState.isMuted = !playerState.isMuted;
    if (video) video.muted = playerState.isMuted;
    $("#ctrlMute").textContent = playerState.isMuted || playerState.volume === 0 ? "Muted" : "Vol";
    if (vol) {
      const displayVol = playerState.isMuted ? 0 : playerState.volume;
      vol.value = String(displayVol);
      vol.style.setProperty("--pct", `${displayVol * 100}%`);
    }
  });

  vol?.addEventListener("input", (e) => {
    const val = Number(e.target.value);
    playerState.volume = val;
    playerState.isMuted = val === 0;
    if (video) {
      video.volume = val;
      video.muted = val === 0;
    }
    vol.style.setProperty("--pct", `${val * 100}%`);
    const muteBtn = $("#ctrlMute");
    if (muteBtn) muteBtn.textContent = playerState.isMuted ? "Muted" : "Vol";
  });

  $("#ctrlSpeed")?.addEventListener("click", () => {
    const speeds = [0.75, 1, 1.25, 1.5, 2];
    const next = speeds[(speeds.indexOf(playerState.speed) + 1) % speeds.length];
    playerState.speed = next;
    if (video) video.playbackRate = next;
    $("#ctrlSpeed").textContent = `${next}x`;
  });

  const renderSubtitles = () => {
    const box = $("#playerSubtitles");
    if (!box || !video) return;
    if (!playerState.ccEnabled) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    const activeLines = [];
    for (const track of video.textTracks || []) {
      if (track.mode === "disabled") continue;
      for (const cue of track.activeCues || []) {
        if (cue.text) activeLines.push(...String(cue.text).split(/\r?\n/));
      }
    }
    if (!activeLines.length) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    box.hidden = false;
    box.innerHTML = activeLines.map((line) => `<span class="player-subtitle-line">${esc(line)}</span>`).join("");
  };

  const syncTextTracks = () => {
    if (!video || !video.textTracks) return;
    for (const track of video.textTracks) {
      track.mode = playerState.ccEnabled ? "hidden" : "disabled";
    }
    renderSubtitles();
  };

  $("#ctrlCC")?.addEventListener("click", () => {
    playerState.ccEnabled = !playerState.ccEnabled;
    $("#ctrlCC").classList.toggle("is-active", playerState.ccEnabled);
    syncTextTracks();
  });

  $("#ctrlTheater")?.addEventListener("click", () => {
    playerState.theater = !playerState.theater;
    $("#ctrlTheater").classList.toggle("is-active", playerState.theater);
    $("#playerModal .player-shell")?.classList.toggle("is-theater", playerState.theater);
  });

  $("#ctrlFs")?.addEventListener("click", () => {
    const stage = $("#playerStage");
    if (!stage) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else stage.requestFullscreen?.().catch(() => {});
  });

  if (video) {
    video.volume = playerState.volume;
    video.muted = playerState.isMuted;
    video.playbackRate = playerState.speed;

    for (const track of video.textTracks || []) {
      track.addEventListener("cuechange", renderSubtitles);
    }
    video.textTracks?.addEventListener?.("addtrack", (ev) => {
      if (!ev.track) return;
      ev.track.mode = playerState.ccEnabled ? "hidden" : "disabled";
      ev.track.addEventListener("cuechange", renderSubtitles);
    });
    syncTextTracks();

    video.addEventListener("play", () => updatePlayIcons(true));
    video.addEventListener("pause", () => updatePlayIcons(false));
    video.addEventListener("timeupdate", () => {
      if (!video.duration || !seek) return;
      const pct = (video.currentTime / video.duration) * 100;
      seek.value = String(pct);
      seek.style.setProperty("--pct", `${pct}%`);
      if (timeEl) timeEl.textContent = `${formatClock(video.currentTime)} / ${formatClock(video.duration)}`;
    });

    seek?.addEventListener("input", (e) => {
      const pct = Number(e.target.value);
      seek.style.setProperty("--pct", `${pct}%`);
      if (video.duration) video.currentTime = (pct / 100) * video.duration;
    });
  } else if (seek) {
    seek.addEventListener("input", (e) => {
      seek.style.setProperty("--pct", `${Number(e.target.value)}%`);
    });
  }
}

async function loadPlayerSeason(seasonNum) {
  const seq = ++playerState.seq;
  playerState.season = seasonNum;
  playerState.episode = 1;
  playerState.episodeName = "";
  playerState.episodes = [];
  renderPlayerUI();
  try {
    const data = await tmdb(`/tv/${playerState.id}/season/${seasonNum}`);
    if (seq !== playerState.seq) return;
    playerState.episodes = data.episodes || [];
    const firstEp = playerState.episodes[0];
    if (firstEp) {
      playerState.episode = firstEp.episode_number;
      playerState.episodeName = firstEp.name || "";
    }
    await refreshPlayerStream();
  } catch {
    if (seq !== playerState.seq) return;
    playerState.episodes = [];
    renderPlayerUI();
  }
}

async function refreshPlayerStream() {
  const seq = ++playerState.seq;
  try {
    const stream = await resolveNextStream({
      id: playerState.id,
      type: playerState.type,
      season: playerState.season,
      episode: playerState.episode,
      serverIndex: playerState.serverIndex
    });
    if (seq !== playerState.seq) return;
    playerState.stream = stream;
    playerState.isPlaying = stream.mode !== "pending";
    renderPlayerUI();
  } catch {
    if (seq !== playerState.seq) return;
    playerState.stream = { url: "", mode: "pending", subtitles: [] };
    playerState.isPlaying = false;
    renderPlayerUI();
  }
}

async function openPlayer(id, type = "movie", options = {}) {
  closeModal(true);
  const modal = $("#playerModal");
  modal.classList.remove("is-closing");
  modal.hidden = false;
  syncBodyLock();

  const seq = ++playerState.seq;
  playerState.id = id;
  playerState.type = type;
  playerState.title = "Loading…";
  playerState.year = "";
  playerState.backdrop = "";
  playerState.season = options.season || 1;
  playerState.episode = options.episode || 1;
  playerState.episodeName = "";
  playerState.serverIndex = 0;
  playerState.seasons = [];
  playerState.episodes = [];
  playerState.stream = null;
  playerState.isPlaying = false;

  $("#playerContent").innerHTML = `<div class="loader">Opening player…</div>`;

  try {
    const d = await tmdb(`/${type}/${id}`, {
      append_to_response: "videos",
      include_video_language: "en,ml,hi,ta,null"
    });
    if (seq !== playerState.seq) return;

    const vids = (d.videos?.results || []).filter((v) => v.site === "YouTube");
    const trailer = vids.find((v) => v.type === "Trailer") || vids.find((v) => v.type === "Teaser") || vids[0];

    playerState.title = d.title || d.name || "Untitled";
    playerState.year = (d.release_date || d.first_air_date || "").slice(0, 4);
    playerState.backdrop = d.backdrop_path || "";
    playerState.trailerKey = trailer?.key || "";

    if (type === "tv") {
      const seasons = (d.seasons || []).filter((s) => s.season_number > 0);
      playerState.seasons = seasons.length ? seasons : d.seasons || [];
      if (playerState.seasons.length && !playerState.seasons.some((s) => s.season_number === playerState.season)) {
        playerState.season = playerState.seasons[0].season_number;
      }
      const seasonData = await tmdb(`/tv/${id}/season/${playerState.season}`).catch(() => ({ episodes: [] }));
      if (seq !== playerState.seq) return;
      playerState.episodes = seasonData.episodes || [];
      const activeEp = playerState.episodes.find((e) => e.episode_number === playerState.episode) || playerState.episodes[0];
      if (activeEp) {
        playerState.episode = activeEp.episode_number;
        playerState.episodeName = activeEp.name || "";
      }
    }

    const stream = await resolveNextStream({
      id,
      type,
      season: playerState.season,
      episode: playerState.episode,
      serverIndex: playerState.serverIndex
    });
    if (seq !== playerState.seq) return;
    playerState.stream = stream;
    playerState.isPlaying = stream.mode !== "pending";
    renderPlayerUI();
  } catch {
    if (seq !== playerState.seq) return;
    $("#playerContent").innerHTML = `
      <div class="player-topbar">
        <button type="button" class="player-back" data-player-close>Back</button>
      </div>
      <div class="loader">Couldn’t load player details. Close and try again.</div>`;
  }
}

function closePlayer(immediate = false) {
  const modal = $("#playerModal");
  if (modal.hidden) return;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  const video = $("#playerVideo");
  if (video) video.pause();
  playerState.seq++;

  if (immediate || reducedMotion()) {
    modal.hidden = true;
    modal.classList.remove("is-closing");
    $("#playerContent").innerHTML = "";
    syncBodyLock();
    return;
  }

  modal.classList.add("is-closing");
  setTimeout(() => {
    modal.hidden = true;
    modal.classList.remove("is-closing");
    $("#playerContent").innerHTML = "";
    syncBodyLock();
  }, 190);
}

/* Top-Right Tabs + Spring Indicator */
function moveTabIndicator(tabBtn, immediate = false) {
  const indicator = $("#tabIndicator");
  if (!tabBtn || !indicator) return;
  if (immediate) indicator.style.transition = "none";
  indicator.style.width = `${tabBtn.offsetWidth}px`;
  indicator.style.transform = `translateX(${tabBtn.offsetLeft}px)`;
  if (immediate) {
    void indicator.offsetWidth;
    indicator.style.transition = "";
  }
}

function setActiveTab(nextTab) {
  if (state.tab === nextTab) return;
  state.tab = nextTab;
  $$(".tab", $("#navTabs")).forEach((btn) => {
    const active = btn.dataset.tab === nextTab;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
    if (active) moveTabIndicator(btn);
  });

  if (state.query) {
    search(state.query);
  } else {
    window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
    loadCatalog();
  }
}

/* Top-Right Language Dropdown */
function toggleLangMenu(forceOpen) {
  const trigger = $("#langTrigger");
  const menu = $("#langMenu");
  const open = typeof forceOpen === "boolean" ? forceOpen : menu.hidden;

  trigger.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) {
    menu.hidden = false;
    menu.classList.remove("is-open");
    void menu.offsetWidth;
    menu.classList.add("is-open");
  } else {
    menu.hidden = true;
    menu.classList.remove("is-open");
  }
}

function setLanguage(langCode) {
  if (!LANGUAGES[langCode]) return;
  const changed = state.lang !== langCode;
  state.lang = langCode;
  $("#langLabel").textContent = LANGUAGES[langCode].label;

  $$(".lang-option", $("#langMenu")).forEach((opt) => {
    const selected = opt.dataset.lang === langCode;
    opt.classList.toggle("is-selected", selected);
    opt.setAttribute("aria-selected", selected ? "true" : "false");
  });

  toggleLangMenu(false);
  if (!changed) return;

  if (state.query) {
    search(state.query);
  } else {
    loadCatalog();
  }
}

/* Events & Initialization */
function bindEvents() {
  let timer;
  const navbar = $("#navbar");
  let isScrolled = false;

  window.addEventListener("scroll", () => {
    const nextScrolled = window.scrollY > 18;
    if (nextScrolled !== isScrolled) {
      isScrolled = nextScrolled;
      navbar.classList.toggle("scrolled", isScrolled);
    }
  }, { passive: true });

  window.addEventListener("resize", () => {
    const activeTab = $(".tab.is-active", $("#navTabs"));
    moveTabIndicator(activeTab, true);
    $$(".scroller", $("#rows")).forEach(updateRowArrows);
  });

  $("#navTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab");
    if (btn) setActiveTab(btn.dataset.tab);
  });

  $("#langTrigger").addEventListener("click", (e) => {
    e.stopPropagation();
    toggleLangMenu();
  });

  $("#langMenu").addEventListener("click", (e) => {
    const opt = e.target.closest(".lang-option");
    if (opt) setLanguage(opt.dataset.lang);
  });

  $("#langDropdown").addEventListener("keydown", (e) => {
    const menu = $("#langMenu");
    const options = $$(".lang-option", menu);
    if (e.key === "Escape") {
      toggleLangMenu(false);
      $("#langTrigger").focus();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (menu.hidden) toggleLangMenu(true);
      const currentIdx = options.indexOf(document.activeElement);
      const fallbackIdx = options.findIndex((o) => o.classList.contains("is-selected"));
      const base = currentIdx >= 0 ? currentIdx : Math.max(0, fallbackIdx);
      const next = (base + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
      options[next].focus();
    } else if (e.key === "Enter" && document.activeElement?.classList.contains("lang-option")) {
      e.preventDefault();
      setLanguage(document.activeElement.dataset.lang);
      $("#langTrigger").focus();
    }
  });

  $("#logoLink").addEventListener("click", (e) => {
    e.preventDefault();
    clearTimeout(timer);
    $("#q").value = "";
    if (state.query) search("");
    if (state.tab !== "home") {
      setActiveTab("home");
    } else {
      window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#langDropdown")) toggleLangMenu(false);

    const heroDot = e.target.closest("[data-hero-index]");
    if (heroDot) {
      renderHeroSlide(Number(heroDot.dataset.heroIndex));
      startHeroAutoplay();
      return;
    }

    const heroStep = e.target.closest("[data-hero-step]");
    if (heroStep) {
      renderHeroSlide(state.heroIndex + Number(heroStep.dataset.heroStep));
      startHeroAutoplay();
      return;
    }

    const rowScrollBtn = e.target.closest("[data-row-scroll]");
    if (rowScrollBtn) {
      const scroller = rowScrollBtn.closest(".row-track")?.querySelector(".scroller");
      if (scroller) {
        const dir = Number(rowScrollBtn.dataset.rowScroll);
        scroller.scrollBy({
          left: dir * Math.max(300, scroller.clientWidth * 0.78),
          behavior: reducedMotion() ? "auto" : "smooth"
        });
      }
      return;
    }

    const genreChip = e.target.closest("[data-scroll-to]");
    if (genreChip) {
      $$(".genre-chip", $("#genreBar")).forEach((c) => c.classList.toggle("is-active", c === genreChip));
      const target = document.getElementById(genreChip.dataset.scrollTo);
      if (target) target.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
      return;
    }

    const actionEl = e.target.closest("[data-action]");
    if (actionEl) {
      const id = actionEl.dataset.id;
      const type = actionEl.dataset.type || "movie";
      if (actionEl.dataset.action === "watch") {
        openPlayer(id, type);
      } else if (actionEl.dataset.action === "trailer") {
        openModal(id, type, { autoplayTrailer: true });
      }
      return;
    }

    const modalTrailerBtn = e.target.closest("[data-modal-trailer]");
    if (modalTrailerBtn) {
      const key = modalTrailerBtn.dataset.modalTrailer;
      if (key) {
        const box = $("#modalMediaBox");
        if (box) {
          box.innerHTML = `<iframe id="modalTrailerFrame" src="https://www.youtube-nocookie.com/embed/${esc(key)}?autoplay=1&rel=0" title="Trailer" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
        }
        $("#modal").scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
      } else {
        modalTrailerBtn.textContent = "No Trailer Available";
        modalTrailerBtn.disabled = true;
      }
      return;
    }

    if (e.target.closest("[data-player-close]") || e.target === $("#playerModal")) {
      closePlayer();
      return;
    }

    if (e.target.closest("[data-player-trailer]")) {
      const { id, type } = playerState;
      closePlayer(true);
      if (id) openModal(id, type, { autoplayTrailer: true });
      return;
    }

    const srvBtn = e.target.closest("[data-player-server]");
    if (srvBtn) {
      playerState.serverIndex = Number(srvBtn.dataset.playerServer);
      refreshPlayerStream();
      return;
    }

    const seasonBtn = e.target.closest("[data-player-season]");
    if (seasonBtn) {
      loadPlayerSeason(Number(seasonBtn.dataset.playerSeason));
      return;
    }

    const epBtn = e.target.closest("[data-player-episode]");
    if (epBtn) {
      const epNum = Number(epBtn.dataset.playerEpisode);
      playerState.episode = epNum;
      const found = playerState.episodes.find((ep) => ep.episode_number === epNum);
      playerState.episodeName = found?.name || "";
      refreshPlayerStream();
      return;
    }

    const cardEl = e.target.closest("[data-id]");
    if (cardEl) {
      openModal(cardEl.dataset.id, cardEl.dataset.type || "movie");
      return;
    }

    if (e.target === $("#modal") || e.target.closest(".close")) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!$("#playerModal").hidden) closePlayer();
      else if (!$("#modal").hidden) closeModal();
      else toggleLangMenu(false);
    } else if ((e.key === "Enter" || e.key === " ") && e.target.classList?.contains("card")) {
      e.preventDefault();
      openModal(e.target.dataset.id, e.target.dataset.type || "movie");
    } else if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) {
      e.preventDefault();
      $("#q").focus();
    }
  });

  $("#hero").addEventListener("mouseenter", stopHeroAutoplay);
  $("#hero").addEventListener("mouseleave", startHeroAutoplay);

  $("#q").addEventListener("input", (e) => {
    const val = e.target.value;
    $("#searchForm").classList.toggle("has-value", Boolean(val.trim()));
    $("#clearSearch").hidden = !val;
    clearTimeout(timer);
    timer = setTimeout(() => search(val.trim()), 340);
  });

  $("#searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    clearTimeout(timer);
    search($("#q").value.trim());
  });

  const resetSearch = () => {
    clearTimeout(timer);
    $("#q").value = "";
    search("");
    $("#q").focus();
  };

  $("#clearSearch").addEventListener("click", resetSearch);
  $("#backBrowse").addEventListener("click", () => {
    clearTimeout(timer);
    $("#q").value = "";
    search("");
  });
}

function init() {
  bindEvents();
  const navTabs = $("#navTabs");
  const syncTabPill = () => moveTabIndicator($(".tab.is-active", navTabs), true);
  requestAnimationFrame(syncTabPill);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncTabPill);
  }
  if (typeof ResizeObserver !== "undefined" && navTabs) {
    new ResizeObserver(syncTabPill).observe(navTabs);
  }
  loadCatalog();
}

init();
