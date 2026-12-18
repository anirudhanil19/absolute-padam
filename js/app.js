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

function syncBrowseUrl() {
  const url = new URL(window.location.href);
  if (state.tab !== "home") url.searchParams.set("tab", state.tab);
  else url.searchParams.delete("tab");
  if (state.lang !== "all") url.searchParams.set("lang", state.lang);
  else url.searchParams.delete("lang");
  if (state.query) url.searchParams.set("q", state.query);
  else url.searchParams.delete("q");
  if (state.tab !== "categories") url.searchParams.delete("route");
  history.replaceState(null, "", url.toString());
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
const card = (item, options = {}) =>
  buildCard(item, {
    ...options,
    showTypeBadge: state.tab === "home" && !options.hideTypeBadge
  });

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
      item._logoPath = pickBestLogo(data.logos, item, state.lang);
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
  const typeLabel = m._type === "tv" ? "TV Series" : m._type === "anime" ? "Anime" : "Movie";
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
      <img src="${esc(getImgSrc(m.backdrop_path, "w1280"))}" alt="" loading="eager" fetchpriority="high" decoding="async">
    </div>
    <div class="hero-txt">
      ${titleMarkup}
      <div class="hero-badges">
        <span class="hero-pill accent">Trending #${safeIdx + 1}</span>
        <span class="hero-meta-line">${metaText}</span>
      </div>
      <div class="hero-actions">
        <a class="btn" href="${esc(getWatchUrl(m.id, m._type))}" data-action="watch" data-id="${m.id}" data-type="${m._type}" data-title="${esc(m._title)}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
          Watch Now
        </a>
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

function discoverRouteUrl(route) {
  return `./?tab=categories&route=${encodeURIComponent(route)}`;
}

function buildDiscoveryPosterCard({ href, title, sub, logoPath, simpleIcon, hydrateType, hydrateId, shortLogo, accent, gradient, categoryIcon, brand }) {
  const localLogoAsset = String(logoPath || "").startsWith("assets/") || String(logoPath || "").startsWith("/assets/");
  const transparentBrand = brand === "dc" || brand === "jurassic";
  const initialSrc = logoPath
    ? (localLogoAsset ? (String(logoPath).startsWith("/") ? logoPath : `/${logoPath}`) : getImgSrc(logoPath, "w300"))
    : simpleIcon
    ? `https://cdn.simpleicons.org/${encodeURIComponent(simpleIcon)}/ffffff`
    : "";
  const fallbackSrc = simpleIcon
    ? `https://cdn.simpleicons.org/${encodeURIComponent(simpleIcon)}/${encodeURIComponent(String(accent || "ffffff").replace(/^#/, ""))}`
    : "";

  const logoHtml = categoryIcon
    ? `<div class="disc-poster-logo is-icon">${categoryIcon}</div>`
    : `<div class="disc-poster-logo" data-logo-brand="${esc(brand || "generic")}" style="--card-accent:${esc(accent || "#e50914")}">
        <img loading="lazy" ${initialSrc ? `src="${esc(initialSrc)}"` : "hidden"} alt="" data-logo-img ${localLogoAsset ? "data-brand-logo" : ""} ${fallbackSrc ? `data-fallback="${esc(fallbackSrc)}"` : ""} onerror="if(this.dataset.fallback&amp;&amp;this.dataset.fallbackTried!==&#39;1&#39;){this.dataset.fallbackTried=&#39;1&#39;;this.src=this.dataset.fallback}else{this.hidden=true;this.nextElementSibling.hidden=false}">
        <span class="disc-poster-wordmark" ${initialSrc ? "hidden" : ""}>${esc(shortLogo || title)}</span>
      </div>`;

  return `
    <a class="card disc-poster-card${transparentBrand ? " is-transparent-brand" : ""}" href="${esc(href)}" style="--card-accent:${esc(accent || "#e50914")}" ${hydrateType && hydrateId ? `data-hydrate-type="${esc(hydrateType)}" data-hydrate-id="${esc(hydrateId)}"` : ""} aria-label="${esc(title)}">
      <div class="card-frame">
        <div class="card-media">
          <div class="card-poster" style="background:${gradient || "linear-gradient(160deg, #171720 0%, #09090d 100%)"}">
            ${logoHtml}
            <div class="card-overlay">
              <span class="card-action primary">Explore</span>
            </div>
          </div>
        </div>
      </div>
      <span class="t">${esc(title)}</span>
      ${sub ? `<span class="sub">${esc(sub)}</span>` : ""}
    </a>`;
}

function renderScrollerRow(id, title, viewAllHref, viewAllLabel, cardsHtml, titleHref = "") {
  return `
    <section class="row" id="${esc(id)}" aria-label="${esc(title)}">
      <div class="row-head">
        <h2 class="row-title">
          <span class="row-bar" aria-hidden="true"></span>
          ${titleHref ? `<a class="row-title-link" href="${esc(titleHref)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>` : `<span>${esc(title)}</span>`}
        </h2>
        ${viewAllHref ? `<a class="pill-btn" href="${esc(viewAllHref)}">${esc(viewAllLabel || "View All")}</a>` : ""}
      </div>
      <div class="row-track">
        <button type="button" class="row-arrow prev is-disabled" data-row-scroll="-1" aria-label="Scroll left">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <div class="scroller">
          ${cardsHtml}
        </div>
        <button type="button" class="row-arrow next" data-row-scroll="1" aria-label="Scroll right">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>
    </section>`;
}

const PLATFORM_SIMPLE_ICONS = {
  netflix: "netflix",
  "prime-video": "primevideo",
  "disney-plus": "disneyplus",
  "apple-tv": "appletv",
  "hbo-max": "hbo",
  "paramount-plus": "paramountplus",
  hulu: "hulu"
};

const CATEGORY_ICONS = {
  animation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.91 5.81a2 2 0 0 1-1.28 1.28L3 12l5.81 1.91a2 2 0 0 1 1.28 1.28L12 21l1.91-5.81a2 2 0 0 1 1.28-1.28L21 12l-5.81-1.91a2 2 0 0 1-1.28-1.28L12 3Z"/></svg>',
  documentaries: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/></svg>',
  genres: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  international: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/></svg>',
  classics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  upcoming: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>'
};

async function hydrateDiscoveryLogos(container = $("#rows")) {
  if (!container) return;

  // 1. Hydrate TMDB watch provider logos for Streaming Platforms
  const providerEls = $$('[data-hydrate-type="provider"]', container);
  if (providerEls.length) {
    Promise.all([
      tmdb("/watch/providers/movie", { watch_region: "IN" }).catch(() => ({ results: [] })),
      tmdb("/watch/providers/movie", { watch_region: "US" }).catch(() => ({ results: [] }))
    ]).then(([inRes, usRes]) => {
      const map = new Map();
      for (const p of [...(inRes.results || []), ...(usRes.results || [])]) {
        if (p.provider_id && p.logo_path && !map.has(String(p.provider_id))) {
          map.set(String(p.provider_id), p.logo_path);
        }
      }
      providerEls.forEach((el) => {
        const lp = map.get(el.dataset.hydrateId);
        if (!lp) return;
        const img = el.querySelector("[data-logo-img]");
        const wm = el.querySelector(".disc-poster-wordmark");
        if (img) {
          img.src = getImgSrc(lp, "w300");
          img.hidden = false;
          img.style.display = "";
          if (wm) wm.hidden = true;
        }
      });
    });
  }

  // 2. Hydrate TMDB company & franchise logos for Universes & Studios
  const companyEls = $$('[data-hydrate-type="company"], [data-hydrate-type="movie-logo"]', container);
  await Promise.allSettled(
    companyEls.map(async (el) => {
      const type = el.dataset.hydrateType;
      const id = el.dataset.hydrateId;
      let logoPath = "";
      if (type === "company") {
        const c = await tmdb(`/company/${id}`).catch(() => null);
        logoPath = c?.logo_path || "";
      } else if (type === "movie-logo") {
        const imgs = await tmdb(`/movie/${id}/images`).catch(() => null);
        logoPath = pickBestLogo(imgs?.logos, { original_language: "en" }, "en") || "";
      }
      if (!logoPath) return;
      const img = el.querySelector("[data-logo-img]");
      const wm = el.querySelector(".disc-poster-wordmark");
      if (img) {
        img.src = getImgSrc(logoPath, "w300");
        img.hidden = false;
        img.style.display = "";
        img.classList.add("is-tmdb-logo");
        img.dataset.fallbackTried = "";
        if (wm) wm.hidden = true;
      }
    })
  );
}

function buildCategoriesSection() {
  const data = window.APDiscoverData;
  if (!data) return "";
  const platforms = data.PLATFORMS || [];
  const universes = data.UNIVERSES || [];
  const studios = data.STUDIOS || [];
  const moreCats = (data.MAIN_CATEGORIES || []).filter(
    (c) => c.slug !== "platforms" && c.slug !== "universes"
  );

  const platformCards = platforms.map((p) => buildDiscoveryPosterCard({
    href: discoverRouteUrl(`/platforms/${p.slug}`),
    title: p.name,
    sub: `${p.region} Catalog`,
    logoPath: p.logoPath,
    simpleIcon: PLATFORM_SIMPLE_ICONS[p.slug] || "",
    hydrateType: "provider",
    hydrateId: String(p.providerId),
    shortLogo: p.shortLogo || p.name,
    accent: p.accent,
    gradient: p.gradient,
    brand: p.slug
  })).join("");

  const universeCards = universes.map((u) => buildDiscoveryPosterCard({
    href: discoverRouteUrl(`/universes/${u.slug}`),
    title: u.name,
    sub: u.hasTimeline ? "Franchise · Timeline" : "Franchise",
    logoPath: u.logoUrl,
    hydrateType: u.logoUrl ? "" : u.companyId ? "company" : u.logoMovieId ? "movie-logo" : "",
    hydrateId: String(u.companyId || u.logoMovieId || ""),
    shortLogo: u.shortLogo || u.name,
    accent: u.accent,
    gradient: u.slug === "dc" || u.slug === "jurassic" ? "transparent" : u.gradient,
    brand: u.slug
  })).join("");

  const studioCards = studios.map((s) => buildDiscoveryPosterCard({
    href: discoverRouteUrl(`/studios/${s.slug}`),
    title: s.name,
    sub: "Animation Studio",
    hydrateType: "company",
    hydrateId: String(s.companyId),
    shortLogo: s.shortLogo || s.name,
    accent: s.accent,
    gradient: s.gradient,
    brand: s.slug
  })).join("");

  const categoryCards = moreCats.map((c) => buildDiscoveryPosterCard({
    href: discoverRouteUrl(c.route),
    title: c.title,
    sub: "Category",
    categoryIcon: CATEGORY_ICONS[c.slug] || "",
    accent: c.accent,
    gradient: c.gradient
  })).join("");

  const sportsPhotos = [
    "photo-1508098682722-e99c43a406b2",
    "photo-1519861531473-9200262188bf",
    "photo-1461896836934-ffe607ba8211",
    "photo-1517649763962-0c623066013b",
    "photo-1504450758481-7338eba7524a",
    "photo-1531415074968-036ba1b8a7a6"
  ];
  const sportsCard = (source, index) => `
    <a class="card sports-stream-card" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(source.name)} in a new tab">
      <div class="card-frame"><div class="card-media"><div class="card-poster" style="--sports-photo:url('https://images.unsplash.com/${sportsPhotos[(index * 5 + 2) % sportsPhotos.length]}?auto=format&fit=crop&w=600&q=82');background-image:linear-gradient(180deg,rgba(4,8,14,.04) 10%,rgba(4,8,14,.86) 100%),var(--sports-photo);background-size:cover;background-position:center">
        <span class="sports-stream-shade" aria-hidden="true"></span>
        <span class="sports-stream-mark" aria-hidden="true">${esc(source.name.slice(0, 1).toUpperCase())}</span>
        <span class="card-overlay"><span class="card-action primary">Open source <span aria-hidden="true">↗</span></span></span>
      </div></div></div>
      <span class="t">${esc(source.name)}</span><span class="sub">Sports stream</span>
    </a>`;
  const sportsSources = data.SPORTS_STREAMS || [];
  const sportsCards = [
    ...sportsSources.slice(0, 10).map(sportsCard),
    `<a class="card sports-stream-card sports-stream-all" href="${esc(discoverRouteUrl("/sports-streams"))}" data-discover-link="/sports-streams" aria-label="Show all sports streams">
      <div class="card-frame"><div class="card-media"><div class="card-poster"><span class="sports-stream-all-icon" aria-hidden="true">+</span><span class="card-overlay"><span class="card-action primary">See all sources</span></span></div></div></div>
      <span class="t">Show All</span><span class="sub">${sportsSources.length} sources</span>
    </a>`
  ].join("");

  return [
    renderScrollerRow("home-platforms", "Streaming Platforms", discoverRouteUrl("/platforms"), "View All", platformCards),
    renderScrollerRow("home-universes", "Cinematic Universes", discoverRouteUrl("/universes"), "View All", universeCards),
    renderScrollerRow("home-studios", "Animation Studios", discoverRouteUrl("/animation"), "Animation Hub", studioCards),
    renderScrollerRow("home-sports-streams", "Sports Streams", "", "", sportsCards, "https://fmhy.net/video#live-sports"),
    renderScrollerRow("home-categories", "All Categories", discoverRouteUrl("/categories"), "Category Hub", categoryCards)
  ].join("");
}

function buildCollectionsSection() {
  const featured = [
    { slug: "mind-bending", title: "Mind-Bending Movies", desc: "Fractured realities, dream architectures, and puzzles that reward a second watch.", accent: "#818cf8", grad: "linear-gradient(135deg, #09152b 0%, #1e1b4b 55%, #06070d 100%)" },
    { slug: "rainy-night-cinema", title: "Rainy Night Cinema", desc: "Moody, atmospheric neo-noirs and slow-burn mysteries made for late-night rain.", accent: "#38bdf8", grad: "linear-gradient(135deg, #0b192c 0%, #102a43 55%, #07090e 100%)" },
    { slug: "survival-stories", title: "Survival Stories", desc: "Against impossible odds in frozen peaks, open oceans, and hostile frontiers.", accent: "#2dd4bf", grad: "linear-gradient(135deg, #0c1f24 0%, #163b42 55%, #070a0b 100%)" },
    { slug: "hidden-gems", title: "Hidden Gems", desc: "Overlooked standouts and word-of-mouth favorites worth seeking out.", accent: "#10b981", grad: "linear-gradient(135deg, #0f241f 0%, #193d34 55%, #070b0a 100%)" }
  ];
  return `
    <section class="home-discover-section" id="home-collections" aria-label="Curated Collections">
      <div class="row-head">
        <div>
          <h2 class="row-title">
            <span class="row-bar" aria-hidden="true"></span>
            <span>Curated Collections</span>
          </h2>
          <p class="home-discover-sub">Editorially grouped by mood, storytelling craft, and late-night discovery.</p>
        </div>
        <a class="pill-btn" href="${esc(discoverRouteUrl("/collections"))}">All 24 Collections</a>
      </div>
      <div class="disc-collections-editorial">
        ${featured.map((c) => `
          <a class="disc-editorial-card" href="${esc(discoverRouteUrl(`/collections/${c.slug}`))}" style="--card-accent:${esc(c.accent)}; --card-grad:${c.grad}">
            <span class="disc-hub-kicker">Curated Collection</span>
            <h3>${esc(c.title)}</h3>
            <p>${esc(c.desc)}</p>
          </a>`).join("")}
      </div>
    </section>`;
}

function buildTimelinesSection() {
  const timelines = [
    { slug: "marvel", name: "Marvel Cinematic Universe", desc: "Phases 1 to 5 in release order and chronological story order.", accent: "#e50914" },
    { slug: "x-men", name: "X-Men Universe", desc: "Original Fox trilogy, Days of Future Past split, Wolverine, and Deadpool.", accent: "#f59e0b" },
    { slug: "star-wars", name: "Star Wars Saga", desc: "From The Phantom Menace to The Rise of Skywalker and The Mandalorian.", accent: "#eab308" },
    { slug: "dc", name: "DC Universe", desc: "DCEU chronology and standalone Elseworlds chapters.", accent: "#38bdf8" }
  ];
  return `
    <section class="home-discover-section" id="home-timelines" aria-label="Cinematic Timelines">
      <div class="row-head">
        <div>
          <h2 class="row-title">
            <span class="row-bar" aria-hidden="true"></span>
            <span>Cinematic Timelines</span>
          </h2>
          <p class="home-discover-sub">Follow interconnected universes in release order or chronological story order.</p>
        </div>
        <a class="pill-btn" href="${esc(discoverRouteUrl("/timelines"))}">All Timelines</a>
      </div>
      <div class="disc-hub-grid">
        ${timelines.map((t) => `
          <a class="disc-hub-card" href="${esc(discoverRouteUrl(`/timelines/${t.slug}`))}" style="--card-accent:${esc(t.accent)}">
            <span class="disc-hub-kicker">Interactive Timeline</span>
            <h3>${esc(t.name)}</h3>
            <p>${esc(t.desc)}</p>
          </a>`).join("")}
      </div>
    </section>`;
}

function buildPeopleSectionShell() {
  const people = window.APDiscoverData?.FEATURED_PEOPLE || [];
  if (!people.length) return "";
  return `
    <section class="home-discover-section" id="home-people" aria-label="People">
      <div class="row-head">
        <div>
          <h2 class="row-title">
            <span class="row-bar" aria-hidden="true"></span>
            <span>People</span>
          </h2>
          <p class="home-discover-sub">Explore directors, actors, and writers behind iconic cinema.</p>
        </div>
        <a class="pill-btn" href="${esc(discoverRouteUrl("/people"))}">Explore People</a>
      </div>
      <div class="people-grid" id="homePeopleGrid">
        ${people.slice(0, 8).map((p) => `
          <a class="person-card" href="${esc(discoverRouteUrl(`/people/${p.slug}`))}" data-person-id="${p.id}">
            <div class="person-photo"><span class="person-initial">${esc(p.name[0])}</span></div>
            <strong class="person-name">${esc(p.name)}</strong>
            <span class="person-role">${esc(p.role)}</span>
          </a>`).join("")}
      </div>
    </section>`;
}

async function hydrateHomePeoplePortraits() {
  const grid = $("#homePeopleGrid");
  if (!grid) return;
  const cards = $$("[data-person-id]", grid);
  await Promise.allSettled(
    cards.map(async (el) => {
      const id = el.dataset.personId;
      const p = await tmdb(`/person/${id}`).catch(() => null);
      if (p?.profile_path) {
        const box = el.querySelector(".person-photo");
        if (box) {
          box.innerHTML = `<img loading="lazy" src="${esc(getImgSrc(p.profile_path, "w342"))}" alt="${esc(p.name)}">`;
        }
      }
    })
  );
}

function renderRows(renderedRows) {
  const langTag = state.lang === "all" ? "" : LANGUAGES[state.lang].label;
  const tabTag = state.tab === "movies" ? "Movies" : state.tab === "tv" ? "TV Series" : "";
  const badgeText = [langTag, tabTag].filter(Boolean).join(" · ");

  if (!renderedRows.length) {
    $("#rows").innerHTML = `<p class="msg">No titles matched this combination yet. Try switching language or category.</p>`;
    return;
  }

  const renderRowHtml = (row) => `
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
      </section>`;

  $("#rows").innerHTML = renderedRows
    .map((row) => renderRowHtml(row))
    .join("");

  setupRowScrollers($("#rows"));
  observeRowsForGenreBar();
}

let continueLoadSeq = 0;
let continueHiddenByUser = false;

function continueCardMarkup(item) {
  const mediaType = item.media_type === "tv" ? "tv" : "movie";
  const currentTime = Math.max(0, Number(item.current_time_seconds) || 0);
  const duration = Math.max(0, Number(item.duration_seconds) || 0);
  if (!duration || !currentTime) return "";
  const percent = Math.min(100, Math.max(0, (currentTime / duration) * 100));
  const episodeLabel = mediaType === "tv"
    ? `S${item.season_number} E${item.episode_number}${item.episode_title ? ` · ${esc(item.episode_title)}` : ""}`
    : "Movie";
  const poster = item.poster_path
    ? `<img loading="lazy" decoding="async" src="${esc(getImgSrc(item.poster_path, "w342"))}" alt="">`
    : "";
  const href = getWatchUrl(item.media_id, mediaType, {
    season: item.season_number,
    episode: item.episode_number,
    player: String(item.player_name || "").toLowerCase().includes("nex") ? "nexplay" : "cinelite",
    resumeSeconds: currentTime
  });
  const title = String(item.title || "Untitled");

  return `
    <a class="continue-card" href="${esc(href)}" aria-label="Resume ${esc(title)}${mediaType === "tv" ? `, ${episodeLabel}` : ""} at ${esc(formatClock(currentTime))}">
      <div class="continue-poster">
        ${poster}
        <span class="continue-progress-track" role="progressbar" aria-label="Playback progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(percent)}"><span class="continue-progress-value" style="width:${percent}%"></span></span>
      </div>
      <span class="continue-card-copy">
        <strong class="continue-card-title">${esc(title)}</strong>
        <span class="continue-card-episode">${episodeLabel}</span>
        <span class="continue-card-time">${esc(formatClock(currentTime))} of ${esc(formatClock(duration))}</span>
      </span>
    </a>`;
}

function updateContinueControls() {
  const track = $("#continueTrack");
  const controls = $("#continueControls");
  if (!track || !controls) return;
  const hasOverflow = track.scrollWidth > track.clientWidth + 8;
  controls.hidden = !hasOverflow;
  const left = controls.querySelector('[data-continue-scroll="-1"]');
  const right = controls.querySelector('[data-continue-scroll="1"]');
  if (left) left.disabled = track.scrollLeft <= 4;
  if (right) right.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
}

async function loadContinueWatching() {
  const section = $("#continueWatching");
  const status = $("#continueStatus");
  const track = $("#continueTrack");
  if (!section || !status || !track) return;

  const isHome = state.tab === "home" && !state.query;
  if (!isHome || continueHiddenByUser) {
    section.hidden = true;
    return;
  }
  section.hidden = true;

  const seq = ++continueLoadSeq;
  const user = window.APAuth?.getCurrentUser?.();
  if (!user) {
    track.innerHTML = "";
    status.textContent = "";
    updateContinueControls();
    return;
  }

  status.textContent = "Loading your playback progress…";
  try {
    const records = await window.APAuth.getPlaybackProgress();
    if (seq !== continueLoadSeq || !section.isConnected || continueHiddenByUser || state.tab !== "home" || state.query) return;
    const unfinished = getUnfinishedProgress(records);
    const cards = unfinished.map(continueCardMarkup).join("");
    track.innerHTML = cards;
    section.hidden = !cards;
    status.textContent = cards ? "Pick up where you left off." : "";
    track.scrollLeft = 0;
    updateContinueControls();
  } catch {
    if (seq !== continueLoadSeq) return;
    track.innerHTML = "";
    section.hidden = true;
    status.textContent = "";
    updateContinueControls();
  }
}

function bindContinueWatching() {
  const track = $("#continueTrack");
  const main = $("#mainContent");
  if (!track || !main) return;
  $("#hideContinueWatching")?.addEventListener("click", () => {
    continueHiddenByUser = true;
    $("#continueWatching").hidden = true;
  });
  track.addEventListener("scroll", updateContinueControls, { passive: true });
  main.addEventListener("click", (event) => {
    const button = event.target.closest("[data-continue-scroll]");
    if (!button) return;
    const direction = Number(button.dataset.continueScroll) || 1;
    track.scrollBy({
      left: direction * Math.max(track.clientWidth * 0.82, 220),
      behavior: reducedMotion() ? "auto" : "smooth"
    });
  });
  window.addEventListener("resize", updateContinueControls, { passive: true });
  window.addEventListener("ap-playback-progress-updated", loadContinueWatching);
  document.addEventListener("ap-auth-change", loadContinueWatching);
  if (typeof BroadcastChannel === "function") {
    const channel = new BroadcastChannel("ap-playback-progress");
    channel.addEventListener("message", (event) => {
      if (event.data?.type === "updated") loadContinueWatching();
    });
  }
  bindProfileContinueWatching();
}

let profileContinueLoaded = false;
let profileContinueLoading = false;
let profileContinueDirty = true;

function getUnfinishedProgress(records) {
  return (Array.isArray(records) ? records : [])
    .filter((record) => !record.completion_status && Number(record.duration_seconds) > 0 && Number(record.current_time_seconds) > 0)
    .sort((a, b) => new Date(b.last_watched_at || b.updated_at || 0) - new Date(a.last_watched_at || a.updated_at || 0));
}

function profileContinueMarkup(item) {
  const mediaType = item.media_type === "tv" ? "tv" : "movie";
  const currentTime = Math.max(0, Number(item.current_time_seconds) || 0);
  const duration = Math.max(0, Number(item.duration_seconds) || 0);
  const percent = duration ? Math.min(100, Math.max(0, currentTime / duration * 100)) : 0;
  const href = getWatchUrl(item.media_id, mediaType, {
    season: item.season_number,
    episode: item.episode_number,
    player: String(item.player_name || "").toLowerCase().includes("nex") ? "nexplay" : "cinelite",
    resumeSeconds: currentTime
  });
  const subtitle = mediaType === "tv"
    ? `S${item.season_number} E${item.episode_number}${item.episode_title ? ` · ${item.episode_title}` : ""}`
    : `${formatClock(currentTime)} watched`;
  const poster = item.poster_path
    ? `<img loading="lazy" src="${esc(getImgSrc(item.poster_path, "w185"))}" alt="">`
    : `<span aria-hidden="true">▶</span>`;
  return `<a class="profile-continue-item" href="${esc(href)}">
    <span class="profile-continue-poster">${poster}<span style="width:${percent}%"></span></span>
    <span class="profile-continue-copy"><strong>${esc(item.title || "Untitled")}</strong><small>${esc(subtitle)}</small></span>
  </a>`;
}

async function refreshProfileContinueWatching() {
  const list = $("#profileContinueList");
  if (!list || profileContinueLoading || !window.APAuth?.getCurrentUser?.()) return;
  profileContinueLoading = true;
  try {
    const records = await window.APAuth.getPlaybackProgress();
    const latest = getUnfinishedProgress(records).slice(0, 3);
    list.innerHTML = latest.length
      ? latest.map(profileContinueMarkup).join("")
      : `<p class="profile-continue-empty">No unfinished titles yet.</p>`;
    profileContinueLoaded = true;
    profileContinueDirty = false;
  } catch {
    list.innerHTML = `<p class="profile-continue-empty">Playback history is unavailable.</p>`;
  } finally {
    profileContinueLoading = false;
  }
}

function setProfileContinueOpen(open) {
  const wrap = $(".nav-profile-menu-wrap");
  const pill = $("#navProfilePill");
  const popover = $("#profileContinuePopover");
  if (!wrap || !pill || !popover) return;
  popover.hidden = !open;
  pill.setAttribute("aria-expanded", String(open));
  if (open && (!profileContinueLoaded || profileContinueDirty)) refreshProfileContinueWatching();
}

function bindProfileContinueWatching() {
  const host = $("#navAccountHost");
  if (!host || host.dataset.continueBound) return;
  host.dataset.continueBound = "true";
  host.addEventListener("pointerover", (event) => {
    const wrap = event.target.closest(".nav-profile-menu-wrap");
    if (!wrap || (event.relatedTarget && wrap.contains(event.relatedTarget))) return;
    setProfileContinueOpen(true);
  });
  host.addEventListener("pointerout", (event) => {
    const wrap = event.target.closest(".nav-profile-menu-wrap");
    if (!wrap || (event.relatedTarget && wrap.contains(event.relatedTarget))) return;
    setProfileContinueOpen(false);
  });
  host.addEventListener("focusin", (event) => {
    if (event.target.closest(".nav-profile-menu-wrap")) setProfileContinueOpen(true);
  });
  host.addEventListener("focusout", (event) => {
    const wrap = event.target.closest(".nav-profile-menu-wrap");
    if (wrap && (!event.relatedTarget || !wrap.contains(event.relatedTarget))) setProfileContinueOpen(false);
  });
  window.addEventListener("ap-playback-progress-updated", () => {
    profileContinueDirty = true;
    if (!$("#profileContinuePopover")?.hidden) refreshProfileContinueWatching();
  });
  document.addEventListener("ap-auth-change", () => {
    profileContinueLoaded = false;
    profileContinueDirty = true;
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

  if (state.tab === "categories") {
    $("#browseView").hidden = true;
    $("#discoverRoot").hidden = false;
    state.heroSlides = [];
    state.catalogKey = targetKey;
    $("#hero").hidden = true;
    $("#genreBar").hidden = true;
    $("#rows").hidden = true;
    $("#results").hidden = true;
    window.APDiscover?.renderRoute();
    return;
  }

  if (KEY.startsWith("PASTE")) {
    $("#hero").hidden = true;
    $("#genreBar").hidden = true;
    $("#rows").innerHTML = `<p class="msg">Add your TMDB key in <code>js/config.js</code> to load movies and TV series.</p>`;
    return;
  }

  renderSkeletons();

  try {
    let allRows = [];
    let heroCandidates = [];

    if (state.tab === "anime" && window.APAnime) {
      const ani = await window.APAnime.fetchAnimeCatalog();
      if (seq !== state.loadSeq) return;
      allRows = [
        { id: "trending", title: "Trending Anime", items: ani.trending || [] },
        { id: "airing", title: "Airing Now", items: ani.airing || [] },
        { id: "coming-soon", title: "Upcoming Anime", items: ani.upcoming || [] },
        { id: "top10-anime", title: "Top 10 Anime", items: ani.top10 || [], ranked: true },
        { id: "popular", title: "All-Time Popular", items: ani.popular || [] },
        { id: "action", title: "Action & Adventure", items: ani.action || [] },
        { id: "fantasy", title: "Fantasy", items: ani.fantasy || [] },
        { id: "scifi", title: "Sci-Fi", items: ani.scifi || [] },
        { id: "romance", title: "Romance", items: ani.romance || [] },
        { id: "thriller", title: "Thriller & Mystery", items: ani.thriller || [] }
      ].filter((r) => r.items.length > 0);
      heroCandidates = [...(ani.trending || []), ...(ani.popular || [])].filter((x) => x.backdrop_path);
    } else {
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

      allRows = [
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

      heroCandidates = [...trending, ...popular].filter((x) => x.backdrop_path);
    }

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
        if (state.heroSlides[0]._type !== "anime") {
          await hydrateHeroLogo(state.heroSlides[0]);
        }
        if (seq !== state.loadSeq || state.query) return;
        renderHeroSlide(0);
        startHeroAutoplay();
        Promise.allSettled(
          state.heroSlides.slice(1).filter((s) => s._type !== "anime").map((slide) => hydrateHeroLogo(slide))
        );
      } else {
        renderHeroSlide(0);
      }
    }
  } catch {
    if (seq !== state.loadSeq) return;
    state.catalogKey = "";
    $("#hero").hidden = true;
    $("#genreBar").hidden = true;
    $("#rows").innerHTML = `<p class="msg">Couldn’t load titles. Check your TMDB key in <code>js/config.js</code> and your connection.</p>`;
  }
}

function normalizeSearchStr(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const prev = new Array(n + 1);
  const curr = new Array(n + 1);
  for (let j = 0; j <= n; j += 1) prev[j] = j;
  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j += 1) prev[j] = curr[j];
  }
  return prev[n];
}

function bigramSimilarity(a, b) {
  if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
  const map = new Map();
  for (let i = 0; i < a.length - 1; i += 1) {
    const bg = a.slice(i, i + 2);
    map.set(bg, (map.get(bg) || 0) + 1);
  }
  let hits = 0;
  for (let i = 0; i < b.length - 1; i += 1) {
    const bg = b.slice(i, i + 2);
    const cnt = map.get(bg) || 0;
    if (cnt > 0) {
      map.set(bg, cnt - 1);
      hits += 1;
    }
  }
  return (2 * hits) / (a.length - 1 + (b.length - 1));
}

function fuzzyTitleScore(rawQuery, rawTitle) {
  const q = normalizeSearchStr(rawQuery);
  const t = normalizeSearchStr(rawTitle);
  if (!q || !t) return 0;
  if (t === q) return 1.25;
  if (t.startsWith(q)) return 1.12;
  if (t.includes(q)) return 1.02;

  const qWords = q.split(" ").filter(Boolean);
  const tWords = t.split(" ").filter(Boolean);
  let wordScoreSum = 0;

  for (const qw of qWords) {
    let best = 0;
    for (const tw of tWords) {
      if (tw === qw) {
        best = 1;
        break;
      }
      if (tw.startsWith(qw) && qw.length >= 3) {
        best = Math.max(best, 0.92);
        continue;
      }
      const maxLen = Math.max(qw.length, tw.length);
      const dist = levenshtein(qw, tw);
      const levSim = 1 - dist / maxLen;
      const biSim = bigramSimilarity(qw, tw);
      best = Math.max(best, Math.max(levSim, biSim * 0.95));
    }
    wordScoreSum += best;
  }

  const avgWord = wordScoreSum / qWords.length;
  const wholeLev = 1 - levenshtein(q, t) / Math.max(q.length, t.length);
  const wholeBi = bigramSimilarity(q, t);
  return Math.max(avgWord, wholeLev, wholeBi);
}

function buildSearchQueryVariants(rawQuery) {
  const q = normalizeSearchStr(rawQuery);
  if (!q) return [];
  const variants = new Set();
  const collapsed = q.replace(/(.)\1+/g, "$1");
  if (collapsed && collapsed !== q) variants.add(collapsed);

  const words = q.split(" ").filter((w) => w.length >= 3);
  if (words.length) {
    const longest = words.slice().sort((a, b) => b.length - a.length)[0];
    if (longest.length >= 5) {
      variants.add(longest.slice(0, longest.length - 1));
      variants.add(longest.slice(0, Math.max(4, Math.ceil(longest.length * 0.65))));
    } else if (longest.length >= 4) {
      variants.add(longest.slice(0, 3));
    }
    if (words.length > 1) {
      variants.add(longest);
    }
  }
  variants.delete(q);
  return Array.from(variants).slice(0, 4);
}

function collectKnownCatalogItems() {
  const seen = new Map();
  const add = (list) => {
    for (const it of list || []) {
      if (it && it.id && it.poster_path) {
        seen.set(`${it._type}:${it.id}`, it);
      }
    }
  };
  add(state.heroSlides);
  document.querySelectorAll("#rows .card[data-id]").forEach((el) => {
    const id = el.dataset.id;
    const type = el.dataset.type || "movie";
    const title = el.dataset.title || el.querySelector(".t")?.textContent?.trim() || "";
    const imgSrc = el.querySelector(".card-poster img")?.getAttribute("src") || "";
    const posterPath = imgSrc.includes(IMG + "w342") ? imgSrc.slice((IMG + "w342").length) : "";
    if (id && title && posterPath && !seen.has(`${type}:${id}`)) {
      seen.set(`${type}:${id}`, {
        id: Number(id) || id,
        _type: type,
        _title: title,
        poster_path: posterPath,
        _year: "",
        vote_average: 0,
        popularity: 1
      });
    }
  });
  return Array.from(seen.values());
}

function isDoomsdayQuery(q) {
  return /doom/i.test(String(q || ""));
}

function buildDoomPromoCard() {
  return `
    <a class="card has-release-date is-doom-card" href="road-to-doomsday.html" aria-label="Road to Doomsday">
      <div class="card-frame">
        <div class="card-media">
          <div class="card-poster">
            <img loading="lazy" decoding="async" src="assets/dr-doom-poster.jpg" alt="Road to Doomsday">
            <img class="doom-hover-glitch is-a" src="assets/dr-doom-poster.jpg" alt="" aria-hidden="true">
            <img class="doom-hover-glitch is-b" src="assets/dr-doom-poster.jpg" alt="" aria-hidden="true">
            <div class="poster-date"><span class="poster-date-pill"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="3"></rect><path d="M16 2v4M8 2v4M3 10h18"></path></svg><span>Dec 17, 2026</span></span></div>
            <div class="card-overlay">
              <span class="card-action primary">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
                Watch Now
              </span>
            </div>
          </div>
        </div>
      </div>
      <span class="t">Road to Doomsday</span>
      <span class="sub">Movie</span>
    </a>`;
}

/* Search */
async function search(q) {
  state.query = q;
  syncBrowseUrl();
  const searchWrap = $("#searchForm");
  searchWrap.classList.toggle("has-value", Boolean(q));
  $("#clearSearch").hidden = !q;

  const home = !q;
  $("#continueWatching").hidden = true;
  $("#hero").hidden = !home || !state.heroSlides.length;
  $("#genreBar").hidden = !home || !$("#genreBar").children.length;
  $("#rows").hidden = !home;
  $("#results").hidden = home;

  if (home) {
    loadContinueWatching();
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
    if (state.tab === "anime" && window.APAnime) {
      const aniItems = await window.APAnime.searchAnime(q);
      if (seq !== state.searchSeq) return;
      const doomPromo = isDoomsdayQuery(q) ? buildDoomPromoCard() : "";
      const regularCards = aniItems.map((item) => card(item)).join("");
      const hasAny = Boolean(doomPromo || aniItems.length);
      $("#resultsTitle").textContent = `Results for “${q}” (Anime)`;
      $("#grid").innerHTML = hasAny
        ? `${doomPromo}${regularCards}`
        : `<p class="msg" style="padding:36px 0;grid-column:1/-1">No matching anime found.</p>`;
      if (!hasAny) showGlitchToast();
      return;
    }

    const endpoint = state.tab === "movies" ? "/search/movie" : state.tab === "tv" ? "/search/tv" : "/search/multi";
    const fallbackType = state.tab === "tv" ? "tv" : "movie";

    const fetchQueryPage = async (queryStr, page = 1) => {
      const d = await tmdb(endpoint, { query: queryStr, include_adult: false, page });
      return (d.results || [])
        .filter((x) => (endpoint === "/search/multi" ? x.media_type === "movie" || x.media_type === "tv" : true))
        .map((x) => normalize(x, fallbackType))
        .filter((x) => x.poster_path);
    };

    let directItems = await fetchQueryPage(q, 1);
    if (state.lang !== "all") {
      directItems = directItems.filter((x) => x.original_language === state.lang);
      if (directItems.length < 8) {
        const page2 = (await fetchQueryPage(q, 2)).filter((x) => x.original_language === state.lang);
        directItems = interleave([directItems, page2], 24);
      }
    }

    const pool = new Map();
    for (const item of directItems) {
      pool.set(`${item._type}:${item.id}`, { item, direct: true });
    }

    if (directItems.length < 6) {
      const variants = buildSearchQueryVariants(q);
      const variantResponses = await Promise.allSettled(
        variants.map((vq) => fetchQueryPage(vq, 1))
      );
      for (const res of variantResponses) {
        if (res.status !== "fulfilled") continue;
        for (const item of res.value) {
          if (state.lang !== "all" && item.original_language !== state.lang) continue;
          const key = `${item._type}:${item.id}`;
          if (!pool.has(key)) pool.set(key, { item, direct: false });
        }
      }

      for (const item of collectKnownCatalogItems()) {
        if (state.tab === "movies" && item._type !== "movie") continue;
        if (state.tab === "tv" && item._type !== "tv") continue;
        if (state.lang !== "all" && item.original_language && item.original_language !== state.lang) continue;
        const key = `${item._type}:${item.id}`;
        if (!pool.has(key)) pool.set(key, { item, direct: false });
      }
    }

    if (seq !== state.searchSeq) return;

    const scored = Array.from(pool.values())
      .map(({ item, direct }) => {
        const sim = fuzzyTitleScore(q, item._title);
        const popBoost = Math.min(0.08, Math.log10((item.popularity || 1) + 1) * 0.02);
        return {
          item,
          direct,
          sim,
          rankScore: (direct ? 0.35 : 0) + sim + popBoost
        };
      })
      .filter((x) => x.direct || x.sim >= 0.45)
      .sort((a, b) => b.rankScore - a.rankScore)
      .slice(0, 28);

    const items = scored.map((x) => x.item);
    const usedFuzzyFallback = directItems.length === 0 && items.length > 0;

    const scopeParts = [
      state.tab === "movies" ? "Movies" : state.tab === "tv" ? "TV Series" : "",
      state.lang !== "all" ? LANGUAGES[state.lang].label : ""
    ].filter(Boolean);
    const scopeSuffix = scopeParts.length ? ` (${scopeParts.join(" · ")})` : "";
    const doomPromo = isDoomsdayQuery(q) ? buildDoomPromoCard() : "";
    const regularCards = items.map((item) => card(item)).join("");
    const hasAnyResults = Boolean(doomPromo || items.length);

    $("#resultsTitle").textContent = usedFuzzyFallback
      ? `Closest matches for “${q}”${scopeSuffix}`
      : `Results for “${q}”${scopeSuffix}`;
    $("#grid").innerHTML = hasAnyResults
      ? `${doomPromo}${regularCards}`
      : `<p class="msg" style="padding:36px 0;grid-column:1/-1">No matching titles found. Try another search or switch language to All Languages.</p>`;
    if (!hasAnyResults) showGlitchToast();
  } catch {
    if (seq !== state.searchSeq) return;
    $("#grid").innerHTML = `<p class="msg" style="padding:36px 0;grid-column:1/-1">Search failed. Check your connection and try again.</p>`;
  }
}

function syncBodyLock() {
  document.body.classList.toggle("lock", !$("#modal").hidden);
}

/* Preview / Trailer Modal */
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
    const trailer =
      vids.find((v) => v.iso_639_1 === "en" && v.type === "Trailer") ||
      vids.find((v) => v.iso_639_1 === "en" && v.type === "Teaser") ||
      vids.find((v) => v.type === "Trailer") ||
      vids.find((v) => v.type === "Teaser") ||
      vids[0];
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
      ? `<iframe id="modalTrailerFrame" src="https://www.youtube-nocookie.com/embed/${esc(trailer.key)}${autoParam}" title="Trailer" allow="autoplay *; fullscreen *; encrypted-media *; picture-in-picture *" allowfullscreen="true"></iframe>`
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
          <a class="btn" href="${esc(getWatchUrl(id, type))}" data-action="watch" data-id="${esc(id)}" data-type="${esc(type)}" data-title="${esc(title)}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
            Watch Now
          </a>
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
  } catch {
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

/* Top-Right Tabs & Language Filter */
function applyTabUi(nextTab, immediate = false) {
  state.tab = nextTab;
  const isAnime = nextTab === "anime";
  const continueSection = $("#continueWatching");
  if (continueSection) continueSection.hidden = true;
  document.documentElement.classList.toggle("is-anime-sakura", isAnime);
  document.body.classList.toggle("is-anime-sakura", isAnime);
  const langDropdown = $("#langDropdown");
  if (langDropdown) langDropdown.hidden = isAnime || nextTab === "categories";
  if (isAnime || nextTab === "categories") toggleLangMenu(false);
  $$(".tab", $("#navTabs")).forEach((btn) => {
    const active = btn.dataset.tab === nextTab;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
    if (active) moveTabIndicator(btn, immediate);
  });
}

function setActiveTab(nextTab) {
  if (state.tab === nextTab) return;
  applyTabUi(nextTab);
  if (nextTab === "categories") {
    window.APDiscover?.navigate("/categories");
    return;
  }
  $("#browseView").hidden = false;
  $("#discoverRoot").hidden = true;
  syncBrowseUrl();

  if (state.query) {
    search(state.query);
  } else {
    window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
    loadCatalog();
  }
}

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

function applyLangUi(langCode) {
  state.lang = langCode;
  $("#langLabel").textContent = LANGUAGES[langCode].label;
  $$(".lang-option", $("#langMenu")).forEach((opt) => {
    const selected = opt.dataset.lang === langCode;
    opt.classList.toggle("is-selected", selected);
    opt.setAttribute("aria-selected", selected ? "true" : "false");
  });
}

function setLanguage(langCode) {
  if (!LANGUAGES[langCode]) return;
  const changed = state.lang !== langCode;
  applyLangUi(langCode);
  toggleLangMenu(false);
  if (!changed) return;

  syncBrowseUrl();
  if (state.query) {
    search(state.query);
  } else {
    loadCatalog();
  }
}

/* Events & Initialization */
function bindEvents() {
  let timer;
  bindNavbarScroll();
  bindRowArrowClicks(document);

  window.addEventListener("resize", () => {
    const activeTab = $(".tab.is-active", $("#navTabs"));
    moveTabIndicator(activeTab, true);
    $$(".scroller", $("#rows")).forEach(updateRowArrows);
    $$(".scroller", $("#discoverRoot")).forEach(updateRowArrows);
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

    const genreChip = e.target.closest("[data-scroll-to]");
    if (genreChip) {
      $$(".genre-chip", $("#genreBar")).forEach((c) => c.classList.toggle("is-active", c === genreChip));
      const target = document.getElementById(genreChip.dataset.scrollTo);
      if (target) target.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
      return;
    }

    const actionEl = e.target.closest("[data-action]");
    if (actionEl) {
      if (actionEl.dataset.action === "watch") {
        // Let the <a href="watch.html?..."> navigate natively without opening preview modal.
        return;
      }
      if (actionEl.dataset.action === "trailer") {
        openModal(actionEl.dataset.id, actionEl.dataset.type || "movie", { autoplayTrailer: true });
      }
      return;
    }

    const modalTrailerBtn = e.target.closest("[data-modal-trailer]");
    if (modalTrailerBtn) {
      const key = modalTrailerBtn.dataset.modalTrailer;
      if (key) {
        const box = $("#modalMediaBox");
        if (box) {
          box.innerHTML = `<iframe id="modalTrailerFrame" src="https://www.youtube-nocookie.com/embed/${esc(key)}?autoplay=1&rel=0" title="Trailer" allow="autoplay *; fullscreen *; encrypted-media *; picture-in-picture *" allowfullscreen="true"></iframe>`;
        }
        $("#modal").scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
      } else {
        modalTrailerBtn.textContent = "No Trailer Available";
        modalTrailerBtn.disabled = true;
      }
      return;
    }

    const cardEl = e.target.closest("[data-id]");
    if (cardEl && !e.target.closest("a")) {
      const watchUrl = getWatchUrl(cardEl.dataset.id, cardEl.dataset.type || "movie");
      const cardTitle = cardEl.dataset.title || cardEl.querySelector(".t")?.textContent?.trim() || "";
      if ((cardEl.classList.contains("is-thanos-card") || cardEl.dataset.id === "299536") && typeof window.triggerThanosSnap === "function") {
        window.triggerThanosSnap(cardEl, () => { window.location.assign(watchUrl); });
      } else if (typeof window.closeWithClapperboard === "function") {
        window.closeWithClapperboard(() => { window.location.assign(watchUrl); }, cardTitle, "full");
      } else {
        window.location.assign(watchUrl);
      }
      return;
    }

    if (e.target === $("#modal") || e.target.closest(".close")) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!$("#modal").hidden) closeModal();
      else toggleLangMenu(false);
    } else if ((e.key === "Enter" || e.key === " ") && e.target.classList?.contains("card")) {
      e.preventDefault();
      const watchUrl = getWatchUrl(e.target.dataset.id, e.target.dataset.type || "movie");
      const cardTitle = e.target.dataset.title || e.target.querySelector(".t")?.textContent?.trim() || "";
      if ((e.target.classList.contains("is-thanos-card") || e.target.dataset.id === "299536") && typeof window.triggerThanosSnap === "function") {
        window.triggerThanosSnap(e.target, () => { window.location.assign(watchUrl); });
      } else if (typeof window.closeWithClapperboard === "function") {
        window.closeWithClapperboard(() => { window.location.assign(watchUrl); }, cardTitle, "full");
      } else {
        window.location.assign(watchUrl);
      }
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
  bindContinueWatching();

  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get("tab");
  const langParam = params.get("lang");
  const queryParam = (params.get("q") || "").trim();

  if (tabParam === "movies" || tabParam === "tv" || tabParam === "anime" || tabParam === "categories" || tabParam === "home") {
    applyTabUi(tabParam, true);
  }
  if (tabParam === "categories" || params.has("route")) {
    $("#browseView").hidden = true;
    $("#discoverRoot").hidden = false;
  }
  if (langParam && LANGUAGES[langParam]) {
    applyLangUi(langParam);
  }

  const navTabs = $("#navTabs");
  const syncTabPill = () => moveTabIndicator($(".tab.is-active", navTabs), true);
  requestAnimationFrame(syncTabPill);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncTabPill);
  }
  if (typeof ResizeObserver !== "undefined" && navTabs) {
    new ResizeObserver(syncTabPill).observe(navTabs);
  }

  if (queryParam) {
    $("#q").value = queryParam;
    search(queryParam);
  } else {
    loadContinueWatching();
    loadCatalog();
  }
}

init();
