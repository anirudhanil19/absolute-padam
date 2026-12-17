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
    if (p === "/discover.html") return "/categories";
    return p;
  }

  function navigate(path) {
    const clean = path.startsWith("/") ? path : `/${path}`;
    const url = new URL(window.location.href);
    if (url.pathname.endsWith("discover.html") || window.location.protocol === "file:") {
      url.searchParams.set("route", clean);
      history.pushState({ path: clean }, "", url.toString());
    } else {
      history.pushState({ path: clean }, "", clean);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    renderRoute();
  }

  function routeHref(path) {
    const clean = path.startsWith("/") ? path : `/${path}`;
    return `discover.html?route=${encodeURIComponent(clean)}`;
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
    root.innerHTML = `
      ${renderHero({
        crumbs: [{ label: "Categories" }],
        title: "Explore by Category",
        subtitle: "Browse streaming platforms, interconnected cinematic universes, animation studios, documentaries, genres, and world cinema."
      })}
      <div class="disc-container">
        <div class="disc-cat-grid">
          ${DATA.MAIN_CATEGORIES.map((c) => `
            <a class="disc-cat-card" href="${esc(routeHref(c.route))}" data-discover-link="${esc(c.route)}" style="--card-accent:${esc(c.accent)}; --card-grad:${c.gradient}">
              <img class="disc-cat-bg" src="${esc(getImgSrc(c.backdrop, "w780"))}" alt="" loading="lazy">
              <div class="disc-cat-scrim"></div>
              <div class="disc-cat-body">
                <h3>${esc(c.title)}</h3>
                <p>${esc(c.subtitle)}</p>
                <span class="disc-cat-cta">Explore &rsaquo;</span>
              </div>
            </a>`).join("")}
        </div>
      </div>`;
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
  async function viewDcHub(uni) {
    document.title = "DC Universe Hub — Absolute Padam";
    renderSkeletonView("Loading DC Universe Hub...");
    const seq = ++routeSeq;
    const sp = uni.specialSections;

    const hydrateBucket = async (bucket) => {
      const [m, t, q] = await Promise.all([
        hydrateMediaList((bucket.movieIds || []).map((id) => ({ media_id: id, media_type: "movie" }))),
        hydrateMediaList((bucket.tvIds || []).map((id) => ({ media_id: id, media_type: "tv" }))),
        Promise.all(
          (bucket.queries || []).map(async (entry) => {
            try {
              const res = await tmdb(`/search/${entry.type}`, { query: entry.query });
              const hit = (res.results || []).find((x) => x.poster_path);
              return hit ? normalize(hit, entry.type) : null;
            } catch {
              return null;
            }
          })
        ).then((arr) => arr.filter(Boolean))
      ]);
      const seen = new Set();
      return [...m, ...t, ...q].filter((x) => {
        const k = `${x._type}:${x.id}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    };

    const [dcuList, dceuList, elseworldsList, arrowverseList] = await Promise.all([
      hydrateBucket(sp.dcu),
      hydrateBucket(sp.dceu),
      hydrateBucket(sp.elseworlds),
      hydrateBucket(sp.arrowverse)
    ]);
    if (seq !== routeSeq) return;

    let activeTab = "dcu";
    const renderDcBody = () => {
      const host = $("#dcTabHost");
      if (!host) return;
      if (activeTab === "dcu") {
        host.innerHTML = renderRowSection("DC Universe (DCU) — Chapter One: Gods and Monsters", dcuList);
      } else if (activeTab === "dceu") {
        host.innerHTML = renderRowSection("DC Extended Universe (DCEU)", dceuList);
      } else if (activeTab === "elseworlds") {
        host.innerHTML = renderRowSection("DC Elseworlds", elseworldsList);
      } else {
        host.innerHTML = renderRowSection("Arrowverse — CW Multiverse", arrowverseList);
      }
    };

    root.innerHTML = `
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
        accent: uni.accent,
        backdrop: uni.backdrop,
        actionsHtml: `<a class="btn" href="${esc(routeHref("/timelines/dc"))}" data-discover-link="/timelines/dc">Open DC Timeline</a>`
      })}
      <div class="disc-container">
        <div class="disc-tabs" role="tablist" id="dcTabs">
          <button type="button" class="disc-tab is-active" data-dc-tab="dcu">DC Universe (DCU)</button>
          <button type="button" class="disc-tab" data-dc-tab="dceu">DC Extended Universe (DCEU)</button>
          <button type="button" class="disc-tab" data-dc-tab="elseworlds">DC Elseworlds</button>
          <button type="button" class="disc-tab" data-dc-tab="arrowverse">Arrowverse</button>
        </div>
        <div id="dcTabHost"></div>
      </div>`;

    renderDcBody();
    $("#dcTabs")?.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-dc-tab]");
      if (!tab) return;
      activeTab = tab.dataset.dcTab;
      $$("#dcTabs .disc-tab").forEach((b) => b.classList.toggle("is-active", b === tab));
      renderDcBody();
    });
  }

  /* ── Special Marvel Discovery Hub ─────────────────────────────────────── */
  async function viewMarvelHub(uni) {
    document.title = "Marvel Discovery Hub — Absolute Padam";
    renderSkeletonView("Loading Marvel Discovery Hub...");
    const seq = ++routeSeq;
    const sp = uni.specialSections;

    const [mcuMovies, mcuSeries, phase6Series, netflixMarvel, otherMarvel, tlEntries] = await Promise.all([
      hydrateMediaList(sp.mcuMovies.map((id) => ({ media_id: id, media_type: "movie" }))),
      hydrateMediaList(sp.mcuSeries.map((id) => ({ media_id: id, media_type: "tv" }))),
      Promise.all(
        (sp.phase6Queries || []).map(async (q) => {
          try {
            const res = await tmdb(`/search/${q.type}`, { query: q.query });
            const hit = (res.results || []).find((x) => x.poster_path) || (res.results || [])[0];
            if (!hit || !hit.poster_path) return null;
            return {
              ...normalize(hit, q.type),
              _tl: { phase: "Phase 6", release_order: 100, chrono_order: 100 }
            };
          } catch {
            return null;
          }
        })
      ).then((arr) => arr.filter(Boolean)),
      hydrateMediaList(sp.netflixMarvel.map((id) => ({ media_id: id, media_type: "tv" }))),
      hydrateMediaList(sp.otherMarvel.map((id) => ({ media_id: id, media_type: "movie" }))),
      sbSelect("ap_timeline_entries", "timeline_slug=eq.marvel&order=chrono_order.asc")
    ]);
    if (seq !== routeSeq) return;

    const spiderGroups = await Promise.all(
      sp.spiderMan.map(async (g) => ({
        group: g.group,
        items: await hydrateMediaList(g.ids.map((id) => ({ media_id: id, media_type: "movie" })))
      }))
    );
    const xMenGroups = await Promise.all(
      sp.xMen.map(async (g) => ({
        group: g.group,
        items: await hydrateMediaList(g.ids.map((id) => ({ media_id: id, media_type: "movie" })))
      }))
    );
    if (seq !== routeSeq) return;

    const phaseMap = new Map(tlEntries.map((e) => [`${e.media_type}:${e.media_id}`, e]));
    let activeSection = "mcu";
    let mcuOrder = "release";
    let mcuPhase = "all";

    const renderMarvelBody = () => {
      const host = $("#marvelTabHost");
      if (!host) return;
      if (activeSection === "mcu") {
        let mcuList = [...mcuMovies, ...mcuSeries, ...phase6Series].map((it) => ({
          ...it,
          _tl: it._tl || phaseMap.get(`${it._type}:${it.id}`) || null
        }));
        if (mcuPhase !== "all") {
          mcuList = mcuList.filter((it) => it._tl?.phase === mcuPhase);
        }
        if (mcuOrder === "chrono") {
          mcuList.sort((a, b) => (a._tl?.chrono_order || 999) - (b._tl?.chrono_order || 999));
        } else {
          mcuList.sort((a, b) => (a._tl?.release_order || 999) - (b._tl?.release_order || 999));
        }
        const phases = ["all", "Phase 1", "Phase 2", "Phase 3", "Phase 4", "Phase 5", "Phase 6"];
        host.innerHTML = `
          <div class="disc-subbar">
            <div class="disc-pills">
              <button type="button" class="disc-pill ${mcuOrder === "release" ? "is-active" : ""}" data-mcu-order="release">Release Order</button>
              <button type="button" class="disc-pill ${mcuOrder === "chrono" ? "is-active" : ""}" data-mcu-order="chrono">Chronological Story Order</button>
            </div>
            <div class="disc-pills">
              ${phases.map((p) => `<button type="button" class="disc-pill ${mcuPhase === p ? "is-active" : ""}" data-mcu-phase="${esc(p)}">${p === "all" ? "All Phases" : esc(p)}</button>`).join("")}
            </div>
          </div>
          ${renderMediaGrid(mcuList)}`;
      } else if (activeSection === "netflix") {
        host.innerHTML = renderRowSection("Netflix Marvel — The Defenders Saga", netflixMarvel);
      } else if (activeSection === "spiderman") {
        host.innerHTML = spiderGroups.map((g) => renderRowSection(g.group, g.items)).join("");
      } else if (activeSection === "xmen") {
        host.innerHTML = xMenGroups.map((g) => renderRowSection(g.group, g.items)).join("");
      } else {
        host.innerHTML = renderRowSection("Other Marvel Adaptations", otherMarvel);
      }
    };

    root.innerHTML = `
      ${renderHero({
        crumbs: [
          { label: "Categories", href: "/categories" },
          { label: "Cinematic Universes & Studios", href: "/universes" },
          { label: "Marvel" }
        ],
        badge: "Special Franchise Hub",
        title: "Marvel Universe",
        subtitle: uni.tagline,
        gradient: uni.gradient,
        accent: uni.accent,
        backdrop: uni.backdrop,
        actionsHtml: `<a class="btn" href="${esc(routeHref("/timelines/marvel"))}" data-discover-link="/timelines/marvel">Open Interactive MCU Timeline</a>`
      })}
      <div class="disc-container">
        <div class="disc-tabs" role="tablist" id="marvelTabs">
          <button type="button" class="disc-tab is-active" data-marvel-tab="mcu">A. Main MCU</button>
          <button type="button" class="disc-tab" data-marvel-tab="netflix">B. Netflix Marvel</button>
          <button type="button" class="disc-tab" data-marvel-tab="spiderman">C. Spider-Man Movies</button>
          <button type="button" class="disc-tab" data-marvel-tab="xmen">D. X-Men Universe</button>
          <button type="button" class="disc-tab" data-marvel-tab="other">E. Other Marvel</button>
        </div>
        <div id="marvelTabHost"></div>
      </div>`;

    renderMarvelBody();
    root.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-marvel-tab]");
      if (tab) {
        activeSection = tab.dataset.marvelTab;
        $$("#marvelTabs .disc-tab").forEach((b) => b.classList.toggle("is-active", b === tab));
        renderMarvelBody();
        return;
      }
      const ord = e.target.closest("[data-mcu-order]");
      if (ord) {
        mcuOrder = ord.dataset.mcuOrder;
        renderMarvelBody();
        return;
      }
      const ph = e.target.closest("[data-mcu-phase]");
      if (ph) {
        mcuPhase = ph.dataset.mcuPhase;
        renderMarvelBody();
      }
    });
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
            ${timelines.map((t) => `
              <a class="disc-hub-card" href="${esc(routeHref(`/timelines/${t.slug}`))}" data-discover-link="/timelines/${esc(t.slug)}" style="--card-accent:${esc(t.accent_color)}">
                <span class="disc-hub-kicker">${esc(t.universe)}</span>
                <h3>${esc(t.name)}</h3>
                <p>${esc(t.description)}</p>
              </a>`).join("")}
          </div>
        </div>`;
      return;
    }

    const tl = timelines.find((t) => t.slug === slug);
    if (!tl) return viewNotFound();

    document.title = `${tl.name} Timeline — Absolute Padam`;
    renderSkeletonView(`Loading ${tl.name} Timeline...`);
    const seq = ++routeSeq;

    const entries = await sbSelect("ap_timeline_entries", `timeline_slug=eq.${encodeURIComponent(tl.slug)}&order=chrono_order.asc`);
    const hydrated = await hydrateMediaList(entries);
    if (seq !== routeSeq) return;

    const phases = Array.from(new Set(hydrated.map((x) => x._meta.phase).filter(Boolean)));
    let orderMode = "chrono";
    let phaseFilter = "all";
    let typeFilter = "all";

    const renderTimelineList = () => {
      const host = $("#timelineHost");
      if (!host) return;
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
        <div class="timeline-track">
          ${list
            .map((item, idx) => {
              const m = item._meta;
              const statusLabel =
                m.placement_status === "multiverse"
                  ? "Multiverse / Branch"
                  : m.placement_status === "approximate"
                  ? "Approximate Placement"
                  : "Confirmed";
              return `
                <article class="timeline-node" data-id="${esc(item.id)}" data-type="${esc(item._type)}">
                  <div class="timeline-marker">
                    <span class="timeline-num">#${idx + 1}</span>
                    <span class="timeline-year">${esc(String(m.release_year))}</span>
                  </div>
                  <a class="timeline-card" href="watch.html?id=${esc(item.id)}&type=${esc(item._type)}" data-open-modal-id="${esc(item.id)}" data-open-modal-type="${esc(item._type)}">
                    <img class="timeline-poster" loading="lazy" src="${esc(getImgSrc(item.poster_path, "w342"))}" alt="${esc(item._title)}">
                    <div class="timeline-card-body">
                      <div class="timeline-badges">
                        ${m.phase ? `<span class="meta-pill">${esc(m.phase)}</span>` : ""}
                        ${m.era_label ? `<span class="meta-pill">${esc(m.era_label)}</span>` : ""}
                        <span class="meta-pill">${esc(statusLabel)}</span>
                      </div>
                      <h3>${esc(item._title)}</h3>
                      <p class="note">${esc(m.timeline_note || item.overview || "")}</p>
                    </div>
                  </a>
                </article>`;
            })
            .join("")}
        </div>`;
    };

    root.innerHTML = `
      ${renderHero({
        crumbs: [{ label: "Cinematic Timelines", href: "/timelines" }, { label: tl.name }],
        badge: `${tl.universe} Timeline`,
        title: tl.name,
        subtitle: tl.description,
        accent: tl.accent_color,
        backdrop: hydrated[0]?.backdrop_path || ""
      })}
      <div class="disc-container">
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
          ${phases.length > 1
            ? `<div class="disc-pills">
                <button type="button" class="disc-pill is-active" data-tl-phase="all">All Phases</button>
                ${phases.map((p) => `<button type="button" class="disc-pill" data-tl-phase="${esc(p)}">${esc(p)}</button>`).join("")}
              </div>`
            : ""}
        </div>
        <div id="timelineHost"></div>
      </div>`;

    renderTimelineList();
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
    const path = getRoutePath();
    const parts = path.split("/").filter(Boolean);
    const [section, slug] = parts;

    $$("#navTabs [data-discover-link]").forEach((a) => {
      a.classList.toggle("is-active", path.startsWith(a.dataset.discoverLink));
    });

    if (!section || section === "categories") return viewCategories();
    if (section === "platforms") return viewPlatforms(slug);
    if (section === "universes") return viewUniverses(slug);
    if (section === "studios") return viewStudios(slug);
    if (section === "animation") return viewAnimation();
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

  window.addEventListener("popstate", renderRoute);
  renderRoute();
})();
