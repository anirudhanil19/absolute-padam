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

const ROW_ICONS = {
  trending: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  popular: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  "coming-soon": '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01"/>',
  "top10-movies": '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  "top10-tv": '<rect x="2" y="7" width="20" height="15" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/>',
  "more-like": '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m10 9 5 3-5 3V9z"/>',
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

function getLanguageName(code) {
  if (!code) return "";
  if (LANGUAGES[code]) return LANGUAGES[code].label;
  try {
    return langDisplay ? langDisplay.of(code) : code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

const apiCache = new Map();
(() => {
  // Ad-popup & unwanted redirect shield
  const nativeOpen = typeof window.open === "function" ? window.open.bind(window) : null;
  if (nativeOpen) {
    window.open = function (url, target, features) {
      try {
        const parsed = new URL(String(url || ""), window.location.href);
        if (parsed.origin === window.location.origin) {
          return nativeOpen(url, target, features);
        }
      } catch {}
      // Auto-close / block third-party ad popups and redirects
      return null;
    };
  }
})();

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

function formatRuntime(mins) {
  if (!mins || !Number.isFinite(mins)) return "";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h ${m}m` : `${h}h`;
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

function getImgSrc(path, size = "w342") {
  const s = String(path || "");
  if (!s) return "";
  return /^https?:\/\/|^(\.?\/?assets\/|data:)/i.test(s) ? s : `${IMG}${size}${s}`;
}

function getWatchUrl(id, type = "movie", options = {}) {
  const params = new URLSearchParams();
  const safeType = type === "tv" ? "tv" : type === "anime" ? "anime" : "movie";
  params.set("type", safeType);
  params.set("id", String(id));
  if (safeType === "tv" && options.season) params.set("season", String(options.season));
  if ((safeType === "tv" || safeType === "anime") && options.episode) params.set("episode", String(options.episode));
  if (options.trailer) params.set("trailer", "1");
  if (options.player === "cinelite" || options.player === "nexplay") params.set("player", options.player);
  if (Number.isFinite(Number(options.resumeSeconds)) && Number(options.resumeSeconds) > 0) {
    params.set("t", String(Number(options.resumeSeconds)));
  }
  return `watch.html?${params.toString()}`;
}

function pickBestLogo(logos, item = {}, prefLang = "en") {
  if (!Array.isArray(logos) || !logos.length) return "";
  const pref = prefLang && prefLang !== "all" ? prefLang : "en";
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

function buildCard(item, options = {}) {
  if (!item.poster_path) return "";
  const rank = options.rank || 0;
  const showTypeBadge = Boolean(options.showTypeBadge && !options.hideTypeBadge);
  const typeLabel = item._type === "tv" ? "TV" : item._type === "anime" ? "Anime" : "Movie";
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
  const thanosClass = String(item.id) === "299536" || /^avengers:\s*infinity war$/i.test(String(item._title || "")) ? "is-thanos-card" : "";
  const rankMarkup = rank ? `<span class="rank-num" aria-hidden="true">${rank}</span>` : "";
  const watchHref = esc(getWatchUrl(item.id, item._type));
  const trailerControl = options.trailerAsLink
    ? `<a class="card-action secondary" href="${esc(getWatchUrl(item.id, item._type, { trailer: true }))}" data-action="trailer" data-id="${item.id}" data-type="${item._type}">Watch Trailer</a>`
    : `<button type="button" class="card-action secondary" data-action="trailer" data-id="${item.id}" data-type="${item._type}">Watch Trailer</button>`;

  return `
    <div class="card ${formattedDate ? "has-release-date" : ""} ${rankClass} ${thanosClass}" data-id="${item.id}" data-type="${item._type}" data-title="${esc(item._title)}" tabindex="0" role="button" aria-label="${esc(rank ? `#${rank} ${item._title}` : item._title)}">
      <div class="card-frame">
        ${rankMarkup}
        <div class="card-media">
          <div class="card-poster">
            <img loading="lazy" decoding="async" src="${esc(getImgSrc(item.poster_path, "w342"))}" alt="${esc(item._title)}">
            ${rating}
            ${releaseBadge}
            <div class="card-overlay">
              <a class="card-action primary" href="${watchHref}" data-action="watch" data-id="${item.id}" data-type="${item._type}" data-title="${esc(item._title)}">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
                Watch Now
              </a>
              ${trailerControl}
            </div>
          </div>
        </div>
      </div>
      <span class="t">${esc(item._title)}</span>
      ${subParts.length ? `<span class="sub">${esc(subParts.join(" · "))}</span>` : ""}
    </div>`;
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

function setupRowScrollers(root = document) {
  $$(".scroller", root).forEach((scroller) => {
    updateRowArrows(scroller);
    if (!scroller.dataset.scrollBound) {
      scroller.addEventListener("scroll", () => updateRowArrows(scroller), { passive: true });
      scroller.dataset.scrollBound = "1";
    }
  });
}

function bindRowArrowClicks(root = document) {
  root.addEventListener("click", (e) => {
    const rowScrollBtn = e.target.closest("[data-row-scroll]");
    if (!rowScrollBtn) return;
    const scroller = rowScrollBtn.closest(".row-track")?.querySelector(".scroller");
    if (!scroller) return;
    const dir = Number(rowScrollBtn.dataset.rowScroll);
    scroller.scrollBy({
      left: dir * Math.max(300, scroller.clientWidth * 0.78),
      behavior: reducedMotion() ? "auto" : "smooth"
    });
  });
}

function bindNavbarScroll() {
  const navbar = $("#navbar");
  if (!navbar) return;
  let isScrolled = false;
  window.addEventListener("scroll", () => {
    const nextScrolled = window.scrollY > 18;
    if (nextScrolled !== isScrolled) {
      isScrolled = nextScrolled;
      navbar.classList.toggle("scrolled", isScrolled);
    }
  }, { passive: true });
}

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

/* NextStream Resolution & Shared Player Utilities */
function getNextStreamServers() {
  const ns = CONFIG.NEXTSTREAM || {};
  if (Array.isArray(ns.SOURCES) && ns.SOURCES.length) return ns.SOURCES;
  if (ns.API_BASE || ns.MOVIE_URL || ns.TV_URL) {
    return [{ name: "Player", apiBase: ns.API_BASE, apiKey: ns.API_KEY, movie: ns.MOVIE_URL, tv: ns.TV_URL }];
  }
  return [{ name: "Player Primary" }, { name: "Player Backup" }];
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

function getFullscreenElement() {
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement ||
    null
  );
}

function exitAnyFullscreen(cssHost) {
  cssHost?.classList.remove("is-css-fullscreen");
  document.body.classList.remove("lock-fs");
  if (document.exitFullscreen && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else if (document.webkitExitFullscreen && document.webkitFullscreenElement) document.webkitExitFullscreen();
  else if (document.mozCancelFullScreen && document.mozFullScreenElement) document.mozCancelFullScreen();
  else if (document.msExitFullscreen && document.msFullscreenElement) document.msExitFullscreen();
}

let glitchToastTimer = 0;
let glitchExitTimer = 0;
let glitchBurstTimer = 0;

function showGlitchToast(message = "SORRY CONTENT ILLA") {
  const finalText = String(message || "SORRY CONTENT ILLA");
  let backdrop = $("#svGlitchBackdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "svGlitchBackdrop";
    backdrop.className = "sv-glitch-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.hidden = true;
    document.body.append(backdrop);
  }

  let toast = $("#noContentToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "noContentToast";
    toast.className = "no-content-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "assertive");
    toast.innerHTML = `
      <div class="sv-ghost is-cyan" aria-hidden="true"></div>
      <div class="sv-ghost is-magenta" aria-hidden="true"></div>
      <div class="sv-ghost is-red" aria-hidden="true"></div>
      <div class="sv-card">
        <div class="sv-halftone" aria-hidden="true"></div>
        <div class="sv-slice s1" aria-hidden="true"></div>
        <div class="sv-slice s2" aria-hidden="true"></div>
        <div class="sv-slice s3" aria-hidden="true"></div>
        <div class="sv-text-wrap" data-text="${esc(finalText)}">
          <span class="sv-chars"></span>
        </div>
        <div class="sv-sub">Signal lost across realities · Try another title or source</div>
      </div>`;
    document.body.append(toast);
  }

  const textWrap = toast.querySelector(".sv-text-wrap");
  const charsHost = toast.querySelector(".sv-chars");
  if (textWrap) textWrap.setAttribute("data-text", finalText);

  if (charsHost) {
    charsHost.innerHTML = Array.from(finalText)
      .map((ch, idx) =>
        ch === " "
          ? `<span class="sv-space" aria-hidden="true">&nbsp;</span>`
          : `<span class="sv-char" style="--ci:${idx}" data-ch="${esc(ch)}">${esc(ch)}</span>`
      )
      .join("");
  }

  window.clearTimeout(glitchToastTimer);
  window.clearTimeout(glitchExitTimer);
  window.clearInterval(glitchBurstTimer);

  backdrop.classList.remove("is-entering", "is-exiting");
  toast.classList.remove("is-entering", "is-stable", "is-exiting", "is-visible");
  backdrop.hidden = false;
  toast.hidden = false;
  void toast.offsetWidth;

  backdrop.classList.add("is-entering");
  toast.classList.add("is-visible", "is-entering");

  const charEls = charsHost ? Array.from(charsHost.querySelectorAll(".sv-char")) : [];
  if (!reducedMotion() && charEls.length) {
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@$%&";
    let tick = 0;
    const totalTicks = 13;
    glitchBurstTimer = window.setInterval(() => {
      tick += 1;
      const progress = tick / totalTicks;
      const lockedCount = Math.floor(progress * charEls.length);

      for (let i = 0; i < charEls.length; i += 1) {
        const el = charEls[i];
        const orig = el.dataset.ch || "";
        if (i < lockedCount || tick >= totalTicks) {
          el.textContent = orig;
          el.style.transform = "";
          el.style.color = "";
          el.style.opacity = "";
          continue;
        }
        const jumpX = ((i * 13 + tick * 7) % 11) - 5;
        const jumpY = ((i * 5 + tick * 9) % 7) - 3;
        el.textContent = tick < 9 && (i + tick) % 3 === 0 ? glyphs[(i * 7 + tick * 17) % glyphs.length] : orig;
        el.style.transform = `translate3d(${jumpX}px, ${jumpY}px, 0)`;
        el.style.color = tick % 3 === 0 ? "#00f0ff" : tick % 3 === 1 ? "#ff1e8a" : "#e50914";
        el.style.opacity = tick % 4 === 0 ? "0.72" : "1";
      }

      if (tick >= totalTicks) {
        window.clearInterval(glitchBurstTimer);
        glitchBurstTimer = 0;
      }
    }, 52);
  }

  // After 850ms reconstruction completes -> crisp stable display
  glitchToastTimer = window.setTimeout(() => {
    window.clearInterval(glitchBurstTimer);
    glitchBurstTimer = 0;
    for (const el of charEls) {
      el.textContent = el.dataset.ch || "";
      el.style.transform = "";
      el.style.color = "";
      el.style.opacity = "";
    }
    backdrop.classList.remove("is-entering");
    toast.classList.remove("is-entering");
    toast.classList.add("is-stable");

    // Hold readable, then trigger dimensional exit
    glitchToastTimer = window.setTimeout(() => {
      backdrop.classList.add("is-exiting");
      toast.classList.remove("is-stable");
      toast.classList.add("is-exiting");

      glitchExitTimer = window.setTimeout(() => {
        backdrop.classList.remove("is-exiting");
        backdrop.hidden = true;
        toast.classList.remove("is-visible", "is-exiting");
        toast.hidden = true;
      }, reducedMotion() ? 40 : 380);
    }, reducedMotion() ? 1600 : 1950);
  }, reducedMotion() ? 20 : 850);
}

(() => {
  const isWatchPage = window.location.pathname.endsWith("/watch.html");
  let isClosing = false;
  let seqTimer = 0;
  let clackTimer = 0;
  let revealTimer = 0;

  function safeSessionGet(key) {
    try { return window.sessionStorage.getItem(key); } catch { return null; }
  }
  function safeSessionSet(key, val) {
    try { window.sessionStorage.setItem(key, val); } catch {}
  }
  function safeSessionRemove(key) {
    try { window.sessionStorage.removeItem(key); } catch {}
  }

  function playSlateClackSound() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ac = new Ctx();
      const dur = 0.055;
      const sampleCount = Math.floor(ac.sampleRate * dur);
      const buffer = ac.createBuffer(1, sampleCount, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.exp((-i / sampleCount) * 8);
      }
      const noise = ac.createBufferSource();
      noise.buffer = buffer;

      const filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1450;
      filter.Q.value = 1.6;

      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.14, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      noise.start();
      noise.onended = () => {
        if (ac.state !== "closed") ac.close().catch(() => {});
      };
    } catch {
      // Audio playback blocked or unsupported; continue silent visual transition
    }
  }

  function extractTitleFromElement(el) {
    if (!el) return "";
    const dataTitle = el.dataset?.title || el.getAttribute?.("data-title");
    if (dataTitle) return dataTitle.trim();
    const card = el.closest?.(".card");
    const cardTitle = card?.dataset?.title || card?.querySelector?.(".t")?.textContent?.trim();
    if (cardTitle) return cardTitle;
    const modal = el.closest?.(".modal");
    const modalTitle = modal?.querySelector?.("h2, .modal-title")?.textContent?.trim();
    if (modalTitle) return modalTitle;
    const hero = el.closest?.(".hero");
    const heroTitle = hero?.querySelector?.(".hero-logo")?.getAttribute?.("alt") || hero?.querySelector?.("h1")?.textContent?.trim();
    if (heroTitle) return heroTitle;
    return "";
  }

  function getOverlay() {
    let overlay = $("#clapperTransition");
    if (overlay) return overlay;

    overlay = document.createElement("div");
    overlay.id = "clapperTransition";
    overlay.className = "clapper-transition";
    overlay.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
    overlay.innerHTML = `
      <div class="clapper-shade"></div>
      <div class="clapper-ambient" aria-hidden="true"></div>
      <div class="clapperboard">
        <div class="clapperboard-top"></div>
        <div class="clapperboard-body">
          <div class="clapperboard-brand">
            <img class="clapperboard-wolf" src="assets/wolf-logo.png" alt="">
            <span class="clapperboard-wordmark">
              <span class="clapperboard-en">ABSOLUTE</span>
              <span class="clapperboard-ml" lang="ml">പടം</span>
            </span>
          </div>
          <div class="clapperboard-title-box">
            <span class="clapperboard-title-label">PRESENTS</span>
            <div class="clapperboard-title" id="clapperMovieTitle">FEATURE PRESENTATION</div>
          </div>
          <div class="clapperboard-meta">
            <span><b>SCENE</b>01</span>
            <span><b>TAKE</b>01</span>
            <span><b>ROLL</b>AP</span>
          </div>
          <div class="clapperboard-footer"><span>ABSOLUTE PADAM STUDIOS</span><i></i><span>CAMERA ROLLING</span></div>
        </div>
      </div>`;
    document.body.append(overlay);
    return overlay;
  }

  function resetClapperOverlay() {
    isClosing = false;
    window.clearTimeout(seqTimer);
    window.clearTimeout(clackTimer);
    const overlay = $("#clapperTransition");
    if (overlay) {
      overlay.hidden = true;
      overlay.classList.remove("is-closing", "is-opening", "is-sequence", "is-quick");
    }
    $("#clapperRevealShade")?.remove();
    document.body.classList.remove("is-clap-reveal");
  }

  function closeWithClapperboard(onComplete, title = "", mode = "full") {
    if (typeof onComplete !== "function") return;
    if (isClosing) return;
    isClosing = true;
    window.clearTimeout(seqTimer);
    window.clearTimeout(clackTimer);
    window.clearTimeout(revealTimer);

    const resolvedTitle = String(title || "").trim() || "FEATURE PRESENTATION";
    safeSessionSet("ap_clap_reveal", "1");

    if (reducedMotion()) {
      seqTimer = window.setTimeout(onComplete, 50);
      return;
    }

    const overlay = getOverlay();
    const titleEl = overlay.querySelector("#clapperMovieTitle");
    if (titleEl) titleEl.textContent = resolvedTitle;

    overlay.classList.remove("is-opening", "is-closing", "is-sequence", "is-quick");
    overlay.hidden = false;
    void overlay.offsetWidth;

    const duration = mode === "quick" ? 420 : 2700;
    const animClass = mode === "quick" ? "is-quick" : "is-sequence";
    overlay.classList.add(animClass);

    if (mode !== "quick") {
      clackTimer = window.setTimeout(playSlateClackSound, 2140);
    }

    seqTimer = window.setTimeout(() => {
      onComplete();
    }, duration);
  }

  window.closeWithClapperboard = closeWithClapperboard;

  let isSnapping = false;
  function triggerThanosSnap(targetEl, onComplete) {
    if (typeof onComplete !== "function") return;
    if (isSnapping || isClosing) return;
    isSnapping = true;
    safeSessionRemove("ap_clap_reveal");

    const cardEl = targetEl?.closest?.(".card") || targetEl;
    if (reducedMotion() || !cardEl || typeof cardEl.getBoundingClientRect !== "function") {
      if (cardEl) cardEl.classList.add("is-snapping-away");
      window.setTimeout(onComplete, 320);
      return;
    }

    const rect = cardEl.getBoundingClientRect();
    cardEl.classList.add("is-snapping-away");

    const canvas = document.createElement("canvas");
    canvas.className = "thanos-dust-canvas";
    canvas.setAttribute("aria-hidden", "true");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    document.body.append(canvas);

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(dpr, dpr);
      const colors = ["#d4a259", "#f59e0b", "#a855f7", "#7c6b58", "#fde68a", "#52525b"];
      const count = 260;
      const particles = Array.from({ length: count }, (_, idx) => {
        const px = rect.left + Math.random() * rect.width;
        const py = rect.top + Math.random() * rect.height;
        const nx = (px - rect.left) / Math.max(1, rect.width);
        return {
          x: px,
          y: py,
          vx: 0.9 + Math.random() * 2.8,
          vy: -0.6 - Math.random() * 2.1,
          size: 1.5 + Math.random() * 3.2,
          delay: (1 - nx) * 950 + (idx % 12) * 35,
          life: 1400 + Math.random() * 900,
          color: colors[idx % colors.length]
        };
      });

      const start = performance.now();
      const total = 3000;
      const tick = (now) => {
        const elapsed = now - start;
        ctx.clearRect(0, 0, vw, vh);
        for (const p of particles) {
          const t = elapsed - p.delay;
          if (t <= 0) continue;
          const prog = Math.min(1, t / p.life);
          if (prog >= 1) continue;
          p.x += p.vx * (1 + prog * 1.3);
          p.y += p.vy * (1 + prog * 0.9) + Math.sin(t * 0.01) * 0.35;
          ctx.globalAlpha = (1 - prog) * 0.92;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
        ctx.globalAlpha = 1;
        if (elapsed < total) {
          window.requestAnimationFrame(tick);
        }
      };
      window.requestAnimationFrame(tick);
    }

    window.setTimeout(() => {
      canvas.remove();
      onComplete();
    }, 3000);
  }

  window.triggerThanosSnap = triggerThanosSnap;

  if (isWatchPage && !reducedMotion() && safeSessionGet("ap_clap_reveal") === "1") {
    safeSessionRemove("ap_clap_reveal");
    document.body.classList.add("is-clap-reveal");
    const reveal = document.createElement("div");
    reveal.id = "clapperRevealShade";
    reveal.className = "clapper-reveal-shade";
    reveal.setAttribute("aria-hidden", "true");
    document.body.append(reveal);
    void reveal.offsetWidth;
    reveal.classList.add("is-fading");
    revealTimer = window.setTimeout(() => {
      reveal.remove();
      document.body.classList.remove("is-clap-reveal");
    }, 420);
  } else {
    safeSessionRemove("ap_clap_reveal");
  }

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) resetClapperOverlay();
  });

  window.addEventListener("pagehide", () => {
    window.clearTimeout(clackTimer);
  });

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (
      !link ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      (link.target && link.target !== "_self") ||
      link.hasAttribute("download")
    ) return;

    let destination;
    try {
      destination = new URL(link.href, window.location.href);
    } catch {
      return;
    }

    const goingToWatch = destination.origin === window.location.origin &&
      destination.pathname.endsWith("/watch.html");
    const leavingWatchPage = isWatchPage && destination.origin === window.location.origin && (
      destination.pathname !== window.location.pathname ||
      destination.search !== window.location.search ||
      destination.hash !== window.location.hash
    );
    if (!goingToWatch && !leavingWatchPage) return;

    event.preventDefault();
    const movieTitle = extractTitleFromElement(link);
    const isInfinityWar = link.closest?.(".is-thanos-card") || destination.searchParams?.get("id") === "299536";
    if (goingToWatch && isInfinityWar) {
      triggerThanosSnap(link, () => window.location.assign(destination.href));
      return;
    }
    const mode = goingToWatch ? "full" : "quick";
    closeWithClapperboard(() => window.location.assign(destination.href), movieTitle, mode);
  });
})();

/* Typeahead / Autocomplete / Predictive Search Autosuggestions (max 6) */
(() => {
  const RECENT_KEY = "ap_recent_searches_v1";
  const MAX_SUGGESTIONS = 6;

  function getRecentSearches() {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveRecentSearch(q) {
    const clean = String(q || "").trim();
    if (clean.length < 2) return;
    const prev = getRecentSearches().filter((x) => x.toLowerCase() !== clean.toLowerCase());
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify([clean, ...prev].slice(0, 12)));
    } catch {}
  }

  function highlightMatch(title, query) {
    const text = String(title || "");
    const q = String(query || "").trim();
    if (!q) return esc(text);
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx < 0) return esc(text);
    return `${esc(text.slice(0, idx))}<mark>${esc(text.slice(idx, idx + q.length))}</mark>${esc(text.slice(idx + q.length))}`;
  }

  function initSearchTypeahead() {
    const form = $("#searchForm");
    const input = $("#q");
    if (!form || !input) return;

    let menu = $("#searchSuggestMenu");
    if (!menu) {
      menu = document.createElement("div");
      menu.id = "searchSuggestMenu";
      menu.className = "search-suggest";
      menu.setAttribute("role", "listbox");
      menu.setAttribute("aria-label", "Search suggestions");
      menu.hidden = true;
      form.append(menu);
    }

    let timer = 0;
    let seq = 0;
    let activeIdx = -1;
    let currentSuggestions = [];

    const closeMenu = () => {
      activeIdx = -1;
      menu.hidden = true;
      input.setAttribute("aria-expanded", "false");
    };

    const setActiveItem = (idx) => {
      const rows = $$(".search-suggest-item", menu);
      if (!rows.length) {
        activeIdx = -1;
        return;
      }
      activeIdx = ((idx % rows.length) + rows.length) % rows.length;
      rows.forEach((row, i) => row.classList.toggle("is-active", i === activeIdx));
    };

    const renderSuggestions = (query, list) => {
      currentSuggestions = list.slice(0, MAX_SUGGESTIONS);
      if (!currentSuggestions.length) {
        closeMenu();
        return;
      }
      activeIdx = -1;
      menu.innerHTML = currentSuggestions
        .map((s, idx) => {
          if (s.kind === "doomsday") {
            return `
              <button type="button" class="search-suggest-item is-doomsday" role="option" data-suggest-idx="${idx}">
                <img class="search-suggest-thumb" src="assets/dr-doom-poster.jpg" alt="">
                <span class="search-suggest-info">
                  <span class="search-suggest-title">${highlightMatch(s.title, query)}</span>
                  <span class="search-suggest-meta">Movie · Dec 17, 2026</span>
                </span>
              </button>`;
          }
          if (s.kind === "recent") {
            return `
              <button type="button" class="search-suggest-item" role="option" data-suggest-idx="${idx}">
                <span class="search-suggest-icon" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
                </span>
                <span class="search-suggest-info">
                  <span class="search-suggest-title">${highlightMatch(s.title, query)}</span>
                  <span class="search-suggest-meta">Recent search</span>
                </span>
              </button>`;
          }
          const thumb = s.poster_path
            ? `<img class="search-suggest-thumb" src="${esc(getImgSrc(s.poster_path, "w92"))}" alt="">`
            : `<span class="search-suggest-icon" aria-hidden="true">▶</span>`;
          const metaParts = [
            s.type === "tv" ? "TV Series" : s.type === "anime" ? "Anime" : "Movie",
            s.year || "",
            s.rating ? `★ ${Number(s.rating).toFixed(1)}` : "",
            s.watched ? "Watched" : ""
          ].filter(Boolean);
          return `
            <button type="button" class="search-suggest-item" role="option" data-suggest-idx="${idx}">
              ${thumb}
              <span class="search-suggest-info">
                <span class="search-suggest-title">${highlightMatch(s.title, query)}</span>
                <span class="search-suggest-meta">${esc(metaParts.join(" · "))}</span>
              </span>
            </button>`;
        })
        .join("");
      menu.hidden = false;
      input.setAttribute("aria-expanded", "true");
    };

    const gatherLocalSuggestions = (q) => {
      const ql = q.toLowerCase();
      const out = [];
      const seen = new Set();

      if (/doom/i.test(ql)) {
        out.push({ kind: "doomsday", title: "Road to Doomsday" });
      }

      // 1. Past watched history from user profile
      const user = window.APAuth?.getCurrentUser?.();
      for (const h of user?.history || []) {
        if (!h?.title || !h.title.toLowerCase().includes(ql)) continue;
        const key = `${h.type}:${h.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          kind: "media",
          id: h.id,
          type: h.type || "movie",
          title: h.title,
          poster_path: h.poster_path || "",
          year: h.year || "",
          watched: true
        });
      }

      // 2. Recent searches
      for (const term of getRecentSearches()) {
        if (!term.toLowerCase().includes(ql)) continue;
        const key = `recent:${term.toLowerCase()}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ kind: "recent", title: term });
      }

      // 3. Visible catalog cards on current page
      document.querySelectorAll(".card[data-id]").forEach((el) => {
        if (out.length >= MAX_SUGGESTIONS) return;
        const title = el.dataset.title || el.querySelector(".t")?.textContent?.trim() || "";
        if (!title || !title.toLowerCase().includes(ql)) return;
        const type = el.dataset.type || "movie";
        const id = el.dataset.id;
        const key = `${type}:${id}`;
        if (seen.has(key)) return;
        seen.add(key);
        const imgSrc = el.querySelector(".card-poster img")?.getAttribute("src") || "";
        const posterPath = imgSrc.includes(IMG + "w342") ? imgSrc.slice((IMG + "w342").length) : "";
        out.push({ kind: "media", id, type, title, poster_path: posterPath });
      });

      return out.slice(0, MAX_SUGGESTIONS);
    };

    const fetchSuggestions = async (raw) => {
      const q = raw.trim();
      if (!q) {
        closeMenu();
        return;
      }
      const mySeq = ++seq;
      const localHits = gatherLocalSuggestions(q);
      if (localHits.length) renderSuggestions(q, localHits);

      try {
        const activeTab = $("#navTabs .tab.is-active")?.dataset?.tab;
        let apiHits = [];
        if (activeTab === "anime" && window.APAnime) {
          const ani = await window.APAnime.searchAnime(q);
          apiHits = ani.slice(0, MAX_SUGGESTIONS).map((a) => ({
            kind: "media",
            id: a.id,
            type: "anime",
            title: a._title,
            poster_path: a.poster_path || "",
            year: a._year || "",
            rating: a.vote_average || 0
          }));
        } else {
          const [tmdbRes, aniRes] = await Promise.allSettled([
            tmdb("/search/multi", { query: q, include_adult: false, page: 1 }),
            window.APAnime ? window.APAnime.searchAnime(q) : Promise.resolve([])
          ]);
          const tmdbHits = tmdbRes.status === "fulfilled"
            ? (tmdbRes.value.results || [])
                .filter((x) => x.media_type === "movie" || x.media_type === "tv")
                .slice(0, MAX_SUGGESTIONS)
                .map((x) => {
                  const norm = normalize(x, x.media_type);
                  return {
                    kind: "media",
                    id: norm.id,
                    type: norm._type,
                    title: norm._title,
                    poster_path: norm.poster_path || "",
                    year: norm._year || "",
                    rating: norm.vote_average || 0
                  };
                })
            : [];
          const aniHits = aniRes.status === "fulfilled"
            ? (aniRes.value || []).slice(0, 2).map((a) => ({
                kind: "media",
                id: a.id,
                type: "anime",
                title: a._title,
                poster_path: a.poster_path || "",
                year: a._year || "",
                rating: a.vote_average || 0
              }))
            : [];
          apiHits = [...tmdbHits.slice(0, 4), ...aniHits, ...tmdbHits.slice(4)];
        }
        if (mySeq !== seq) return;

        const merged = [];
        const seen = new Set();
        for (const item of [...localHits, ...apiHits]) {
          const key = item.kind === "recent" ? `recent:${item.title.toLowerCase()}` : `${item.type}:${item.id}`;
          if (seen.has(key)) continue;
          seen.add(key);
          merged.push(item);
          if (merged.length >= MAX_SUGGESTIONS) break;
        }
        renderSuggestions(q, merged);
      } catch {
        if (mySeq !== seq) return;
        if (!localHits.length) closeMenu();
      }
    };

    const selectSuggestion = (item) => {
      if (!item) return;
      saveRecentSearch(item.title);
      closeMenu();
      if (item.kind === "doomsday") {
        window.location.assign("road-to-doomsday.html");
        return;
      }
      if (item.kind === "recent") {
        input.value = item.title;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        return;
      }
      const watchUrl = getWatchUrl(item.id, item.type || "movie");
      if (typeof window.closeWithClapperboard === "function") {
        window.closeWithClapperboard(() => window.location.assign(watchUrl), item.title, "full");
      } else {
        window.location.assign(watchUrl);
      }
    };

    let backdrop = $("#searchOverlayBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "searchOverlayBackdrop";
      backdrop.className = "search-overlay-backdrop";
      backdrop.setAttribute("aria-hidden", "true");
      backdrop.hidden = true;
      document.body.appendChild(backdrop);
    }

    let overlayClose = $("#searchOverlayClose");
    if (!overlayClose) {
      overlayClose = document.createElement("button");
      overlayClose.type = "button";
      overlayClose.id = "searchOverlayClose";
      overlayClose.className = "search-overlay-close";
      overlayClose.setAttribute("aria-label", "Close search");
      overlayClose.innerHTML = "&times;";
      overlayClose.hidden = true;
      form.appendChild(overlayClose);
    }

    const isMobileViewport = () =>
      typeof window.matchMedia === "function" && window.matchMedia("(max-width: 720px)").matches;

    const openSearchOverlay = () => {
      if (!isMobileViewport()) return;
      document.documentElement.classList.add("is-search-overlay-open");
      document.body.classList.add("is-search-overlay-open", "lock");
      backdrop.hidden = false;
      overlayClose.hidden = false;
      requestAnimationFrame(() => {
        backdrop.classList.add("is-visible");
        form.classList.add("is-overlay-expanded");
      });
      if (input.value.trim()) {
        fetchSuggestions(input.value.trim());
      }
    };

    const closeSearchOverlay = () => {
      document.documentElement.classList.remove("is-search-overlay-open");
      document.body.classList.remove("is-search-overlay-open", "lock");
      backdrop.classList.remove("is-visible");
      form.classList.remove("is-overlay-expanded");
      backdrop.hidden = true;
      overlayClose.hidden = true;
      closeMenu();
    };

    form.addEventListener("click", (e) => {
      if (e.target.closest("#searchOverlayClose") || e.target.closest("#clearSearch") || e.target.closest("#searchSuggestMenu")) return;
      if (isMobileViewport() && !document.body.classList.contains("is-search-overlay-open")) {
        openSearchOverlay();
        input.focus();
      }
    });

    overlayClose.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeSearchOverlay();
      input.blur();
    });

    backdrop.addEventListener("click", () => {
      closeSearchOverlay();
      input.blur();
    });

    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-controls", "searchSuggestMenu");
    input.setAttribute("aria-expanded", "false");

    input.addEventListener("input", () => {
      window.clearTimeout(timer);
      const val = input.value.trim();
      if (!val) {
        closeMenu();
        return;
      }
      timer = window.setTimeout(() => fetchSuggestions(val), 140);
    });

    input.addEventListener("focus", () => {
      if (isMobileViewport()) {
        openSearchOverlay();
      }
      if (input.value.trim() && currentSuggestions.length) {
        menu.hidden = false;
        input.setAttribute("aria-expanded", "true");
      }
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeSearchOverlay();
        input.blur();
        return;
      }
      if (menu.hidden) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveItem(activeIdx + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveItem(activeIdx - 1);
      } else if (e.key === "Tab" && currentSuggestions.length) {
        const chosen = currentSuggestions[activeIdx >= 0 ? activeIdx : 0];
        if (chosen?.title) {
          input.value = chosen.title;
          closeMenu();
        }
      } else if (e.key === "Enter" && activeIdx >= 0 && currentSuggestions[activeIdx]) {
        e.preventDefault();
        closeSearchOverlay();
        selectSuggestion(currentSuggestions[activeIdx]);
      }
    });

    form.addEventListener("submit", () => {
      saveRecentSearch(input.value);
      closeSearchOverlay();
    });

    menu.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-suggest-idx]");
      if (!btn) return;
      const item = currentSuggestions[Number(btn.dataset.suggestIdx)];
      closeSearchOverlay();
      selectSuggestion(item);
    });

    let activeSearchAnim = null;
    const setMobileSearchOpen = (open) => {
      const nav = form.closest(".nav");
      if (window.innerWidth > 720) {
        form.classList.toggle("is-mobile-open", open);
        nav?.classList.toggle("is-mobile-search-open", open);
        return;
      }
      if (open === form.classList.contains("is-mobile-open")) return;
      if (activeSearchAnim) {
        activeSearchAnim.cancel();
        activeSearchAnim = null;
      }

      if (open) {
        const btnRect = form.getBoundingClientRect();
        form.classList.add("is-mobile-open");
        nav?.classList.add("is-mobile-search-open");
        const openRect = form.getBoundingClientRect();
        const originX = (btnRect.left + btnRect.width / 2) - openRect.left;
        const sx = Math.max(0.08, btnRect.width / Math.max(1, openRect.width));
        const sy = Math.max(0.5, btnRect.height / Math.max(1, openRect.height));
        form.style.transformOrigin = `${originX}px center`;
        activeSearchAnim = form.animate(
          [
            { transform: `scale(${sx}, ${sy})`, opacity: 0.85 },
            { transform: "scale(1.015, 1.02)", opacity: 1, offset: 0.72 },
            { transform: "scale(1, 1)", opacity: 1 }
          ],
          { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
        activeSearchAnim.onfinish = () => {
          activeSearchAnim = null;
          form.style.transformOrigin = "";
        };
      } else {
        const openRect = form.getBoundingClientRect();
        form.classList.remove("is-mobile-open");
        nav?.classList.remove("is-mobile-search-open");
        const btnRect = form.getBoundingClientRect();
        form.classList.add("is-mobile-open");
        nav?.classList.add("is-mobile-search-open");
        const originX = (btnRect.left + btnRect.width / 2) - openRect.left;
        const sx = Math.max(0.08, btnRect.width / Math.max(1, openRect.width));
        const sy = Math.max(0.5, btnRect.height / Math.max(1, openRect.height));
        form.style.transformOrigin = `${originX}px center`;
        activeSearchAnim = form.animate(
          [
            { transform: "scale(1, 1)", opacity: 1 },
            { transform: `scale(${sx}, ${sy})`, opacity: 0.85 }
          ],
          { duration: 260, easing: "cubic-bezier(0.32, 0, 0.24, 1)", fill: "forwards" }
        );
        activeSearchAnim.onfinish = () => {
          activeSearchAnim?.cancel();
          activeSearchAnim = null;
          form.style.transformOrigin = "";
          form.classList.remove("is-mobile-open");
          nav?.classList.remove("is-mobile-search-open");
        };
      }
    };

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#searchForm")) {
        closeMenu();
        setMobileSearchOpen(false);
      }
    });

    form.addEventListener("click", (e) => {
      if (window.innerWidth <= 720 && !form.classList.contains("is-mobile-open")) {
        e.preventDefault();
        setMobileSearchOpen(true);
        window.setTimeout(() => input.focus(), 60);
      }
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        setMobileSearchOpen(false);
        input.blur();
      }
    });
  }

  initSearchTypeahead();
})();

/* User Playback & Look Settings */
(() => {
  const SETTINGS_KEY = "ap_settings_v1";
  const DEFAULT_ACCENT_HEX = "#ff1728";
  const LEGACY_ACCENT_MAP = {
    red: "#ff1728",
    violet: "#8b5cf6",
    indigo: "#6366f1",
    rose: "#f43f8c",
    cyan: "#06b6d4",
    emerald: "#10b981",
    amber: "#f59e0b",
    blue: "#2583ff",
    lime: "#84cc16"
  };

  function resolveAccentHex(value) {
    const raw = String(value || "").trim().toLowerCase();
    if (/^#[0-9a-f]{6}$/.test(raw)) return raw;
    if (LEGACY_ACCENT_MAP[raw]) return LEGACY_ACCENT_MAP[raw];
    return DEFAULT_ACCENT_HEX;
  }

  function deriveAccentPalette(value) {
    const hex = resolveAccentHex(value);
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
    const mix = (c, target, t) => c + (target - c) * t;
    const bright = `#${toHex(mix(r, 255, 0.24))}${toHex(mix(g, 255, 0.24))}${toHex(mix(b, 255, 0.24))}`;
    const deep = `#${toHex(mix(r, 0, 0.28))}${toHex(mix(g, 0, 0.28))}${toHex(mix(b, 0, 0.28))}`;
    return {
      hex,
      label: hex === DEFAULT_ACCENT_HEX ? "Neon Red" : hex.toUpperCase(),
      accent: hex,
      bright,
      deep,
      soft: `rgba(${r}, ${g}, ${b}, 0.16)`,
      glow: `rgba(${r}, ${g}, ${b}, 0.46)`
    };
  }

  const DEFAULTS = {
    autoPlayNext: true,
    autoSwitchServers: true,
    startPlayingRightAway: true,
    resumePlayback: true,
    theaterLightsOff: false,
    seekStepSeconds: 10,
    countdownSeconds: 10,
    preferredServer: "auto",
    defaultAnimeAudio: "sub",
    subtitleLanguage: "English",
    accentColor: DEFAULT_ACCENT_HEX,
    animations: true,
    compactDensity: false,
    showCardRatings: true,
    showCardYears: true,
    saveWatchHistory: true,
    syncPlaybackProgress: true
  };

  function getSettings() {
    try {
      const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
      return { ...DEFAULTS, ...(raw && typeof raw === "object" ? raw : {}) };
    } catch {
      return { ...DEFAULTS };
    }
  }

  function ensureWordmarkFilter(hexColor, isDefaultRed) {
    if (isDefaultRed || !document.body) return "none";
    const rgb = (hexColor || "#ff1728").match(/[\da-f]{2}/gi);
    if (!rgb || rgb.length < 3) return "none";
    const ra = Math.min(1, (parseInt(rgb[0], 16) / 255) * 1.12);
    const ga = Math.min(1, (parseInt(rgb[1], 16) / 255) * 1.12);
    const ba = Math.min(1, (parseInt(rgb[2], 16) / 255) * 1.12);
    const matrix = [
      ra.toFixed(4), (1 - ra).toFixed(4), "0 0 0",
      ga.toFixed(4), (1 - ga).toFixed(4), "0 0 0",
      ba.toFixed(4), (1 - ba).toFixed(4), "0 0 0",
      "0 0 0 1 0"
    ].join(" ");
    let svg = document.getElementById("apWordmarkFilterSvg");
    if (!svg) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.id = "apWordmarkFilterSvg";
      svg.setAttribute("width", "0");
      svg.setAttribute("height", "0");
      svg.setAttribute("aria-hidden", "true");
      svg.style.cssText = "position:absolute;width:0;height:0;pointer-events:none;overflow:hidden";
      svg.innerHTML = `<defs><filter id="apWordmarkFilter" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${matrix}"/></filter></defs>`;
      document.body.appendChild(svg);
    } else {
      const fe = svg.querySelector("feColorMatrix");
      if (fe) fe.setAttribute("values", matrix);
    }
    return "url(#apWordmarkFilter)";
  }

  function applyLook(s = getSettings()) {
    const rootEl = document.documentElement;
    rootEl.classList.toggle("reduce-animations", s.animations === false);
    rootEl.classList.toggle("compact-density", s.compactDensity === true);
    rootEl.classList.toggle("hide-card-ratings", s.showCardRatings === false);
    rootEl.classList.toggle("hide-card-years", s.showCardYears === false);
    const palette = deriveAccentPalette(s.accentColor);
    const wordmarkFilter = ensureWordmarkFilter(palette.bright || palette.accent, palette.hex === DEFAULT_ACCENT_HEX);
    [rootEl, document.body].filter(Boolean).forEach((target) => {
      target.style.setProperty("--accent", palette.accent);
      target.style.setProperty("--accent-bright", palette.bright);
      target.style.setProperty("--accent-deep", palette.deep);
      target.style.setProperty("--accent-soft", palette.soft);
      target.style.setProperty("--accent-glow", palette.glow);
      target.style.setProperty("--accent-logo-filter", wordmarkFilter);
    });
    const rgb = palette.accent.match(/[\da-f]{2}/gi).map((v) => parseInt(v, 16) / 255);
    const max = Math.max(...rgb), min = Math.min(...rgb), delta = max - min;
    let hue = 0;
    if (delta) {
      hue = max === rgb[0] ? ((rgb[1] - rgb[2]) / delta) % 6 : max === rgb[1] ? (rgb[2] - rgb[0]) / delta + 2 : (rgb[0] - rgb[1]) / delta + 4;
      hue = (hue * 60 + 360) % 360;
    }
    [rootEl, document.body].filter(Boolean).forEach((target) => target.style.setProperty("--accent-hue-shift", `${hue - 357}deg`));
  }

  function setSettings(partial) {
    const next = { ...getSettings(), ...(partial || {}) };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      if (settingsUserId) {
        localStorage.setItem(`${SETTINGS_KEY}:${settingsUserId}`, JSON.stringify(next));
      }
    } catch {}
    applyLook(next);
    document.dispatchEvent(new CustomEvent("ap-settings-change", { detail: next }));
    if (window.APAuth?.getCurrentUser?.()) {
      window.APAuth.saveUserSettings(next).catch((error) => document.dispatchEvent(new CustomEvent("ap-settings-save-error", { detail: { message: error?.message || "Could not sync settings." } })));
    }
    return next;
  }

  let settingsUserId = null;
  document.addEventListener("ap-auth-change", async (event) => {
    const user = event.detail?.user || null;
    const id = user?.id ? String(user.id) : null;
    if (id === settingsUserId) return;
    settingsUserId = id;
    const key = id ? `${SETTINGS_KEY}:${id}` : SETTINGS_KEY;
    let local = {};
    try { local = JSON.parse(localStorage.getItem(key) || "{}"); } catch {}
    if (!id) {
      const settings = { ...DEFAULTS, ...local };
      applyLook(settings);
      document.dispatchEvent(new CustomEvent("ap-settings-change", { detail: settings }));
      return;
    }
    try {
      const remote = await window.APAuth.getUserSettings();
      const settings = { ...DEFAULTS, ...(remote || local) };
      localStorage.setItem(key, JSON.stringify(settings));
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      applyLook(settings);
      document.dispatchEvent(new CustomEvent("ap-settings-change", { detail: settings }));
      if (!remote) await window.APAuth.saveUserSettings(settings);
    } catch { applyLook({ ...DEFAULTS, ...local }); }
  });

  applyLook();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => applyLook(), { once: true });
  }

  document.addEventListener("click", (e) => {
    const toggle = e.target.closest("[data-creator-toggle]");
    if (!toggle) return;
    const isDefault = toggle.textContent.trim() === "GhostWoolfie";
    toggle.textContent = isDefault ? "Anirudh Anil" : "GhostWoolfie";
  });

  window.APSettings = {
    DEFAULT_ACCENT_HEX,
    DEFAULTS,
    resolveAccentHex,
    deriveAccentPalette,
    get: getSettings,
    set: setSettings,
    applyLook
  };
})();
