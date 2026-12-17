/* Road to Doomsday: Exact 1712 ms Intro + 5-Phase Timeline & Lazy Poster Loader */
(() => {
  const INTRO_DURATION_MS = 1712;

  function runIntroSequence() {
    const overlay = $("#rtdIntroOverlay");
    if (!overlay) return;

    if (reducedMotion()) {
      window.setTimeout(() => {
        overlay.hidden = true;
        overlay.remove();
      }, 300);
      return;
    }

    const canvas = $("#rtdParticleCanvas");
    const ctx = canvas?.getContext?.("2d");
    let rafId = 0;

    if (canvas && ctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.scale(dpr, dpr);

      const cx = w / 2;
      const cy = h / 2;
      const particles = Array.from({ length: 180 }, () => {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 78;
        const speed = 2.4 + Math.random() * 8.5;
        return {
          x: cx + Math.cos(angle) * radius,
          y: cy + Math.sin(angle) * radius,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.4 + Math.random() * 3.2,
          alpha: 0.7 + Math.random() * 0.3,
          color: Math.random() > 0.28 ? "#39FF14" : "#008F3D"
        };
      });

      const start = performance.now();
      const burstStart = 1040;

      const tick = (now) => {
        const elapsed = now - start;
        if (elapsed >= INTRO_DURATION_MS) {
          ctx.clearRect(0, 0, w, h);
          return;
        }
        ctx.clearRect(0, 0, w, h);

        if (elapsed >= burstStart) {
          const progress = Math.min(1, (elapsed - burstStart) / (INTRO_DURATION_MS - burstStart));
          for (const p of particles) {
            p.x += p.vx * (1 + progress * 1.4);
            p.y += p.vy * (1 + progress * 1.4);
            const a = p.alpha * (1 - progress);
            if (a <= 0.02) continue;
            ctx.globalAlpha = a;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.size, p.size);
          }
          ctx.globalAlpha = 1;
        }
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    window.setTimeout(() => {
      if (rafId) window.cancelAnimationFrame(rafId);
      overlay.hidden = true;
      overlay.remove();
    }, INTRO_DURATION_MS);
  }

  function cleanSearchTitle(title) {
    return String(title || "")
      .replace(/^Side quest:\s*/i, "")
      .replace(/\*/g, "")
      .replace(/\s+Season\s+\d+.*$/i, "")
      .replace(/\s*—.*$/, "")
      .trim();
  }

  function renderTimeline() {
    const phases = typeof ROAD_TO_DOOMSDAY_PHASES !== "undefined" ? ROAD_TO_DOOMSDAY_PHASES : [];
    const nav = $("#rtdPhaseNav");
    const host = $("#rtdTimeline");
    if (!nav || !host) return;

    nav.innerHTML = phases
      .map(
        (ph) =>
          `<a class="rtd-phase-pill" href="#${esc(ph.id)}">${esc(ph.badge || `Part ${ph.partNumber}`)}: ${esc(ph.title)}</a>`
      )
      .join("");

    host.innerHTML = phases
      .map(
        (ph) => `
        <section class="rtd-phase-section" id="${esc(ph.id)}">
          <div class="rtd-phase-head">
            <h2><span class="rtd-phase-num">${esc(ph.badge || `Part ${ph.partNumber}`)}</span> ${esc(ph.title)}</h2>
            <span class="note">${ph.items.length} titles</span>
          </div>
          <div class="rtd-grid">
            ${ph.items
              .map((it, idx) => {
                const queryTitle = cleanSearchTitle(it.title);
                const searchHref = `./?q=${encodeURIComponent(queryTitle)}`;
                return `
                  <a class="rtd-card" href="${esc(searchHref)}" data-rtd-query="${esc(queryTitle)}" data-rtd-tv="${it.isTv ? "1" : "0"}" data-rtd-idx="${ph.partNumber}-${idx}">
                    <div class="rtd-poster">
                      <div class="rtd-poster-fallback">${esc(it.title)}</div>
                      ${it.n ? `<span class="rtd-order-chip">#${esc(it.n)}</span>` : ""}
                    </div>
                    <div class="rtd-card-body">
                      <strong class="rtd-card-title">${esc(it.title)}</strong>
                      ${it.year ? `<span class="rtd-card-year">${esc(it.year)}</span>` : ""}
                    </div>
                  </a>`;
              })
              .join("")}
          </div>
        </section>`
      )
      .join("");

    hydratePostersLazily();
  }

  const EXPECTED_RELEASE_YEARS = {
    "loki": "2021",
    "echo": "2024",
    "hawkeye": "2021",
    "what if...?": "2021",
    "wandavision": "2021",
    "moon knight": "2022",
    "ms. marvel": "2022",
    "she-hulk: attorney at law": "2022",
    "secret invasion": "2023",
    "agatha all along": "2024",
    "the fantastic four: first steps": "2025",
    "thunderbolts": "2025",
    "spider-man": "2002",
    "the defenders": "2017",
    "luke cage": "2016",
    "iron fist": "2017",
    "jessica jones": "2015",
    "the punisher": "2017",
    "agent carter": "2015",
    "agents of s.h.i.e.l.d.": "2013"
  };

  function pickBestTmdbMatch(list, rawQuery, preferTv, isClassicDaredevil) {
    if (!list.length) return null;
    const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const targetNorm = norm(isClassicDaredevil ? "Marvel's Daredevil" : rawQuery);
    const expectedYear = isClassicDaredevil ? "2015" : EXPECTED_RELEASE_YEARS[rawQuery.toLowerCase()];

    let best = null;
    let bestScore = -1e9;

    for (const item of list) {
      const title = item.name || item.title || "";
      if (isClassicDaredevil && /born again/i.test(title)) continue;
      const itemNorm = norm(title);
      const dateStr = item.first_air_date || item.release_date || "";

      let score = 0;
      if (itemNorm === targetNorm) score += 60;
      else if (itemNorm.includes(targetNorm) || targetNorm.includes(itemNorm)) score += 25;
      if (item.original_language === "en") score += 25;
      if (expectedYear && dateStr.startsWith(expectedYear)) score += 45;
      if (preferTv && item.media_type === "tv") score += 15;
      if (!preferTv && item.media_type === "movie") score += 15;
      score += Math.min(20, Math.log10((item.popularity || 1) + 1) * 6);

      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }
    return best || list[0];
  }

  window._rtdPickBest = pickBestTmdbMatch;

  function hydratePostersLazily() {
    const cards = $$(".rtd-card[data-rtd-query]");
    if (!cards.length) return;

    const queue = [];
    let active = 0;
    const MAX_CONCURRENT = 4;

    const processNext = async () => {
      if (active >= MAX_CONCURRENT || !queue.length) return;
      const cardEl = queue.shift();
      active += 1;
      try {
        const rawQuery = cardEl.dataset.rtdQuery;
        const preferTv = cardEl.dataset.rtdTv === "1";
        const fullTitle = cardEl.querySelector(".rtd-card-title")?.textContent || rawQuery;
        const seasonMatch = fullTitle.match(/Season\s+(\d+)/i);
        const seasonNum = seasonMatch ? Number(seasonMatch[1]) : 1;

        const isClassicDaredevil = rawQuery.toLowerCase() === "daredevil";
        const query = isClassicDaredevil ? "Marvel's Daredevil" : rawQuery;
        const endpoint = (preferTv || isClassicDaredevil) ? "/search/tv" : "/search/movie";
        const d = await tmdb(endpoint, { query, include_adult: false, page: 1 });
        let list = (d.results || [])
          .map((x) => ({ ...x, media_type: (preferTv || isClassicDaredevil) ? "tv" : "movie" }))
          .filter((x) => x.poster_path);

        if (!list.length && rawQuery.toLowerCase().startsWith("marvel one-shot:")) {
          const shortQ = rawQuery.replace(/^Marvel One-Shot:\s*/i, "").trim();
          const d2 = await tmdb("/search/movie", { query: shortQ, include_adult: false, page: 1 });
          list = (d2.results || []).map((x) => ({ ...x, media_type: "movie" })).filter((x) => x.poster_path);
        }

        const picked = pickBestTmdbMatch(list, rawQuery, preferTv, isClassicDaredevil);

        if (picked) {
          const posterBox = cardEl.querySelector(".rtd-poster");
          const fallback = posterBox?.querySelector(".rtd-poster-fallback");
          if (posterBox) {
            const img = document.createElement("img");
            img.loading = "lazy";
            img.decoding = "async";
            img.src = `${IMG}w342${picked.poster_path}`;
            img.alt = fullTitle;
            if (fallback) fallback.replaceWith(img);
            else posterBox.prepend(img);
          }
          cardEl.href = getWatchUrl(picked.id, picked.media_type, seasonNum > 1 ? { season: seasonNum, episode: 1 } : {});
          cardEl.setAttribute("data-title", picked.title || picked.name || query);
        }
      } catch {
      } finally {
        active -= 1;
        processNext();
      }
    };

    const enqueue = (el) => {
      if (el.dataset.rtdLoaded) return;
      el.dataset.rtdLoaded = "1";
      queue.push(el);
      processNext();
    };

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            io.unobserve(entry.target);
            enqueue(entry.target);
          }
        },
        { rootMargin: "240px 0px" }
      );
      cards.forEach((c) => io.observe(c));
    } else {
      cards.slice(0, 24).forEach(enqueue);
    }
  }

  function startDoomsdayCountdown() {
    const daysEl = $("#cdDays");
    const hoursEl = $("#cdHours");
    const minsEl = $("#cdMins");
    const secsEl = $("#cdSecs");
    const host = $("#rtdCountdown");
    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    const targetMs = new Date("2026-12-18T00:00:00").getTime();
    const pad2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

    const update = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        if (host) {
          host.classList.add("is-in-theaters");
          host.innerHTML = `
            <a class="card rtd-doomsday-feature-card" href="watch.html?id=1003596&amp;type=movie&amp;doom=1" aria-label="Watch Avengers: Doomsday">
              <div class="card-frame">
                <div class="card-media">
                  <div class="card-poster">
                    <img src="assets/dr-doom-poster.jpg" alt="Avengers: Doomsday" decoding="async" fetchpriority="high">
                    <div class="poster-date"><span class="poster-date-pill">NOW IN THEATERS</span></div>
                    <div class="card-overlay">
                      <span class="card-action primary">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
                        Watch Now
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <span class="t">Avengers: Doomsday</span>
              <span class="sub">2026 · God Emperor Doom</span>
            </a>`;
        }
        return false;
      }
      const totalSecs = Math.floor(diff / 1000);
      const days = Math.floor(totalSecs / 86400);
      const hours = Math.floor((totalSecs % 86400) / 3600);
      const mins = Math.floor((totalSecs % 3600) / 60);
      const secs = totalSecs % 60;
      daysEl.textContent = String(days);
      hoursEl.textContent = pad2(hours);
      minsEl.textContent = pad2(mins);
      secsEl.textContent = pad2(secs);
      return true;
    };

    if (update()) {
      const timerId = window.setInterval(() => {
        if (!update()) window.clearInterval(timerId);
      }, 1000);
    }
  }

  $("#searchForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#q")?.value.trim();
    if (q) window.location.href = `./?q=${encodeURIComponent(q)}`;
  });

  startDoomsdayCountdown();
  renderTimeline();
  runIntroSequence();
})();
