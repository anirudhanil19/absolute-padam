/* Absolute Padam — Discovery Ecosystem Router & Views */
(() => {
  const DATA = window.APDiscoverData;
  const root = $("#discoverRoot");
  const card = (item, options = {}) => buildCard(item, { ...options, trailerAsLink: true });
  let routeSeq = 0;

  function getRoutePath() {
    const url = new URL(window.location.href);
    const qRoute = url.searchParams.get("route");
    if (qRoute) return qRoute.replace(/\/+$/, "") || "/categories";
    const p = url.pathname.replace(/\/+$/, "") || "/categories";
    return p;
  }

  function navigate(path) {
    const clean = path.startsWith("/") ? path : `/${path}`;
    const url = new URL(window.location.href);
    url.searchParams.set("tab", "categories");
    url.searchParams.set("route", clean);
    history.pushState({ path: clean }, "", url.toString());
    $("#browseView").hidden = true;
    root.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
    renderRoute();
  }

  function routeHref(path) {
    const clean = path.startsWith("/") ? path : `/${path}`;
    return `./?tab=categories&route=${encodeURIComponent(clean)}`;
  }

  function sbConfig() {
    const cfg = typeof CONFIG !== "undefined" ? CONFIG : window.CONFIG;
    return {
      url: String(cfg?.SUPABASE?.URL || "").replace(/\/+$/, ""),
      key: String(cfg?.SUPABASE?.KEY || "").trim()
    };
  }

  async function sbSelect(table, query) {
    const { url, key } = sbConfig();
    if (!url || !key) return [];
    const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
      headers: { apikey: key }
    });
    if (!res.ok) return [];
    return res.json();
  }

  async function fetchTitleDetails(id, type = "movie") {
    try {
      const d = await tmdb(`/${type}/${id}`);
      return normalize(d, type);
    } catch {
      return null;
    }
  }

  async function hydrateMediaList(entries) {
    const results = await Promise.all(
      entries.map(async (e) => {
        const item = await fetchTitleDetails(e.media_id || e.id, e.media_type || e.type || "movie");
        return item ? { ...item, _meta: e } : null;
      })
    );
    return results.filter((x) => x && x.poster_path);
  }

  function breadcrumbs(items) {
    return `
      <nav class="disc-breadcrumbs" aria-label="Breadcrumb">
        <a href="./">Home</a>
        ${items
          .map((it, idx) =>
            idx === items.length - 1 || !it.href
              ? `<span aria-hidden="true">/</span><span class="is-current">${esc(it.label)}</span>`
              : `<span aria-hidden="true">/</span><a href="${esc(routeHref(it.href))}" data-discover-link="${esc(it.href)}">${esc(it.label)}</a>`
          )
          .join("")}
      </nav>`;
  }

  function renderHero({ crumbs, title, subtitle, badge, gradient, backdrop, accent, actionsHtml = "" }) {
    const bgImg = backdrop
      ? `<img class="disc-hero-img" src="${esc(getImgSrc(backdrop, "w1280"))}" alt="" decoding="async" fetchpriority="high">`
      : "";
    return `
      <section class="disc-hero" style="--disc-accent:${esc(accent || "#e50914")}; --disc-grad:${gradient || "linear-gradient(135deg, #1a0b0e 0%, #09090d 100%)"}">
        <div class="disc-hero-bg">${bgImg}</div>
        <div class="disc-hero-inner">
          ${breadcrumbs(crumbs)}
          ${badge ? `<span class="disc-badge">${esc(badge)}</span>` : ""}
          <h1>${esc(title)}</h1>
          ${subtitle ? `<p class="disc-hero-sub">${esc(subtitle)}</p>` : ""}
          ${actionsHtml ? `<div class="disc-hero-actions">${actionsHtml}</div>` : ""}
        </div>
      </section>`;
  }

  function renderSkeletonView(title = "Loading...") {
    root.innerHTML = `
      <div class="disc-loading">
        <div class="skeleton-hero"></div>
        <div class="disc-container">
          <p class="note">${esc(title)}</p>
          <div class="disc-grid">${Array.from({ length: 10 }, () => `<div class="skeleton-card"></div>`).join("")}</div>
        </div>
      </div>`;
  }

  function renderMediaGrid(items, opts = {}) {
    if (!items.length) {
      return `<div class="disc-empty"><p>${esc(opts.emptyText || "No titles matched your current filters. Try adjusting year, rating, or media type.")}</p></div>`;
    }
    return `<div class="disc-grid">${items.map((it) => card(it, opts)).join("")}</div>`;
  }

  function renderRowSection(title, items, extraHtml = "") {
    if (!items.length && !extraHtml) return "";
    return `
      <section class="disc-section">
        <div class="disc-section-head">
          <h2>${esc(title)}</h2>
          ${extraHtml}
        </div>
        ${items.length ? `<div class="disc-grid">${items.map((it) => card(it)).join("")}</div>` : ""}
      </section>`;
  }

  function renderFilterBar({ showType = true, showYear = true, showRating = true, showSort = true, extra = "" } = {}) {
    const years = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2015, 2010, 2000, 1990, 1980];
    return `
      <div class="disc-filters" id="discFilters">
        ${showType ? `
          <select id="fType" aria-label="Media type">
            <option value="all">Movies &amp; TV</option>
            <option value="movie">Movies Only</option>
            <option value="tv">TV Series Only</option>
          </select>` : ""}
        ${showYear ? `
          <select id="fYear" aria-label="Release year">
            <option value="">All Years</option>
            ${years.map((y) => `<option value="${y}">${y}+</option>`).join("")}
          </select>` : ""}
        ${showRating ? `
          <select id="fRating" aria-label="Minimum rating">
            <option value="">Any Rating</option>
            <option value="8">8.0+ Rated</option>
            <option value="7">7.0+ Rated</option>
            <option value="6">6.0+ Rated</option>
          </select>` : ""}
        ${showSort ? `
          <select id="fSort" aria-label="Sort order">
            <option value="popularity.desc">Most Popular</option>
            <option value="vote_average.desc">Highest Rated</option>
            <option value="primary_release_date.desc">Newest First</option>
            <option value="title.asc">Alphabetical (A–Z)</option>
          </select>` : ""}
        ${extra}
      </div>`;
  }

  function applyClientFilters(items) {
    const type = $("#fType")?.value || "all";
    const minYear = Number($("#fYear")?.value || 0);
    const minRating = Number($("#fRating")?.value || 0);
    const sort = $("#fSort")?.value || "popularity.desc";
    const q = ($("#q")?.value || "").trim().toLowerCase();

    let out = items.filter((it) => {
      if (type !== "all" && it._type !== type) return false;
      if (minYear && Number(it._year || 0) < minYear) return false;
      if (minRating && Number(it.vote_average || 0) < minRating) return false;
      if (q && !String(it._title || "").toLowerCase().includes(q)) return false;
      return true;
    });

    if (sort === "vote_average.desc") {
      out = out.slice().sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    } else if (sort === "primary_release_date.desc") {
      out = out.slice().sort((a, b) => String(b._releaseDate || "").localeCompare(String(a._releaseDate || "")));
    } else if (sort === "title.asc") {
      out = out.slice().sort((a, b) => String(a._title || "").localeCompare(String(b._title || "")));
    }
    return out;
  }

  function bindClientFilterEvents(itemsProvider, targetSelector = "#discFilteredHost") {
    const update = () => {
      const host = $(targetSelector);
      if (!host) return;
      const filtered = applyClientFilters(itemsProvider());
      host.innerHTML = renderMediaGrid(filtered);
    };
    $("#discFilters")?.addEventListener("change", update);
    $("#q")?.addEventListener("input", update);
  }

  /* ── Route: /categories ───────────────────────────────────────────────── */
  async function viewCategories() {
    document.title = "Categories — Absolute Padam";
    root.classList.add("is-category-hub");
    root.innerHTML = typeof buildCategoriesSection === "function" ? buildCategoriesSection() : "";
    if (typeof setupRowScrollers === "function") setupRowScrollers(root);
    if (typeof hydrateDiscoveryLogos === "function") hydrateDiscoveryLogos(root);
  }

  function sportsStreamCard(source, index) {
    const photos = [
      "photo-1508098682722-e99c43a406b2", "photo-1519861531473-9200262188bf",
      "photo-1461896836934-ffe607ba8211", "photo-1517649763962-0c623066013b",
      "photo-1504450758481-7338eba7524a", "photo-1531415074968-036ba1b8a7a6"
    ];
    const photo = photos[(index * 5 + 2) % photos.length];
    return `<a class="sports-stream-card" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(source.name)} in a new tab">
      <span class="sports-stream-art" style="--sports-photo:url('https://images.unsplash.com/${photo}?auto=format&amp;fit=crop&amp;w=700&amp;q=82')">
        <span class="sports-stream-shade" aria-hidden="true"></span><span class="sports-stream-mark" aria-hidden="true">${esc(source.name.slice(0, 1).toUpperCase())}</span>
        <span class="sports-stream-open">Open source <span aria-hidden="true">↗</span></span>
      </span>
      <span class="sports-stream-card-name">${esc(source.name)}</span><span class="sports-stream-card-meta">Sports stream</span>
    </a>`;
  }

  function viewSportsStreams() {
    document.title = "Sports Streams — Absolute Padam";
    const sources = DATA.SPORTS_STREAMS || [];
    root.innerHTML = `
      ${renderHero({
        crumbs: [{ label: "Categories", href: "/categories" }, { label: "Sports Streams" }],
        badge: "Sports Streams",
        title: "Sports Streams",
        subtitle: "Browse the full directory of sports streaming sources.",
        gradient: "linear-gradient(135deg, #092019 0%, #07120e 55%, #07070a 100%)",
        accent: "#33c98b"
      })}
      <div class="disc-container sports-streams-page"><div class="sports-streams-grid">${sources.map(sportsStreamCard).join("")}</div></div>`;
  }

  /* ── Route: /platforms & /platforms/:slug ─────────────────────────────── */
  async function viewPlatforms(slug) {
    if (!slug) {
      document.title = "Streaming Platforms — Absolute Padam";
      root.innerHTML = `
        ${renderHero({
          crumbs: [{ label: "Categories", href: "/categories" }, { label: "Streaming Platforms" }],
          badge: "Category 01",
          title: "Streaming Platforms",
          subtitle: "Browse originals and streaming catalogs by platform. Regional availability varies by country."
        })}
        <div class="disc-container">
          <div class="disc-hub-grid">
            ${DATA.PLATFORMS.map((p) => `
              <a class="disc-hub-card" href="${esc(routeHref(`/platforms/${p.slug}`))}" data-discover-link="/platforms/${esc(p.slug)}" style="--card-accent:${esc(p.accent)}; --card-grad:${p.gradient}">
                <span class="disc-hub-kicker">${esc(p.region)} Catalog</span>
                <h3>${esc(p.name)}</h3>
                <p>${esc(p.tagline)}</p>
              </a>`).join("")}
          </div>
        </div>`;
      return;
    }

    const platform = DATA.PLATFORMS.find((p) => p.slug === slug);
    if (!platform) return viewNotFound();

    document.title = `${platform.name} — Streaming Platforms — Absolute Padam`;
    renderSkeletonView(`Loading ${platform.name} catalog...`);
    const seq = ++routeSeq;

    const [originalsData, popMoviesData, popTvData, recentData] = await Promise.all([
      tmdb("/discover/tv", { with_networks: platform.networkId, sort_by: "popularity.desc" }),
      tmdb("/discover/movie", { with_watch_providers: platform.providerId, watch_region: platform.region, sort_by: "popularity.desc" }),
      tmdb("/discover/tv", { with_watch_providers: platform.providerId, watch_region: platform.region, sort_by: "popularity.desc" }),
      tmdb("/discover/movie", { with_watch_providers: platform.providerId, watch_region: platform.region, sort_by: "primary_release_date.desc", "vote_count.gte": 10 })
    ]);
    if (seq !== routeSeq) return;

    const originals = (originalsData.results || []).map((x) => normalize(x, "tv")).filter((x) => x.poster_path);
    const movies = (popMoviesData.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    const tv = (popTvData.results || []).map((x) => normalize(x, "tv")).filter((x) => x.poster_path);
    const recent = (recentData.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    const allCombined = interleave([originals, movies, tv]);

    root.innerHTML = `
      ${renderHero({
        crumbs: [
          { label: "Categories", href: "/categories" },
          { label: "Streaming Platforms", href: "/platforms" },
          { label: platform.name }
        ],
        badge: `${platform.name} · Availability varies by region (${platform.region})`,
        title: platform.name,
        subtitle: platform.tagline,
        gradient: platform.gradient,
        accent: platform.accent,
        backdrop: allCombined[0]?.backdrop_path || ""
      })}
      <div class="disc-container">
        <p class="disc-disclaimer">Originals reflect titles produced for ${esc(platform.name)} networks. Licensed streaming availability reflects TMDB watch-provider data for region ${esc(platform.region)} and may differ in other countries.</p>
        ${renderRowSection(`${platform.name} Originals`, originals.slice(0, 12))}
        ${renderRowSection("Popular Movies on Platform", movies.slice(0, 12))}
        ${renderRowSection("Popular TV Series", tv.slice(0, 12))}
        ${renderRowSection("Recently Released", recent.slice(0, 12))}
        <section class="disc-section">
          <div class="disc-section-head"><h2>Filter Complete ${esc(platform.name)} Catalog</h2></div>
          ${renderFilterBar()}
          <div id="discFilteredHost">${renderMediaGrid(allCombined)}</div>
        </section>
      </div>`;

    bindClientFilterEvents(() => allCombined);
  }

  /* ── Route: /universes & /universes/:slug ─────────────────────────────── */
  async function viewUniverses(slug) {
    if (!slug) {
      document.title = "Cinematic Universes & Studios — Absolute Padam";
      root.innerHTML = `
        ${renderHero({
          crumbs: [{ label: "Categories", href: "/categories" }, { label: "Cinematic Universes & Studios" }],
          badge: "Category 02",
          title: "Cinematic Universes & Studios",
          subtitle: "Explore interconnected film franchises alongside the world's premier animation studios."
        })}
        <div class="disc-container">
          <section class="disc-section">
            <div class="disc-section-head"><h2>Cinematic Universes &amp; Franchises</h2></div>
            <div class="disc-hub-grid">
              ${DATA.UNIVERSES.map((u) => `
                <a class="disc-hub-card" href="${esc(routeHref(`/universes/${u.slug}`))}" data-discover-link="/universes/${esc(u.slug)}" style="--card-accent:${esc(u.accent)}; --card-grad:${u.gradient}">
                  <span class="disc-hub-kicker">${u.hasTimeline ? "Includes Timeline" : "Franchise"}</span>
                  <h3>${esc(u.name)}</h3>
                  <p>${esc(u.tagline)}</p>
                </a>`).join("")}
            </div>
          </section>
          <section class="disc-section">
            <div class="disc-section-head"><h2>Animation Studios</h2></div>
            <div class="disc-hub-grid">
              ${DATA.STUDIOS.map((s) => `
                <a class="disc-hub-card" href="${esc(routeHref(`/studios/${s.slug}`))}" data-discover-link="/studios/${esc(s.slug)}" style="--card-accent:${esc(s.accent)}; --card-grad:${s.gradient}">
                  <span class="disc-hub-kicker">Animation Studio</span>
                  <h3>${esc(s.name)}</h3>
                  <p>${esc(s.tagline)}</p>
                </a>`).join("")}
            </div>
          </section>
        </div>`;
      return;
    }

    const uni = DATA.UNIVERSES.find((u) => u.slug === slug);
    if (!uni) return viewNotFound();
    if (uni.slug === "marvel") return viewMarvelHub(uni);
    if (uni.slug === "dc") return viewDcHub(uni);

    document.title = `${uni.name} — Absolute Padam`;
    renderSkeletonView(`Loading ${uni.name}...`);
    const seq = ++routeSeq;

    const [movies, tv] = await Promise.all([
      hydrateMediaList((uni.movieIds || []).map((id) => ({ media_id: id, media_type: "movie" }))),
      hydrateMediaList((uni.tvIds || []).map((id) => ({ media_id: id, media_type: "tv" })))
    ]);
    if (seq !== routeSeq) return;

    const combined = [...movies, ...tv];
    const timelineBtn = uni.hasTimeline
      ? `<a class="btn" href="${esc(routeHref(`/timelines/${uni.timelineSlug}`))}" data-discover-link="/timelines/${esc(uni.timelineSlug)}">Open ${esc(uni.name)} Timeline</a>`
      : "";

    root.innerHTML = `
      ${renderHero({
        crumbs: [
          { label: "Categories", href: "/categories" },
          { label: "Cinematic Universes & Studios", href: "/universes" },
          { label: uni.name }
        ],
        badge: "Cinematic Universe",
        title: uni.name,
        subtitle: uni.tagline,
        gradient: uni.gradient,
        accent: uni.accent,
        backdrop: uni.backdrop || combined[0]?.backdrop_path || "",
        actionsHtml: timelineBtn
      })}
      <div class="disc-container">
        ${renderFilterBar()}
        <div id="discFilteredHost">${renderMediaGrid(combined)}</div>
      </div>`;

    bindClientFilterEvents(() => combined);
  }

  /* ── Special DC Discovery Hub ─────────────────────────────────────────── */
  const dcMediaCache = new Map();
  function parseDcEntry(value) {
    const [title, year, type, queryTitle] = String(value).split("|");
    return { title, queryTitle: queryTitle || title, year: Number(year) || 0, type: type === "tv" ? "tv" : "movie" };
  }

  async function findDcTitle(entry) {
    const searchTitle = entry.queryTitle || entry.title;
    const cacheKey = `${entry.type}:${searchTitle}:${entry.year}`;
    if (dcMediaCache.has(cacheKey)) return dcMediaCache.get(cacheKey);
    let item = null;
    try {
      const params = { query: searchTitle };
      if (entry.year) params[entry.type === "tv" ? "first_air_date_year" : "year"] = entry.year;
      const result = await tmdb(`/search/${entry.type}`, params);
      const candidates = (result.results || []).filter((candidate) => candidate.poster_path);
      const normalizeTitle = (candidate) => String(candidate.title || candidate.name || "").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
      const wanted = normalizeTitle({ title: searchTitle });
      const exactMatches = candidates.filter((candidate) => normalizeTitle(candidate) === wanted);
      const inYear = (candidate) => String(candidate.release_date || candidate.first_air_date || "").startsWith(String(entry.year));
      const hit = exactMatches.find(inYear) || candidates.find(inYear) || exactMatches[0] || candidates[0];
      if (hit) {
        let chosenHit = hit;
        if (wanted === "avengerssecretwars") {
          try {
            const imgs = await tmdb(`/${entry.type}/${hit.id}/images`, { include_image_language: "en,null" });
            const secondPoster = (imgs?.posters || []).filter((p) => p?.file_path)[1]?.file_path;
            if (secondPoster) chosenHit = { ...hit, poster_path: secondPoster };
          } catch {}
        }
        item = { ...normalize(chosenHit, entry.type), _title: entry.title, _year: entry.year ? String(entry.year) : normalize(chosenHit, entry.type)._year };
      }
    } catch {}
    dcMediaCache.set(cacheKey, item);
    return item;
  }

  async function hydrateDcGroup(group) {
    const entries = group.entries.map(parseDcEntry);
    const results = [];
    for (let offset = 0; offset < entries.length; offset += 6) {
      const batch = await Promise.all(entries.slice(offset, offset + 6).map(findDcTitle));
      results.push(...batch.filter(Boolean));
    }
    return results;
  }

  async function viewDcHub(uni) {
    document.title = "DC Universe Hub - Absolute Padam";
    renderSkeletonView("Loading DC Universe Hub...");
    const seq = ++routeSeq;
    const groups = uni.dcSubcategories || [];

    root.innerHTML = `
      <div class="dc-discovery-hub">
      ${renderHero({
        crumbs: [
          { label: "Categories", href: "/categories" },
          { label: "Cinematic Universes & Studios", href: "/universes" },
          { label: "DC Universe" }
        ],
        badge: "DC Discovery Hub",
        title: "DC Universe",
        subtitle: uni.tagline,
        gradient: uni.gradient,
        accent: "#0877d1",
        backdrop: uni.backdrop,
        actionsHtml: `<a class="btn" href="${esc(routeHref("/timelines/dc"))}" data-discover-link="/timelines/dc">Open DC Timeline</a>`
      })}
      <div class="disc-container">
        <div id="dcSections" aria-live="polite">
          ${groups.map((group) => `
            <section class="disc-section dc-category-section" data-dc-group="${esc(group.slug)}" aria-label="${esc(group.name)}">
              <div class="disc-section-head"><h2>${esc(group.name)}</h2></div>
              <div class="disc-empty dc-category-status" role="status">Titles load as you browse this section.</div>
            </section>`).join("")}
        </div>
      </div>
      </div>`;

    const pendingSections = [];
    let activeLoads = 0;
    const pumpSectionQueue = () => {
      while (activeLoads < 2 && pendingSections.length) {
        const section = pendingSections.shift();
        activeLoads += 1;
        loadGroup(section).finally(() => {
          activeLoads -= 1;
          pumpSectionQueue();
        });
      }
    };
    const queueGroup = (section) => {
      if (section.dataset.queued === "true") return;
      section.dataset.queued = "true";
      pendingSections.push(section);
      pumpSectionQueue();
    };
    const sectionObserver = typeof IntersectionObserver === "function" ? new IntersectionObserver((observations) => {
      observations.forEach((observation) => {
        if (!observation.isIntersecting) return;
        const section = observation.target;
        sectionObserver.unobserve(section);
        queueGroup(section);
      });
    }, { rootMargin: "500px 0px" }) : null;
    const loadGroup = async (section) => {
      const group = groups.find((entry) => entry.slug === section.dataset.dcGroup);
      if (!group || section.dataset.loaded === "true") return;
      section.dataset.loaded = "true";
      const status = section.querySelector(".dc-category-status");
      if (status) status.textContent = `Loading ${group.name} titles...`;
      const items = await hydrateDcGroup(group);
      if (seq !== routeSeq || !section.isConnected) return;
      section.innerHTML = `
        <div class="disc-section-head"><h2>${esc(group.name)}</h2></div>
        ${items.length
          ? `<div class="disc-grid">${items.map((item) => card(item)).join("")}</div>`
          : `<div class="disc-empty"><p>No matching titles are currently available in the catalog.</p></div>`}`;
      if (typeof hydrateDiscoveryLogos === "function") hydrateDiscoveryLogos(section);
    };
    $$("#dcSections [data-dc-group]").forEach((section) => {
      if (sectionObserver) sectionObserver.observe(section);
      else queueGroup(section);
    });
  }

  function parseMarvelEntry(value) {
    const [title, year, type, tag] = String(value).split("|");
    return { title, year: Number.parseInt(year, 10) || 0, type: type === "tv" ? "tv" : "movie", tag: tag || "" };
  }

  async function hydrateMarvelSection(section) {
    const entries = String(section.entries || "").split(";").filter(Boolean).map(parseMarvelEntry);
    const items = [];
    for (let offset = 0; offset < entries.length; offset += 6) {
      const batch = await Promise.all(entries.slice(offset, offset + 6).map(async (entry) => {
        const hit = await findDcTitle(entry);
        if (!hit) return null;
        return {
          ...hit,
          _title: `${entry.title}${entry.tag ? ` - ${entry.tag}` : ""}`,
          _year: entry.year ? String(entry.year) : hit._year
        };
      }));
      items.push(...batch.filter(Boolean));
    }
    return items;
  }

  async function viewMarvelHub(uni) {
    document.title = "Marvel Universe Hub - Absolute Padam";
    renderSkeletonView("Loading Marvel Universe Hub...");
    const seq = ++routeSeq;
    const groups = uni.marvelSubcategories || [];
    let activeGroup = groups[0]?.slug || "";
    let activeSectionKey = "";
    const cache = new Map();

    const getSections = (group) => group?.sagas
      ? group.sagas.flatMap((saga) => saga.phases.map((phase) => ({ ...phase, saga: saga.name, key: `${saga.name}:${phase.name}` })))
      : (group?.sections || []).map((section) => ({ ...section, key: section.name }));

    const renderMarvelBody = () => {
      const group = groups.find((entry) => entry.slug === activeGroup);
      const host = $("#marvelTabHost");
      if (!group || !host) return;
      const sections = getSections(group);
      if (!sections.some((section) => section.key === activeSectionKey)) activeSectionKey = sections[0]?.key || "";
      const phaseTabs = sections.map((section) => `<button type="button" class="disc-pill marvel-section-tab${section.key === activeSectionKey ? " is-active" : ""}" role="tab" aria-selected="${section.key === activeSectionKey}" data-marvel-phase="${esc(section.key)}">${section.saga ? `<small>${esc(section.saga)}</small>` : ""}${esc(section.name)}</button>`).join("");
      host.innerHTML = `
        <div class="marvel-section-tabs" role="tablist" aria-label="${esc(group.name)} sections">${phaseTabs}</div>
        <div id="marvelEntriesHost" aria-live="polite"></div>`;
      const activeSection = sections.find((section) => section.key === activeSectionKey);
      const entryHost = $("#marvelEntriesHost");
      if (!activeSection || !entryHost) return;
      const cached = cache.get(`${group.slug}:${activeSection.key}`);
      if (cached) {
        entryHost.innerHTML = cached.length ? renderMediaGrid(cached) : `<div class="disc-empty"><p>These titles are not currently available in the catalog.</p></div>`;
        return;
      }
      entryHost.innerHTML = `<div class="disc-empty"><p>Loading ${esc(activeSection.name)} titles...</p></div>`;
      hydrateMarvelSection(activeSection).then((items) => {
        if (seq !== routeSeq || activeGroup !== group.slug || activeSectionKey !== activeSection.key || !entryHost.isConnected) return;
        cache.set(`${group.slug}:${activeSection.key}`, items);
        entryHost.innerHTML = items.length ? renderMediaGrid(items) : `<div class="disc-empty"><p>These titles are not currently available in the catalog.</p></div>`;
      });
    };

    root.innerHTML = `
      <div class="marvel-discovery-hub">
      ${renderHero({
        crumbs: [
          { label: "Categories", href: "/categories" },
          { label: "Cinematic Universes & Studios", href: "/universes" },
          { label: "Marvel" }
        ],
        badge: "Marvel Multiverse",
        title: "Marvel Universe",
        subtitle: "Browse Marvel films and series by cinematic universe, saga, and release phase.",
        gradient: uni.gradient,
        accent: uni.accent,
        backdrop: uni.backdrop,
        actionsHtml: `<a class="btn" href="${esc(routeHref("/timelines/marvel"))}" data-discover-link="/timelines/marvel">Open Marvel Timeline</a><a class="btn marvel-doomsday-btn" href="road-to-doomsday.html">Road to Doomsday</a>`
      })}
      <div class="disc-container">
        <div class="disc-tabs marvel-universe-tabs" role="tablist" id="marvelTabs" aria-label="Marvel universes">
          ${groups.map((group, index) => `<button type="button" class="disc-tab${index === 0 ? " is-active" : ""}" role="tab" aria-selected="${index === 0}" data-marvel-tab="${esc(group.slug)}"${group.earth ? ` data-earth="${esc(group.earth)}" title="${esc(group.earth)}"` : ""}>${esc(group.name)}${group.earth ? `<span class="marvel-earth-tooltip" aria-hidden="true">${esc(group.earth)}</span>` : ""}</button>`).join("")}
        </div>
        <div id="marvelTabHost"></div>
      </div>
      </div>`;

    root.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-marvel-tab]");
      if (tab) {
        activeGroup = tab.dataset.marvelTab;
        activeSectionKey = "";
        $$("#marvelTabs .disc-tab").forEach((button) => {
          const selected = button === tab;
          button.classList.toggle("is-active", selected);
          button.setAttribute("aria-selected", String(selected));
        });
        renderMarvelBody();
        return;
      }
      const phase = event.target.closest("[data-marvel-phase]");
      if (phase) {
        activeSectionKey = phase.dataset.marvelPhase;
        renderMarvelBody();
      }
    });
    renderMarvelBody();
  }

  /* ── Route: /studios & /studios/:slug ─────────────────────────────────── */
  async function viewStudios(slug) {
    if (!slug) return viewUniverses(null);
    const studio = DATA.STUDIOS.find((s) => s.slug === slug);
    if (!studio) return viewNotFound();

    document.title = `${studio.name} — Absolute Padam`;
    renderSkeletonView(`Loading ${studio.name}...`);
    const seq = ++routeSeq;

    const [mRes, tRes] = await Promise.all([
      tmdb("/discover/movie", { with_companies: studio.companyId, sort_by: "popularity.desc" }),
      tmdb("/discover/tv", { with_companies: studio.companyId, sort_by: "popularity.desc" })
    ]);
    if (seq !== routeSeq) return;

    const items = interleave([
      (mRes.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path),
      (tRes.results || []).map((x) => normalize(x, "tv")).filter((x) => x.poster_path)
    ]);

    root.innerHTML = `
      ${renderHero({
        crumbs: [
          { label: "Categories", href: "/categories" },
          { label: "Cinematic Universes & Studios", href: "/universes" },
          { label: studio.name }
        ],
        badge: "Animation Studio",
        title: studio.name,
        subtitle: studio.tagline,
        gradient: studio.gradient,
        accent: studio.accent,
        backdrop: items[0]?.backdrop_path || ""
      })}
      <div class="disc-container">
        ${renderFilterBar()}
        <div id="discFilteredHost">${renderMediaGrid(items)}</div>
      </div>`;

    bindClientFilterEvents(() => items);
  }

  /* ── Route: /animation ────────────────────────────────────────────────── */
  async function viewAnimation() {
    document.title = "Animation — Absolute Padam";
    renderSkeletonView("Loading Animation Hub...");
    const seq = ++routeSeq;

    const [featM, featT, adultT, stopM] = await Promise.all([
      tmdb("/discover/movie", { with_genres: "16", sort_by: "popularity.desc", "vote_count.gte": 100 }),
      tmdb("/discover/tv", { with_genres: "16", sort_by: "popularity.desc", "vote_count.gte": 50 }),
      tmdb("/discover/tv", { with_genres: "16,35", sort_by: "vote_average.desc", "vote_count.gte": 300 }),
      tmdb("/discover/movie", { with_genres: "16", with_keywords: "10121", sort_by: "popularity.desc" })
    ]);
    if (seq !== routeSeq) return;

    const movies = (featM.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    const series = (featT.results || []).map((x) => normalize(x, "tv")).filter((x) => x.poster_path);
    const adult = (adultT.results || []).map((x) => normalize(x, "tv")).filter((x) => x.poster_path);
    const stopMotion = (stopM.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    const all = interleave([movies, series, adult, stopMotion]);

    root.innerHTML = `
      ${renderHero({
        crumbs: [{ label: "Categories", href: "/categories" }, { label: "Animation" }],
        badge: "Category 03",
        title: "Animation",
        subtitle: "3D features, 2D classics, stop-motion craft, adult animation, and acclaimed animated series.",
        accent: "#38bdf8",
        backdrop: movies[0]?.backdrop_path || ""
      })}
      <div class="disc-container">
        <section class="disc-section">
          <div class="disc-section-head"><h2>Studio Collections</h2></div>
          <div class="disc-chip-row">
            ${DATA.STUDIOS.map((s) => `<a class="disc-chip" href="${esc(routeHref(`/studios/${s.slug}`))}" data-discover-link="/studios/${esc(s.slug)}">${esc(s.name)}</a>`).join("")}
          </div>
        </section>
        ${renderRowSection("Popular Animated Feature Films", movies.slice(0, 12))}
        ${renderRowSection("Animated TV Series", series.slice(0, 12))}
        ${renderRowSection("Adult & Mature Animation", adult.slice(0, 12))}
        ${renderRowSection("Stop-Motion Animation", stopMotion.slice(0, 12))}
        <section class="disc-section">
          <div class="disc-section-head"><h2>Browse &amp; Filter All Animation</h2></div>
          ${renderFilterBar()}
          <div id="discFilteredHost">${renderMediaGrid(all)}</div>
        </section>
      </div>`;

    bindClientFilterEvents(() => all);
  }

  /* ── Route: /documentaries ────────────────────────────────────────────── */
  async function viewDocumentaries() {
    document.title = "Documentaries — Absolute Padam";
    renderSkeletonView("Loading Documentaries...");
    const seq = ++routeSeq;

    const [popM, acclaimM, seriesD, recentM] = await Promise.all([
      tmdb("/discover/movie", { with_genres: "99", sort_by: "popularity.desc" }),
      tmdb("/discover/movie", { with_genres: "99", sort_by: "vote_average.desc", "vote_count.gte": 150 }),
      tmdb("/discover/tv", { with_genres: "99", sort_by: "popularity.desc" }),
      tmdb("/discover/movie", { with_genres: "99", sort_by: "primary_release_date.desc", "vote_count.gte": 10 })
    ]);
    if (seq !== routeSeq) return;

    const pop = (popM.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    const acclaim = (acclaimM.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    const series = (seriesD.results || []).map((x) => normalize(x, "tv")).filter((x) => x.poster_path);
    const recent = (recentM.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    let activeList = interleave([pop, acclaim, series]);

    root.innerHTML = `
      ${renderHero({
        crumbs: [{ label: "Categories", href: "/categories" }, { label: "Documentaries" }],
        badge: "Category 04",
        title: "Documentaries",
        subtitle: "Nature, science, true crime, history, space, sports, biography, and investigative non-fiction.",
        accent: "#10b981",
        backdrop: pop[0]?.backdrop_path || ""
      })}
      <div class="disc-container">
        <section class="disc-section">
          <div class="disc-section-head"><h2>Subjects &amp; Subcategories</h2></div>
          <div class="disc-chip-row" id="docSubchips">
            <button type="button" class="disc-pill is-active" data-doc-sub="all">All Subjects</button>
            ${DATA.DOCUMENTARY_SUBCATEGORIES.map((s) => `<button type="button" class="disc-pill" data-doc-sub="${esc(s.slug)}">${esc(s.name)}</button>`).join("")}
          </div>
        </section>
        ${renderRowSection("Popular Documentaries", pop.slice(0, 12))}
        ${renderRowSection("Critically Acclaimed", acclaim.slice(0, 12))}
        ${renderRowSection("Documentary Series", series.slice(0, 12))}
        ${renderRowSection("Recently Released", recent.slice(0, 12))}
        <section class="disc-section">
          <div class="disc-section-head"><h2>Filter Documentaries</h2></div>
          ${renderFilterBar()}
          <div id="discFilteredHost">${renderMediaGrid(activeList)}</div>
        </section>
      </div>`;

    bindClientFilterEvents(() => activeList);

    $("#docSubchips")?.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-doc-sub]");
      if (!btn) return;
      $$("#docSubchips .disc-pill").forEach((b) => b.classList.toggle("is-active", b === btn));
      const subSlug = btn.dataset.docSub;
      const host = $("#discFilteredHost");
      if (subSlug === "all") {
        activeList = interleave([pop, acclaim, series]);
        if (host) host.innerHTML = renderMediaGrid(applyClientFilters(activeList));
        return;
      }
      const sub = DATA.DOCUMENTARY_SUBCATEGORIES.find((s) => s.slug === subSlug);
      if (!sub || !host) return;
      host.innerHTML = `<p class="note">Searching ${esc(sub.name)} documentaries...</p>`;
      const res = await tmdb("/search/multi", { query: `${sub.query} documentary` });
      activeList = (res.results || [])
        .filter((x) => x.media_type !== "person" && x.poster_path)
        .map((x) => normalize(x, "movie"));
      host.innerHTML = renderMediaGrid(applyClientFilters(activeList));
    });
  }

  /* ── Route: /genres & /genres/:slug ───────────────────────────────────── */
  async function viewGenres(slug) {
    if (!slug) {
      document.title = "Genres — Absolute Padam";
      root.innerHTML = `
        ${renderHero({
          crumbs: [{ label: "Categories", href: "/categories" }, { label: "Genres" }],
          badge: "Category 05",
          title: "Genres",
          subtitle: "18 dedicated genre hubs with combined year, rating, and format filtering."
        })}
        <div class="disc-container">
          <div class="disc-hub-grid">
            ${DATA.ALL_GENRES.map((g) => `
              <a class="disc-hub-card" href="${esc(routeHref(`/genres/${g.slug}`))}" data-discover-link="/genres/${esc(g.slug)}">
                <h3>${esc(g.name)}</h3>
                <p>${esc(g.desc)}</p>
              </a>`).join("")}
          </div>
        </div>`;
      return;
    }

    const genre = DATA.ALL_GENRES.find((g) => g.slug === slug);
    if (!genre) return viewNotFound();

    document.title = `${genre.name} — Genres — Absolute Padam`;
    renderSkeletonView(`Loading ${genre.name}...`);
    const seq = ++routeSeq;

    const loadCombined = async () => {
      const year = $("#fYear")?.value || "";
      const rating = $("#fRating")?.value || "";
      const sort = $("#fSort")?.value || "popularity.desc";
      const type = $("#fType")?.value || "all";

      const mParams = {
        with_genres: genre.movieGenre,
        sort_by: sort,
        ...(genre.keyword ? { with_keywords: genre.keyword } : {}),
        ...(year ? { "primary_release_date.gte": `${year}-01-01` } : {}),
        ...(rating ? { "vote_average.gte": rating, "vote_count.gte": 50 } : {})
      };
      const tParams = {
        with_genres: genre.tvGenre,
        sort_by: sort === "primary_release_date.desc" ? "first_air_date.desc" : sort,
        ...(year ? { "first_air_date.gte": `${year}-01-01` } : {}),
        ...(rating ? { "vote_average.gte": rating, "vote_count.gte": 30 } : {})
      };

      const [mRes, tRes] = await Promise.all([
        type === "tv" ? Promise.resolve({ results: [] }) : tmdb("/discover/movie", mParams),
        type === "movie" ? Promise.resolve({ results: [] }) : tmdb("/discover/tv", tParams)
      ]);
      return interleave([
        (mRes.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path),
        (tRes.results || []).map((x) => normalize(x, "tv")).filter((x) => x.poster_path)
      ]);
    };

    const initial = await loadCombined();
    if (seq !== routeSeq) return;

    root.innerHTML = `
      ${renderHero({
        crumbs: [
          { label: "Categories", href: "/categories" },
          { label: "Genres", href: "/genres" },
          { label: genre.name }
        ],
        badge: "Genre Hub",
        title: genre.name,
        subtitle: genre.desc,
        backdrop: initial[0]?.backdrop_path || ""
      })}
      <div class="disc-container">
        ${renderFilterBar()}
        <div id="discFilteredHost">${renderMediaGrid(initial)}</div>
      </div>`;

    $("#discFilters")?.addEventListener("change", async () => {
      const host = $("#discFilteredHost");
      if (!host) return;
      host.innerHTML = `<p class="note">Updating ${esc(genre.name)} titles...</p>`;
      const list = await loadCombined();
      host.innerHTML = renderMediaGrid(list);
    });
  }

  /* ── Route: /international & /international/:slug ─────────────────────── */
  async function viewInternational(slug) {
    if (!slug) {
      document.title = "International Cinema — Absolute Padam";
      root.innerHTML = `
        ${renderHero({
          crumbs: [{ label: "Categories", href: "/categories" }, { label: "International Cinema" }],
          badge: "Category 06",
          title: "International Cinema",
          subtitle: "Explore regional Indian film industries and global cinema by country, language, and tradition."
        })}
        <div class="disc-container">
          <div class="disc-hub-grid">
            ${DATA.INTERNATIONAL_INDUSTRIES.map((ind) => `
              <a class="disc-hub-card" href="${esc(routeHref(`/international/${ind.slug}`))}" data-discover-link="/international/${esc(ind.slug)}">
                <span class="disc-hub-kicker">${esc(ind.industry)} · ${esc(ind.country)}</span>
                <h3>${esc(ind.name)}</h3>
                <p>${esc(ind.desc)}</p>
              </a>`).join("")}
          </div>
        </div>`;
      return;
    }

    const ind = DATA.INTERNATIONAL_INDUSTRIES.find((i) => i.slug === slug);
    if (!ind) return viewNotFound();

    document.title = `${ind.name} — International Cinema — Absolute Padam`;
    renderSkeletonView(`Loading ${ind.name}...`);
    const seq = ++routeSeq;

    const base = { with_original_language: ind.lang, with_origin_country: ind.country };
    const [popM, acclaimM, classicM, recentM] = await Promise.all([
      tmdb("/discover/movie", { ...base, sort_by: "popularity.desc" }),
      tmdb("/discover/movie", { ...base, sort_by: "vote_average.desc", "vote_count.gte": 40 }),
      tmdb("/discover/movie", { ...base, "primary_release_date.lte": "2005-12-31", sort_by: "vote_average.desc", "vote_count.gte": 25 }),
      tmdb("/discover/movie", { ...base, sort_by: "primary_release_date.desc", "vote_count.gte": 5 })
    ]);
    if (seq !== routeSeq) return;

    const pop = (popM.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    const acclaim = (acclaimM.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    const classic = (classicM.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    const recent = (recentM.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    const all = interleave([pop, acclaim, recent]);

    root.innerHTML = `
      ${renderHero({
        crumbs: [
          { label: "Categories", href: "/categories" },
          { label: "International Cinema", href: "/international" },
          { label: ind.name }
        ],
        badge: `Industry: ${ind.industry} · Country: ${ind.country} · Language: ${getLanguageName(ind.lang)}`,
        title: ind.name,
        subtitle: ind.desc,
        backdrop: pop[0]?.backdrop_path || ""
      })}
      <div class="disc-container">
        ${renderRowSection("Popular Titles", pop.slice(0, 12))}
        ${renderRowSection("Critically Acclaimed", acclaim.slice(0, 12))}
        ${renderRowSection("Classics", classic.slice(0, 12))}
        ${renderRowSection("Recently Released", recent.slice(0, 12))}
        <section class="disc-section">
          <div class="disc-section-head"><h2>Filter ${esc(ind.name)}</h2></div>
          ${renderFilterBar({ showType: false })}
          <div id="discFilteredHost">${renderMediaGrid(all)}</div>
        </section>
      </div>`;

    bindClientFilterEvents(() => all);
  }

  /* ── Route: /classics ─────────────────────────────────────────────────── */
  async function viewClassics() {
    document.title = "Classics & Cult Cinema — Absolute Padam";
    renderSkeletonView("Loading Classics & Cult Cinema...");
    const seq = ++routeSeq;

    const [allTime, goldenAge, romance, thrillers, world] = await Promise.all([
      tmdb("/movie/top_rated", { page: 1 }),
      tmdb("/discover/movie", { "primary_release_date.lte": "1969-12-31", sort_by: "vote_average.desc", "vote_count.gte": 200 }),
      tmdb("/discover/movie", { with_genres: "10749", "primary_release_date.lte": "2005-12-31", sort_by: "vote_average.desc", "vote_count.gte": 300 }),
      tmdb("/discover/movie", { with_genres: "53", "primary_release_date.lte": "2005-12-31", sort_by: "vote_average.desc", "vote_count.gte": 400 }),
      tmdb("/discover/movie", { without_original_language: "en", sort_by: "vote_average.desc", "vote_count.gte": 500 })
    ]);
    if (seq !== routeSeq) return;

    const norm = (r) => (r.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);

    root.innerHTML = `
      ${renderHero({
        crumbs: [{ label: "Categories", href: "/categories" }, { label: "Classics & Cult Cinema" }],
        badge: "Category 07 · Editorial Archive",
        title: "Classics & Cult Cinema",
        subtitle: "Golden age milestones, award-winning masterpieces, timeless romance, and legendary thrillers.",
        accent: "#eab308",
        gradient: "linear-gradient(135deg, #261e09 0%, #14110a 60%, #07070a 100%)",
        backdrop: norm(allTime)[0]?.backdrop_path || ""
      })}
      <div class="disc-container">
        ${renderRowSection("All-Time Classics & Award Winners", norm(allTime).slice(0, 12))}
        ${renderRowSection("Golden Age Cinema (Pre-1970)", norm(goldenAge).slice(0, 12))}
        ${renderRowSection("Masterpieces of World Cinema", norm(world).slice(0, 12))}
        ${renderRowSection("Legendary Thrillers", norm(thrillers).slice(0, 12))}
        ${renderRowSection("Timeless Romance", norm(romance).slice(0, 12))}
      </div>`;
  }

  /* ── Route: /upcoming ─────────────────────────────────────────────────── */
  async function viewUpcoming() {
    document.title = "Upcoming & Theatrical — Absolute Padam";
    renderSkeletonView("Loading Upcoming & Theatrical Releases...");
    const seq = ++routeSeq;

    const today = isoDaysAgo(0);
    const [upMovies, nowPlaying, upTv] = await Promise.all([
      tmdb("/movie/upcoming"),
      tmdb("/movie/now_playing"),
      tmdb("/discover/tv", { "first_air_date.gte": today, sort_by: "popularity.desc" })
    ]);
    if (seq !== routeSeq) return;

    const normM = (r) => (r.results || []).map((x) => normalize(x, "movie")).filter((x) => x.poster_path);
    const normT = (r) => (r.results || []).map((x) => normalize(x, "tv")).filter((x) => x.poster_path);

    const upcomingMovies = normM(upMovies);
    const theatreReleases = normM(nowPlaying);
    const upcomingTv = normT(upTv);
    const calendarItems = [...upcomingMovies]
      .filter((m) => m._releaseDate)
      .sort((a, b) => a._releaseDate.localeCompare(b._releaseDate));

    root.innerHTML = `
      ${renderHero({
        crumbs: [{ label: "Categories", href: "/categories" }, { label: "Upcoming & Theatrical" }],
        badge: "Category 08 · Release Radar",
        title: "Upcoming & Theatrical",
        subtitle: "In theatres now, upcoming movies and series, and a chronological release calendar.",
        accent: "#fb7185",
        backdrop: upcomingMovies[0]?.backdrop_path || ""
      })}
      <div class="disc-container">
        ${renderRowSection("In Theatres Now", theatreReleases.slice(0, 12))}
        ${renderRowSection("Upcoming Movies", upcomingMovies.slice(0, 12))}
        ${renderRowSection("Upcoming TV Series", upcomingTv.slice(0, 12))}
        <section class="disc-section">
          <div class="disc-section-head"><h2>Release Calendar</h2></div>
          <div class="disc-grid">${calendarItems.map((it) => card(it, { showReleaseDate: true })).join("")}</div>
        </section>
      </div>`;
  }

  /* ── Route: /collections & /collections/:slug ─────────────────────────── */
  async function viewCollections(slug) {
    const collections = await sbSelect("ap_collections", "order=sort_order.asc");
    if (!slug) {
      document.title = "Curated Collections — Absolute Padam";
      const groups = [
        { key: "mood", label: "Mood-Based Collections" },
        { key: "story", label: "Story-Based Collections" },
        { key: "discovery", label: "Discovery Collections" }
      ];
      root.innerHTML = `
        ${renderHero({
          crumbs: [{ label: "Curated Collections" }],
          badge: "Editorial Discovery",
          title: "Curated Collections",
          subtitle: "Hand-picked cinema grouped by mood, storytelling craft, and late-night discovery."
        })}
        <div class="disc-container">
          ${groups
            .map((g) => {
              const list = collections.filter((c) => c.group_name === g.key);
              return `
                <section class="disc-section">
                  <div class="disc-section-head"><h2>${esc(g.label)}</h2></div>
                  <div class="disc-hub-grid">
                    ${list
                      .map(
                        (c) => `
                        <a class="disc-hub-card" href="${esc(routeHref(`/collections/${c.slug}`))}" data-discover-link="/collections/${esc(c.slug)}" style="--card-accent:${esc(c.accent_color)}; --card-grad:${c.theme_gradient}">
                          <span class="disc-hub-kicker">${esc(g.label)}</span>
                          <h3>${esc(c.title)}</h3>
                          <p>${esc(c.description)}</p>
                        </a>`
                      )
                      .join("")}
                  </div>
                </section>`;
            })
            .join("")}
        </div>`;
      return;
    }

    const col = collections.find((c) => c.slug === slug);
    if (!col) return viewNotFound();

    document.title = `${col.title} — Curated Collections — Absolute Padam`;
    renderSkeletonView(`Loading ${col.title}...`);
    const seq = ++routeSeq;

    const entries = await sbSelect("ap_collection_items", `collection_slug=eq.${encodeURIComponent(col.slug)}&order=sort_order.asc`);
    const items = await hydrateMediaList(entries);
    if (seq !== routeSeq) return;

    const related = collections.filter((c) => c.slug !== col.slug && c.group_name === col.group_name).slice(0, 4);

    root.innerHTML = `
      ${renderHero({
        crumbs: [{ label: "Curated Collections", href: "/collections" }, { label: col.title }],
        badge: `${col.group_name.toUpperCase()} COLLECTION`,
        title: col.title,
        subtitle: col.description,
        gradient: col.theme_gradient,
        accent: col.accent_color,
        backdrop: items[0]?.backdrop_path || ""
      })}
      <div class="disc-container">
        ${renderFilterBar()}
        <div id="discFilteredHost">${renderMediaGrid(items)}</div>
        ${related.length
          ? `<section class="disc-section">
              <div class="disc-section-head"><h2>Related Collections</h2></div>
              <div class="disc-hub-grid">
                ${related.map((r) => `
                  <a class="disc-hub-card" href="${esc(routeHref(`/collections/${r.slug}`))}" data-discover-link="/collections/${esc(r.slug)}" style="--card-accent:${esc(r.accent_color)}; --card-grad:${r.theme_gradient}">
                    <h3>${esc(r.title)}</h3>
                    <p>${esc(r.description)}</p>
                  </a>`).join("")}
              </div>
            </section>`
          : ""}
      </div>`;

    bindClientFilterEvents(() => items);
  }

  /* ── Route: /people & /people/:slugOrId ───────────────────────────────── */
  async function viewPeople(slugOrId) {
    if (!slugOrId) {
      document.title = "People & Filmographies — Absolute Padam";
      renderSkeletonView("Loading People & Filmographies...");
      const seq = ++routeSeq;

      const [popPeople, featuredProfiles] = await Promise.all([
        tmdb("/person/popular"),
        Promise.all(DATA.FEATURED_PEOPLE.map((p) => tmdb(`/person/${p.id}`).catch(() => null)))
      ]);
      if (seq !== routeSeq) return;

      const featured = featuredProfiles.filter((p) => p && p.profile_path);
      const popular = (popPeople.results || []).filter((p) => p.profile_path);

      const personCard = (p) => `
        <a class="person-card" href="${esc(routeHref(`/people/${p.id}`))}" data-discover-link="/people/${esc(p.id)}">
          <div class="person-photo">
            <img loading="lazy" src="${esc(getImgSrc(p.profile_path, "w342"))}" alt="${esc(p.name)}">
          </div>
          <strong class="person-name">${esc(p.name)}</strong>
          <span class="person-role">${esc(p.known_for_department || "Film & TV")}</span>
        </a>`;

      root.innerHTML = `
        ${renderHero({
          crumbs: [{ label: "People" }],
          badge: "Film Encyclopedia",
          title: "People & Filmographies",
          subtitle: "Explore actors, directors, writers, and composers behind the cinema you love."
        })}
        <div class="disc-container">
          <div class="people-search-bar">
            <input type="search" id="peopleSearchInput" placeholder="Search any actor, director, writer, or composer..." aria-label="Search people">
          </div>
          <div id="peopleSearchResults" hidden></div>
          <section class="disc-section">
            <div class="disc-section-head"><h2>Featured Directors &amp; Actors</h2></div>
            <div class="people-grid">${featured.map(personCard).join("")}</div>
          </section>
          <section class="disc-section">
            <div class="disc-section-head"><h2>Popular Personalities</h2></div>
            <div class="people-grid">${popular.map(personCard).join("")}</div>
          </section>
        </div>`;

      let timer = null;
      $("#peopleSearchInput")?.addEventListener("input", (e) => {
        clearTimeout(timer);
        const q = e.target.value.trim();
        const host = $("#peopleSearchResults");
        if (!q) {
          host.hidden = true;
          host.innerHTML = "";
          return;
        }
        timer = setTimeout(async () => {
          host.hidden = false;
          host.innerHTML = `<p class="note">Searching for "${esc(q)}"...</p>`;
          const res = await tmdb("/search/person", { query: q });
          const list = (res.results || []).filter((p) => p.profile_path);
          host.innerHTML = list.length
            ? `<section class="disc-section"><div class="disc-section-head"><h2>Search Results</h2></div><div class="people-grid">${list.map(personCard).join("")}</div></section>`
            : `<div class="disc-empty"><p>No people found matching "${esc(q)}".</p></div>`;
        }, 280);
      });
      return;
    }

    const mapped = DATA.FEATURED_PEOPLE.find((p) => p.slug === slugOrId);
    const personId = mapped ? mapped.id : slugOrId;

    document.title = "Person Profile — Absolute Padam";
    renderSkeletonView("Loading filmography...");
    const seq = ++routeSeq;

    const person = await tmdb(`/person/${personId}`, { append_to_response: "combined_credits" }).catch(() => null);
    if (seq !== routeSeq) return;
    if (!person || !person.name) return viewNotFound();

    document.title = `${person.name} — People — Absolute Padam`;
    const cast = (person.combined_credits?.cast || []).filter((x) => x.poster_path);
    const crew = (person.combined_credits?.crew || []).filter((x) => x.poster_path);
    const dedupe = (arr) => {
      const seen = new Map();
      for (const x of arr) {
        const key = `${x.media_type}:${x.id}`;
        if (!seen.has(key)) seen.set(key, normalize(x, x.media_type || "movie"));
      }
      return Array.from(seen.values());
    };

    const asActor = dedupe(cast);
    const asDirector = dedupe(crew.filter((c) => c.job === "Director"));
    const asWriter = dedupe(crew.filter((c) => /Writer|Screenplay|Story/i.test(c.job || "")));
    const allCredits = dedupe([...cast, ...crew]).sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    const today = isoDaysAgo(0);
    const upcoming = allCredits.filter((x) => x._releaseDate && x._releaseDate > today);

    let activeSort = "popularity";
    const renderCreditsGrid = () => {
      const host = $("#personCreditsHost");
      if (!host) return;
      let sorted = [...allCredits];
      if (activeSort === "year") {
        sorted.sort((a, b) => String(b._releaseDate || "").localeCompare(String(a._releaseDate || "")));
      } else if (activeSort === "alpha") {
        sorted.sort((a, b) => String(a._title || "").localeCompare(String(b._title || "")));
      } else {
        sorted.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
      }
      host.innerHTML = renderMediaGrid(sorted.slice(0, 48));
    };

    root.innerHTML = `
      <section class="person-hero">
        <div class="person-hero-inner">
          ${breadcrumbs([{ label: "People", href: "/people" }, { label: person.name }])}
          <div class="person-hero-grid">
            <div class="person-hero-portrait">
              ${person.profile_path ? `<img src="${esc(getImgSrc(person.profile_path, "h632"))}" alt="${esc(person.name)}">` : ""}
            </div>
            <div class="person-hero-meta">
              <span class="disc-badge">${esc(person.known_for_department || "Artist")}</span>
              <h1>${esc(person.name)}</h1>
              <p class="person-facts">
                ${person.birthday ? `<span>Born: ${esc(formatReleaseDate(person.birthday))}</span>` : ""}
                ${person.place_of_birth ? `<span>From: ${esc(person.place_of_birth)}</span>` : ""}
              </p>
              ${person.biography ? `<p class="person-bio">${esc(person.biography.slice(0, 520))}${person.biography.length > 520 ? "..." : ""}</p>` : ""}
            </div>
          </div>
        </div>
      </section>
      <div class="disc-container">
        ${renderRowSection("Known For", allCredits.slice(0, 12))}
        ${upcoming.length ? renderRowSection("Upcoming Projects", upcoming) : ""}
        ${asDirector.length ? renderRowSection("As Director", asDirector.slice(0, 12)) : ""}
        ${asWriter.length ? renderRowSection("As Writer", asWriter.slice(0, 12)) : ""}
        ${asActor.length ? renderRowSection("As Actor", asActor.slice(0, 12)) : ""}
        <section class="disc-section">
          <div class="disc-section-head">
            <h2>Complete Filmography</h2>
            <div class="disc-pills" id="personSortPills">
              <button type="button" class="disc-pill is-active" data-p-sort="popularity">Popularity</button>
              <button type="button" class="disc-pill" data-p-sort="year">Release Year</button>
              <button type="button" class="disc-pill" data-p-sort="alpha">Alphabetical</button>
            </div>
          </div>
          <div id="personCreditsHost"></div>
        </section>
      </div>`;

    renderCreditsGrid();
    $("#personSortPills")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-p-sort]");
      if (!btn) return;
      activeSort = btn.dataset.pSort;
      $$("#personSortPills .disc-pill").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderCreditsGrid();
    });
  }

  /* ── Route: /timelines & /timelines/:slug ─────────────────────────────── */
  const timelineLogoCache = new Map();
  const timelineLogoSrc = (logo) => String(logo || "").startsWith("/assets/") ? logo : getImgSrc(logo, "w500");
  const timelineUniverse = (slug) => (DATA.UNIVERSES || []).find((universe) => universe.timelineSlug === slug || universe.slug === slug) || null;
  async function getTimelineLogo(timeline, universe) {
    const directLogo = timeline.logo_url || timeline.logo_path || universe?.logoUrl;
    if (directLogo) return directLogo;
    const cacheKey = `${universe?.companyId || ""}:${universe?.logoMovieId || universe?.movieIds?.[0] || ""}`;
    if (timelineLogoCache.has(cacheKey)) return timelineLogoCache.get(cacheKey);
    const request = (async () => {
      if (universe?.companyId) {
        const company = await tmdb(`/company/${universe.companyId}`).catch(() => null);
        if (company?.logo_path) return company.logo_path;
      }
      const movieId = universe?.logoMovieId || universe?.movieIds?.[0];
      if (movieId) {
        const images = await tmdb(`/movie/${movieId}/images`).catch(() => null);
        if (typeof pickBestLogo === "function") return pickBestLogo(images?.logos, { original_language: "en" }, "en") || "";
        return images?.logos?.find((logo) => logo.file_path)?.file_path || "";
      }
      return "";
    })();
    timelineLogoCache.set(cacheKey, request);
    return request;
  }

  async function hydrateTimelineLogo(container, timeline, universe) {
    if (!container) return;
    const logo = await getTimelineLogo(timeline, universe);
    if (!logo || !container.isConnected) return;
    const image = container.querySelector("[data-timeline-logo-image]");
    const fallback = container.querySelector("[data-timeline-logo-fallback]");
    if (!image) return;
    image.addEventListener("error", () => {
      image.hidden = true;
      if (fallback) fallback.hidden = false;
    }, { once: true });
    image.src = timelineLogoSrc(logo);
    image.hidden = false;
    if (fallback) fallback.hidden = true;
  }

  function timelineLogoMarkup(timeline, universe, className = "timeline-brand-logo") {
    const fallback = universe?.shortLogo || timeline.universe || timeline.name;
    const directLogo = timeline.logo_url || timeline.logo_path || universe?.logoUrl;
    return `<span class="${className}" data-timeline-logo data-timeline-slug="${esc(timeline.slug)}" aria-label="${esc(timeline.universe || timeline.name)} logo">
      <span data-timeline-logo-fallback>${esc(fallback)}</span>
      ${directLogo ? `<img data-timeline-logo-image src="${esc(timelineLogoSrc(directLogo))}" alt="${esc(timeline.universe || timeline.name)} logo">` : `<img data-timeline-logo-image alt="${esc(timeline.universe || timeline.name)} logo" hidden>`}
    </span>`;
  }

  async function viewTimelines(slug) {
    const timelines = await sbSelect("ap_timelines", "order=sort_order.asc");
    if (!slug) {
      document.title = "Cinematic Timelines — Absolute Padam";
      root.innerHTML = `
        ${renderHero({
          crumbs: [{ label: "Cinematic Timelines" }],
          badge: "Chronology & Release Order",
          title: "Cinematic Timelines",
          subtitle: "Navigate interconnected film and television universes in release order or chronological story order."
        })}
        <div class="disc-container">
          <div class="disc-hub-grid">
            ${timelines.map((t) => {
              const universe = timelineUniverse(t.slug);
              return `
              <a class="disc-hub-card timeline-hub-card" href="${esc(routeHref(`/timelines/${t.slug}`))}" data-discover-link="/timelines/${esc(t.slug)}" style="--timeline-accent:${esc(universe?.accent || t.accent_color || "#e50914")}">
                ${timelineLogoMarkup(t, universe, "timeline-hub-logo")}
                <h3>${esc(t.name)}</h3>
                <p>${esc(t.description)}</p>
              </a>`;
            }).join("")}
            </div>
          </div>
        </div>`;
      root.querySelectorAll(".timeline-hub-card").forEach((card) => {
        const logo = card.querySelector("[data-timeline-logo]");
        const timeline = timelines.find((item) => item.slug === logo?.dataset.timelineSlug);
        hydrateTimelineLogo(logo, timeline, timelineUniverse(timeline?.slug));
      });
      return;
    }

    const tl = timelines.find((t) => t.slug === slug) || (slug === "marvel" ? {
      slug: "marvel",
      name: "Marvel Cinematic Timeline",
      universe: "Marvel",
      description: "Chronological story order across the Marvel cinematic multiverse.",
      accent_color: "#e50914",
      timelineEntries: DATA.MARVEL_TIMELINE || []
    } : null);
    if (!tl) return viewNotFound();
    const universe = timelineUniverse(slug);
    const timelineAccent = universe?.accent || tl.accent_color || "#e50914";

    document.title = `${tl.name} Timeline — Absolute Padam`;
    renderSkeletonView(`Loading ${tl.name} Timeline...`);
    const seq = ++routeSeq;

    const isLocalMarvelTimeline = slug === "marvel" && Array.isArray(DATA.MARVEL_TIMELINE);
    let hydrated;
    if (isLocalMarvelTimeline) {
      hydrated = DATA.MARVEL_TIMELINE.map((entry) => ({
        id: "",
        poster_path: "",
        _type: entry.type,
        _title: entry.title,
        _year: entry.storyYear,
        _meta: {
          story_year: entry.storyYear,
          release_year: entry.storyYear,
          earth: entry.earth,
          placement_status: /TVA|Multiverse|Battleworld/.test(entry.earth) ? "multiverse" : "",
          chrono_order: entry.chrono_order,
          release_order: entry.chrono_order
        }
      }));
    } else {
      const entries = await sbSelect("ap_timeline_entries", `timeline_slug=eq.${encodeURIComponent(tl.slug)}&order=chrono_order.asc`);
      hydrated = await hydrateMediaList(entries);
      if (seq !== routeSeq) return;
    }

    const phases = Array.from(new Set(hydrated.map((x) => x._meta.phase).filter(Boolean)));
    let orderMode = "chrono";
    let phaseFilter = "all";
    let typeFilter = "all";

    const renderTimelineList = () => {
      const host = $("#timelineHost");
      if (!host) return;
      const previousScrollLeft = host.querySelector(".timeline-scroll")?.scrollLeft || 0;
      let list = hydrated.filter((item) => {
        if (phaseFilter !== "all" && item._meta.phase !== phaseFilter) return false;
        if (typeFilter !== "all" && item._type !== typeFilter) return false;
        return true;
      });
      list.sort((a, b) =>
        orderMode === "release"
          ? a._meta.release_order - b._meta.release_order
          : a._meta.chrono_order - b._meta.chrono_order
      );

      host.innerHTML = `
        <div class="timeline-cylinder-stage">
          <svg class="timeline-rail-arc" viewBox="0 0 1000 90" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="tlRailGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="rgba(0,0,0,0)"/>
                <stop offset="18%" stop-color="var(--timeline-accent)" stop-opacity="0.55"/>
                <stop offset="50%" stop-color="#ffffff" stop-opacity="0.95"/>
                <stop offset="82%" stop-color="var(--timeline-accent)" stop-opacity="0.55"/>
                <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
              </linearGradient>
            </defs>
            <path class="timeline-rail-glow" d="M 0,68 Q 500,42 1000,68" fill="none" stroke="var(--timeline-accent)" stroke-width="5" stroke-opacity="0.35"/>
            <path d="M 0,68 Q 500,42 1000,68" fill="none" stroke="url(#tlRailGrad)" stroke-width="2"/>
          </svg>
          <div class="timeline-scroll" tabindex="0" role="region" aria-label="${esc(tl.universe)} timeline">
            <div class="timeline-track">
            ${list.map((item) => {
              const m = item._meta;
              const watchHref = item.id
                ? getWatchUrl(item.id, item._type)
                : `/?q=${encodeURIComponent(item._title)}`;
              const posterMarkup = item.poster_path
                ? `<img class="timeline-poster" loading="lazy" src="${esc(getImgSrc(item.poster_path, "w342"))}" alt="${esc(item._title)}">`
                : `<div class="timeline-poster timeline-poster-fallback" aria-label="Poster unavailable for ${esc(item._title)}"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="6" width="24" height="20" rx="3"/><path d="M11 6v20M21 6v20M4 12h7M21 12h7M4 20h7M21 20h7"/></svg><span>Poster unavailable</span></div>`;
              return `
                <article class="timeline-node"${item.id ? ` data-id="${esc(item.id)}"` : ""} data-type="${esc(item._type)}">
                  <div class="timeline-marker">
                    <span class="timeline-year">${esc(String(m.story_year || m.release_year))}</span>
                    <span class="timeline-dot" aria-hidden="true"></span>
                    <span class="timeline-earth">${esc(m.earth || m.era_label || "")}</span>
                  </div>
                  <a class="timeline-card" href="${esc(watchHref)}"${item.id ? ` data-open-modal-id="${esc(item.id)}" data-open-modal-type="${esc(item._type)}"` : ""}>
                    ${posterMarkup}
                  </a>
                  <span class="timeline-hover-title">${esc(item._title)}</span>
                </article>`;
            }).join("")}
            </div>
          </div>
        </div>`;

      const timelineScroller = host.querySelector(".timeline-scroll");
      const nodes = Array.from(host.querySelectorAll(".timeline-node"));
      const updateFocusedNodes = () => {
        if (!nodes.length) return;
        const centerX = timelineScroller.scrollLeft + timelineScroller.clientWidth / 2;
        let closestIdx = 0;
        let minDist = Infinity;
        nodes.forEach((node, idx) => {
          const nodeCenter = node.offsetLeft + node.offsetWidth / 2;
          const dist = Math.abs(nodeCenter - centerX);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = idx;
          }
        });
        const isMobile = window.matchMedia && window.matchMedia("(max-width: 720px)").matches;
        const halfSpan = Math.max(300, timelineScroller.clientWidth * 0.62);
        const slotWidth = nodes[0]?.offsetWidth || (isMobile ? 148 : 156);
        const plateau = isMobile ? 0 : slotWidth * 0.95;
        const falloff = isMobile ? slotWidth * 1.95 : slotWidth * 2.6;
        const maxAngleDeg = isMobile ? 28 : 34;
        const radiusPx = isMobile ? 480 : 720;
        const count = isMobile ? 1 : Math.min(3, nodes.length);
        let start = isMobile ? closestIdx : Math.max(0, closestIdx - 1);
        if (start + count > nodes.length) start = Math.max(0, nodes.length - count);
        const end = start + count - 1;
        nodes.forEach((node, idx) => {
          const isFocused = idx >= start && idx <= end;
          node.classList.toggle("is-focused", isFocused);
          const nodeCenter = node.offsetLeft + node.offsetWidth / 2;
          const dist = nodeCenter - centerX;
          const absDist = Math.abs(dist);
          const linear = Math.max(0, Math.min(1, 1 - Math.max(0, absDist - plateau) / falloff));
          const norm = Math.max(-1.2, Math.min(1.2, dist / halfSpan));
          const absNorm = Math.abs(norm);
          const angleDeg = norm * maxAngleDeg;
          const angleRad = (angleDeg * Math.PI) / 180;
          const tz = (Math.cos(angleRad) - 1) * radiusPx + (isFocused ? 46 : 24 * linear);
          const ty = (1 - Math.cos(angleRad)) * (isMobile ? 38 : 52);
          const scale = 0.56 + linear * 0.48;
          const bright = 0.36 + linear * 0.64;
          const alpha = 0.38 + linear * 0.62;
          const blur = absNorm > 0.78 ? Math.min(1.1, (absNorm - 0.78) * 1.8) : 0;
          node.style.setProperty("--tl-scale", scale.toFixed(3));
          node.style.setProperty("--tl-bright", bright.toFixed(3));
          node.style.setProperty("--tl-alpha", alpha.toFixed(3));
          node.style.setProperty("--tl-blur", `${blur.toFixed(2)}px`);
          node.style.setProperty("--tl-ry", `${angleDeg.toFixed(2)}deg`);
          node.style.setProperty("--tl-tz", `${tz.toFixed(1)}px`);
          node.style.setProperty("--tl-ty", `${ty.toFixed(1)}px`);
          node.style.setProperty("--tl-z", String(Math.round(120 - absNorm * 60)));
        });
      };

      timelineScroller.scrollLeft = previousScrollLeft;
      let focusRaf = 0;
      const scheduleFocusUpdate = () => {
        if (focusRaf) return;
        focusRaf = requestAnimationFrame(() => {
          focusRaf = 0;
          updateFocusedNodes();
        });
      };
      timelineScroller.addEventListener("scroll", scheduleFocusUpdate, { passive: true });
      window.addEventListener("resize", scheduleFocusUpdate, { passive: true });
      timelineScroller.addEventListener("wheel", (event) => {
        if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
          timelineScroller.scrollLeft += event.deltaY;
          event.preventDefault();
        }
      }, { passive: false });
      timelineScroller.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          timelineScroller.scrollBy({ left: 240, behavior: "smooth" });
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          timelineScroller.scrollBy({ left: -240, behavior: "smooth" });
        }
      });
      requestAnimationFrame(updateFocusedNodes);
    };

    document.documentElement.classList.add("is-timeline-amoled");
    document.body.classList.add("is-timeline-amoled");
    root.innerHTML = `
      <section class="timeline-page" style="--timeline-accent:${esc(timelineAccent)}">
        <div class="disc-container timeline-page-container">
          ${breadcrumbs([{ label: "Cinematic Timelines", href: "/timelines" }, { label: tl.name }])}
          <div class="timeline-brand-row">
            <span class="timeline-brand-rule" aria-hidden="true"></span>
            ${timelineLogoMarkup(tl, universe)}
            <span class="timeline-brand-rule" aria-hidden="true"></span>
          </div>
          <h1 class="timeline-page-title">${esc(tl.name)}</h1>
          <p class="timeline-page-description sr-only">${esc(tl.description)}</p>
          <div class="disc-subbar" id="timelineControls">
            <div class="disc-pills">
              <button type="button" class="disc-pill is-active" data-tl-order="chrono">Chronological Story Order</button>
              <button type="button" class="disc-pill" data-tl-order="release">Release Order</button>
            </div>
            <div class="disc-pills">
              <button type="button" class="disc-pill is-active" data-tl-type="all">All</button>
              <button type="button" class="disc-pill" data-tl-type="movie">Movies</button>
              <button type="button" class="disc-pill" data-tl-type="tv">TV Series</button>
            </div>
          </div>
          <div id="timelineHost"></div>
        </div>
      </section>`;

    hydrateTimelineLogo(root.querySelector(".timeline-brand-logo"), tl, universe);
    renderTimelineList();
    if (isLocalMarvelTimeline) {
      const titleKey = (value) => String(value || "").toLocaleLowerCase().replace(/\s*\(season\s+\d+\)$/i, "").replace(/[^\p{L}\p{N}]+/gu, "");
      const lookupTitle = (entry) => entry.title.replace(/\s*\(season\s+\d+\)$/i, "");
      const refreshMarvelTimeline = async () => {
        const rows = await sbSelect("ap_timeline_entries", "timeline_slug=eq.marvel&order=chrono_order.asc");
        let existing = [];
        if (rows.length) existing = await hydrateMediaList(rows);
        const resolved = [];
        for (let offset = 0; offset < DATA.MARVEL_TIMELINE.length; offset += 8) {
          const batch = await Promise.all(DATA.MARVEL_TIMELINE.slice(offset, offset + 8).map(async (entry) => {
            const key = titleKey(lookupTitle(entry));
            let match = existing.find((item) => item._type === entry.type && titleKey(item._title) === key);
            if (!match || key === "avengerssecretwars") {
              const found = await findDcTitle({ title: lookupTitle(entry), type: entry.type, year: 0 });
              if (found) match = found;
            }
            if (!match) match = await findDcTitle({ title: lookupTitle(entry), type: entry.type === "tv" ? "movie" : "tv", year: 0 });
            return { entry, match };
          }));
          for (const { entry, match } of batch) {
            resolved.push({
              ...(match || {}),
              id: match?.id ? String(match.id) : "",
              poster_path: match?.poster_path || "",
              _type: entry.type,
              _title: entry.title,
              _year: entry.storyYear,
              _meta: {
                ...(match?._meta || {}),
                story_year: entry.storyYear,
                release_year: entry.storyYear,
                earth: entry.earth,
                placement_status: /TVA|Multiverse|Battleworld/.test(entry.earth) ? "multiverse" : "",
                chrono_order: entry.chrono_order,
                release_order: match?._meta?.release_order || entry.chrono_order
              }
            });
          }
        }
        if (seq === routeSeq) {
          hydrated = resolved;
          renderTimelineList();
        }
      };
      refreshMarvelTimeline().catch(() => {});
    }
    $("#timelineControls")?.addEventListener("click", (e) => {
      const o = e.target.closest("[data-tl-order]");
      if (o) {
        orderMode = o.dataset.tlOrder;
        $$("[data-tl-order]").forEach((b) => b.classList.toggle("is-active", b === o));
        renderTimelineList();
        return;
      }
      const t = e.target.closest("[data-tl-type]");
      if (t) {
        typeFilter = t.dataset.tlType;
        $$("[data-tl-type]").forEach((b) => b.classList.toggle("is-active", b === t));
        renderTimelineList();
        return;
      }
      const p = e.target.closest("[data-tl-phase]");
      if (p) {
        phaseFilter = p.dataset.tlPhase;
        $$("[data-tl-phase]").forEach((b) => b.classList.toggle("is-active", b === p));
        renderTimelineList();
      }
    });
  }

  function viewNotFound() {
    document.title = "Not Found — Absolute Padam";
    root.innerHTML = `
      <div class="disc-container" style="padding-top:120px;">
        <div class="disc-empty">
          <h2>Page Not Found</h2>
          <p class="note">That discovery route does not exist.</p>
          <a class="btn" href="${esc(routeHref("/categories"))}" data-discover-link="/categories">Browse Categories</a>
        </div>
      </div>`;
  }

  async function renderRoute() {
    document.documentElement.classList.remove("is-timeline-amoled");
    document.body.classList.remove("is-timeline-amoled");
    $("#browseView").hidden = true;
    root.hidden = false;
    const path = getRoutePath();
    const parts = path.split("/").filter(Boolean);
    const [section, slug] = parts;
    root.classList.remove("is-category-hub");

    $$("#navTabs [data-discover-link]").forEach((a) => {
      a.classList.toggle("is-active", path.startsWith(a.dataset.discoverLink));
    });

    if (!section || section === "categories") return viewCategories();
    if (section === "platforms") return viewPlatforms(slug);
    if (section === "universes") return viewUniverses(slug);
    if (section === "studios") return viewStudios(slug);
    if (section === "animation") return viewAnimation();
    if (section === "sports-streams") return viewSportsStreams();
    if (section === "documentaries") return viewDocumentaries();
    if (section === "genres") return viewGenres(slug);
    if (section === "international") return viewInternational(slug);
    if (section === "classics") return viewClassics();
    if (section === "upcoming") return viewUpcoming();
    if (section === "timelines") return viewTimelines(slug);
    return viewNotFound();
  }

  document.addEventListener("click", (e) => {
    const dLink = e.target.closest("[data-discover-link]");
    if (dLink) {
      e.preventDefault();
      navigate(dLink.dataset.discoverLink);
      return;
    }
    const tlCard = e.target.closest("[data-open-modal-id]");
    if (tlCard) {
      e.preventDefault();
      window.location.href = getWatchUrl(tlCard.dataset.openModalId, tlCard.dataset.openModalType || "movie");
      return;
    }
    const mediaCard = e.target.closest(".card[data-id]");
    if (mediaCard && !e.target.closest("a")) {
      window.location.href = getWatchUrl(mediaCard.dataset.id, mediaCard.dataset.type || "movie");
    }
  });

  window.addEventListener("popstate", () => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("route") && params.get("tab") !== "categories") {
      window.location.reload();
      return;
    }
    renderRoute();
  });
  window.APDiscover = { navigate, renderRoute };
  const initialParams = new URLSearchParams(window.location.search);
  const initialPath = window.location.pathname.replace(/\/+$/, "") || "/";
  const isDirectCategoryPath = initialPath !== "/" && !initialPath.endsWith("index.html");
  if (isDirectCategoryPath && !initialParams.has("route")) {
    initialParams.set("tab", "categories");
    initialParams.set("route", initialPath);
    history.replaceState({ path: initialPath }, "", `${window.location.pathname}?${initialParams.toString()}`);
  }
})();
