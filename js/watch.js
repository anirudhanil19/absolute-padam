function renderSecretWarsDoomsdayTimer() {
  const host = $("#watchPlayerArea");
  if (!host) return;
  const targetMs = new Date(2027, 11, 17, 0, 0, 0).getTime();

  host.innerHTML = `
    <section class="secret-wars-doomsday" aria-label="Avengers: Secret Wars Doomsday Countdown">
      <div class="secret-wars-timer-grid" role="timer" aria-live="polite">
        <div class="sw-unit"><span class="sw-num" id="swDays">000</span><span class="sw-label">Days</span></div>
        <span class="sw-sep" aria-hidden="true">:</span>
        <div class="sw-unit"><span class="sw-num" id="swHours">00</span><span class="sw-label">Hours</span></div>
        <span class="sw-sep" aria-hidden="true">:</span>
        <div class="sw-unit"><span class="sw-num" id="swMinutes">00</span><span class="sw-label">Minutes</span></div>
        <span class="sw-sep" aria-hidden="true">:</span>
        <div class="sw-unit"><span class="sw-num" id="swSeconds">00</span><span class="sw-label">Seconds</span></div>
      </div>
      <p class="secret-wars-return-text">GOD EMPEROR DOOM WILL RETURN IN AVENGERS SECRET WARS</p>
    </section>
  `;

  const updateTick = () => {
    const diff = Math.max(0, targetMs - Date.now());
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const setVal = (id, val, pad = 2) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val).padStart(pad, "0");
    };
    setVal("swDays", days, 3);
    setVal("swHours", hours, 2);
    setVal("swMinutes", mins, 2);
    setVal("swSeconds", secs, 2);
  };

  updateTick();
  const timerId = window.setInterval(() => {
    if (!document.getElementById("swDays")) {
      window.clearInterval(timerId);
      return;
    }
    updateTick();
  }, 1000);
}

const watchState = {
  id: null,
  type: "movie",
  details: null,
  logoPath: "",
  title: "",
  year: "",
  backdrop: "",
  videos: [],
  trailerKey: "",
  activeTrailerKey: "",
  mode: "stream", // "stream" | "trailer"
  season: 1,
  episode: 1,
  episodeName: "",
  serverIndex: 0,
  sourceKind: "embed", // "embed" | "direct"
  activeDirectIndex: -1,
  downloadDrawerOpen: false,
  embedApiProvider: "all",
  embedApiLoading: false,
  embedApiError: "",
  directStreams: [],
  seasons: [],
  episodes: [],
  stream: null,
  playerType: "cinelite",
  renderedPlayerType: "",
  resumeSeconds: 0,
  resumeOverride: null,
  renderedPlaybackContext: null,
  progressLoadedForKey: "",
  progressSupported: false,
  lastKnownCurrentTime: 0,
  lastKnownDuration: 0,
  lastProgressSavedAt: 0,
  progressSaveInterval: 0,
  renderId: 0,
  viewingSessionId: "",
  viewingSessionKey: "",
  viewingSessionPending: null,
  qualities: [],
  activeQualityKey: "auto",
  activeTrackIndex: 0,
  isPlaying: false,
  isMuted: false,
  volume: 1,
  speed: 1,
  theater: false,
  lightsOff: false,
  ccEnabled: false,
  localFile: null,
  localSubtitles: [],
  subOffsetSec: 0,
  audioBoost: 1,
  audioCtx: null,
  audioSource: null,
  audioGain: null,
  openSubOpen: false,
  openSubResults: [],
  openSubLoading: false,
  openSubError: "",
  localTranscoded: false,
  localQueue: [],
  localQueueIndex: 0,
  localBrightness: 1,
  localChapters: [],
  localSprites: [],
  localSkipIntroDismissed: false,
  localUpNextDismissed: false,
  hlsInstance: null,
  blobUrls: [],
  directAbort: null,
  hudTimer: 0,
  idleTimer: 0,
  shortcutsOpen: false,
  seq: 0
};

const VOTE_STORAGE_KEY = "ap_watch_votes_v1";
const PLAYER_PREFERENCE_KEY = "ap_player_preference_v1";
const PLAYER_SOURCE_PREFERENCE_KEY = "ap_player_source_preference_v1";
const CINELITE_ORIGIN = "https://embed.cinelite.st";
const PLAYBACK_SAVE_INTERVAL = 15000;

function playerPreferenceKey() {
  const userId = window.APAuth?.getCurrentUser?.()?.id;
  return userId ? `${PLAYER_PREFERENCE_KEY}:${userId}` : PLAYER_PREFERENCE_KEY;
}

function getPreferredPlayer() {
  try {
    const value = localStorage.getItem(playerPreferenceKey());
    return value === "nexplay" ? "nexplay" : "cinelite";
  } catch {
    return "cinelite";
  }
}

function savePreferredPlayer(player) {
  const next = player === "nexplay" ? "nexplay" : "cinelite";
  try { localStorage.setItem(playerPreferenceKey(), next); } catch {}
  return next;
}

function playerSourcePreferenceKey() {
  const userId = window.APAuth?.getCurrentUser?.()?.id;
  const userScope = userId ? `:${userId}` : "";
  const typeScope = watchState.type === "anime" ? ":anime" : ":video";
  return `${PLAYER_SOURCE_PREFERENCE_KEY}${userScope}${typeScope}`;
}

function getPreferredSource() {
  try {
    const saved = localStorage.getItem(playerSourcePreferenceKey());
    if (saved === "cinelite") return { playerType: "cinelite", serverIndex: 0 };
    const match = /^server:(\d+)$/.exec(saved || "");
    const servers = getWatchServers();
    if (match && Number(match[1]) < servers.length) {
      return { playerType: "nexplay", serverIndex: Number(match[1]) };
    }
  } catch {}
  return {
    playerType: watchState.type === "anime" ? "nexplay" : getPreferredPlayer(),
    serverIndex: 0
  };
}

function savePreferredSource(source) {
  try { localStorage.setItem(playerSourcePreferenceKey(), source); } catch {}
  if (source === "cinelite") savePreferredPlayer("cinelite");
  else if (watchState.type !== "anime") savePreferredPlayer("nexplay");
}

function activePlayerSourceKey() {
  if (watchState.sourceKind === "local") return "local";
  if (watchState.sourceKind === "direct" && watchState.activeDirectIndex >= 0) {
    return `direct:${watchState.activeDirectIndex}`;
  }
  if (watchState.type !== "anime" && watchState.playerType === "cinelite") return "cinelite";
  return `server:${watchState.serverIndex}`;
}

function rememberViewedTitle(server) {
  if (window.APSettings?.get?.()?.saveWatchHistory === false) return;
  if (!watchState.details || !["movie", "tv"].includes(watchState.type)) return;
  window.APAuth?.recordViewedTitle?.({
    id: watchState.id,
    type: watchState.type,
    title: watchState.title,
    poster_path: watchState.details.poster_path || "",
    backdrop_path: watchState.backdrop || "",
    year: watchState.year || "",
    season: watchState.season,
    episode: watchState.episode,
    episodeName: watchState.episodeName || "",
    server
  })?.catch?.(() => {});
}

async function restorePlaybackProgress() {
  const context = getPlaybackContext();
  watchState.progressLoadedForKey = context?.playback_key || "";
  const resumeOverride = watchState.resumeOverride;
  watchState.resumeOverride = null;
  watchState.resumeSeconds = Number.isFinite(resumeOverride) ? Math.max(0, resumeOverride) : 0;
  watchState.lastKnownCurrentTime = 0;
  watchState.lastKnownDuration = 0;
  watchState.lastProgressSavedAt = 0;
  if (!context || !window.APAuth?.getCurrentUser?.() || !window.APAuth?.getPlaybackProgress) {
    watchState.lastKnownCurrentTime = watchState.resumeSeconds;
    return;
  }
  if (window.APSettings?.get?.()?.resumePlayback === false) {
    watchState.lastKnownCurrentTime = watchState.resumeSeconds;
    return;
  }

  try {
    const records = await window.APAuth.getPlaybackProgress();
    const saved = records.find((entry) => entry.playback_key === context.playback_key);
    if (saved && !saved.completion_status && !Number.isFinite(resumeOverride)) {
      watchState.resumeSeconds = Math.max(0, Number(saved.current_time_seconds) || 0);
      watchState.lastKnownDuration = Math.max(0, Number(saved.duration_seconds) || 0);
    }
  } catch {
    // Playback should continue if the progress service is unavailable.
  }
  watchState.lastKnownCurrentTime = watchState.resumeSeconds;
}

function destroyPlaybackResources() {
  saveCurrentPlaybackSnapshot();
  window.clearInterval(watchState.progressSaveInterval);
  watchState.progressSaveInterval = 0;
  if (watchState.hlsInstance) {
    try { watchState.hlsInstance.destroy(); } catch {}
    watchState.hlsInstance = null;
  }
  if (watchState.blobUrls.length) {
    for (const u of watchState.blobUrls) {
      try { URL.revokeObjectURL(u); } catch {}
    }
    watchState.blobUrls = [];
  }
}

function getPlaybackContext() {
  if (watchState.type !== "movie" && watchState.type !== "tv") return null;
  const isTv = watchState.type === "tv";
  const episode = isTv
    ? watchState.episodes.find((item) => Number(item.episode_number) === Number(watchState.episode))
    : null;
  if (isTv && !episode?.id) return null;
  const mediaId = String(watchState.id || "");
  if (!mediaId || !watchState.title) return null;
  const playbackKey = isTv
    ? `tv:${mediaId}:${watchState.season}:${watchState.episode}`
    : `movie:${mediaId}`;

  return {
    playback_key: playbackKey,
    media_type: isTv ? "tv" : "movie",
    media_id: mediaId,
    title: watchState.title,
    poster_path: watchState.details?.poster_path || "",
    backdrop_path: watchState.backdrop || "",
    season_number: isTv ? Number(watchState.season) : null,
    episode_id: isTv ? String(episode.id) : null,
    episode_number: isTv ? Number(episode.episode_number) : null,
    episode_title: isTv ? String(episode.name || watchState.episodeName || "") : "",
    player_name: watchState.playerType === "cinelite" ? "Cinelite" : "NexPlay"
  };
}

function buildCineliteEmbedUrl() {
  const id = encodeURIComponent(String(watchState.id || ""));
  const path = watchState.type === "tv"
    ? `${id}/${encodeURIComponent(String(watchState.season))}/${encodeURIComponent(String(watchState.episode))}`
    : id;
  const url = new URL(`${CINELITE_ORIGIN}/${path}`);
  const settings = window.APSettings?.get?.() || {};
  url.searchParams.set("autoplay", settings.startPlayingRightAway === false ? "0" : "1");
  const subLang = String(settings.subtitleLanguage || "");
  if (subLang && subLang !== "Off") {
    url.searchParams.set("ds_lang", subLang.slice(0, 2).toLowerCase());
  }
  if (watchState.resumeSeconds > 0) {
    url.searchParams.set("t", String(watchState.resumeSeconds));
  }
  return url.toString();
}

function setPlaybackStatus(message) {
  const status = $("#playbackSyncNote");
  if (status) status.textContent = message || "";
}

function getPlaybackStatus() {
  if (watchState.type !== "movie" && watchState.type !== "tv") return "";
  if (!window.APAuth?.getCurrentUser?.()) return "Sign in to save playback progress.";
  if (watchState.playerType === "cinelite" || watchState.progressSupported) {
    return "Playback progress is syncing to your account.";
  }
  if (watchState.stream?.mode === "video" || watchState.stream?.mode === "hls") {
    return "Playback progress sync is ready.";
  }
  return "Waiting for playback progress from this sourceâ€¦";
}

async function ensureViewingSession(context) {
  if (!context || !window.APAuth?.startViewingSession) return null;
  if (watchState.viewingSessionKey === context.playback_key && watchState.viewingSessionId) {
    return watchState.viewingSessionId;
  }
  if (watchState.viewingSessionPending?.key === context.playback_key) {
    return watchState.viewingSessionPending.promise;
  }

  const pending = {
    key: context.playback_key,
    promise: window.APAuth.startViewingSession(context)
  };
  watchState.viewingSessionPending = pending;
  pending.promise.then((id) => {
    if (watchState.renderedPlaybackContext?.playback_key !== context.playback_key || !id) return;
    watchState.viewingSessionKey = context.playback_key;
    watchState.viewingSessionId = id;
    watchState.viewingSessionPending = null;
    if (watchState.lastKnownCurrentTime > 0) {
      window.APAuth.updateViewingSession?.(id, watchState.lastKnownCurrentTime, watchState.lastKnownCurrentTime >= watchState.lastKnownDuration && watchState.lastKnownDuration > 0).catch?.(() => {});
    }
  }).catch(() => {
    if (watchState.viewingSessionPending === pending) watchState.viewingSessionPending = null;
  });
  return pending.promise;
}

function savePlaybackEntry(context, currentTime, duration, completed = false, { keepalive = false, force = false } = {}) {
  const time = Math.max(0, Number(currentTime) || 0);
  const length = Math.max(0, Number(duration) || 0);
  if (!context || !watchState.progressSupported || !time || !length) return;
  const now = Date.now();
  if (!force && now - watchState.lastProgressSavedAt < PLAYBACK_SAVE_INTERVAL) return;
  watchState.lastProgressSavedAt = now;
  watchState.resumeSeconds = time;
  const entry = {
    ...context,
    current_time_seconds: time,
    duration_seconds: length,
    completion_status: Boolean(completed),
    player_name: watchState.playerType === "cinelite" ? "Cinelite" : "NexPlay"
  };
  const savedPlayerType = watchState.playerType;
  const savedPlaybackKey = context.playback_key;
  const savedRenderId = watchState.renderId;

  if (window.APSettings?.get?.()?.syncPlaybackProgress === false) {
    setPlaybackStatus("Playback sync is paused in Settings.");
    return;
  }

  if (!window.APAuth?.getCurrentUser?.()) {
    setPlaybackStatus("Sign in to save playback progress.");
    return;
  }

  ensureViewingSession(context).then((sessionId) => {
    if (sessionId && window.APAuth?.updateViewingSession) {
      return window.APAuth.updateViewingSession(sessionId, time, completed, { keepalive });
    }
    return null;
  }).catch(() => {});
  const savePromise = window.APAuth?.savePlaybackProgress?.(entry, { keepalive });
  if (!savePromise) return;
  savePromise.then(() => {
    if (watchState.playerType !== savedPlayerType || watchState.renderId !== savedRenderId || watchState.renderedPlaybackContext?.playback_key !== savedPlaybackKey) return;
    setPlaybackStatus("Playback progress saved.");
  }).catch(() => {
    if (watchState.playerType !== savedPlayerType || watchState.renderId !== savedRenderId || watchState.renderedPlaybackContext?.playback_key !== savedPlaybackKey) return;
    setPlaybackStatus("Playback progress could not be saved. Check your account connection.");
  });
}

function saveCurrentPlaybackSnapshot({ keepalive = false } = {}) {
  const context = watchState.renderedPlaybackContext;
  const video = $("#playerVideo");
  if (video && Number.isFinite(video.currentTime)) {
    watchState.lastKnownCurrentTime = video.currentTime;
    watchState.lastKnownDuration = Number.isFinite(video.duration) ? video.duration : watchState.lastKnownDuration;
  }
  savePlaybackEntry(
    context,
    watchState.lastKnownCurrentTime,
    watchState.lastKnownDuration,
    watchState.lastKnownDuration > 0 && watchState.lastKnownCurrentTime >= watchState.lastKnownDuration,
    { keepalive, force: true }
  );
}

function startPlaybackSaveTimer() {
  window.clearInterval(watchState.progressSaveInterval);
  watchState.progressSaveInterval = window.setInterval(() => {
    saveCurrentPlaybackSnapshot();
  }, PLAYBACK_SAVE_INTERVAL);
}

function parseEmbedMessageData(raw) {
  if (!raw) return null;
  if (typeof raw === "object") return raw;
  if (typeof raw === "string" && (raw.startsWith("{") || raw.startsWith("["))) {
    try { return JSON.parse(raw); } catch { return null; }
  }
  return null;
}

function handleEmbedProgressMessage(event) {
  const cineliteFrame = $("#cinelitePlayerFrame");
  const nexplayFrame = $("#nexplayPlayerFrame");
  const activeFrame = watchState.playerType === "cinelite" ? cineliteFrame : nexplayFrame;
  if (!activeFrame || event.source !== activeFrame.contentWindow) return;
  if (watchState.playerType === "cinelite" && event.origin !== CINELITE_ORIGIN) return;

  const data = parseEmbedMessageData(event.data);
  if (!data) return;
  const context = watchState.renderedPlaybackContext;
  if (!context) return;

  let currentTime = NaN;
  let duration = NaN;
  let completed = false;

  if (data.type === "CINELITE_PLAYBACK_PROGRESS" && data.payload) {
    const p = data.payload;
    if (String(p.mediaId) !== context.media_id) return;
    const payloadIsTv = p.isTv === true || p.isTv === 1 || p.isTv === "true";
    if (payloadIsTv !== (context.media_type === "tv")) return;
    if (context.media_type === "tv" && (
      Number(p.season) !== context.season_number ||
      Number(p.episode) !== context.episode_number
    )) return;
    currentTime = Number(p.currentTime);
    duration = Number(p.duration);
    completed = p.completed === true || p.completed === 1 || p.completed === "true";
  } else if (data.type === "PLAYER_EVENT" && data.data) {
    const p = data.data;
    if (p.tmdbId && String(p.tmdbId) !== context.media_id) return;
    if (context.media_type === "tv" && p.season && (
      Number(p.season) !== context.season_number ||
      Number(p.episode) !== context.episode_number
    )) return;
    currentTime = Number(p.currentTime ?? p.time ?? p.position);
    duration = Number(p.duration);
    completed = p.event === "ended";
  } else if (data.type === "MEDIA_DATA" && data.data) {
    const p = data.data;
    if (p.id && String(p.id) !== context.media_id) return;
    const prog = p.progress || p;
    currentTime = Number(prog.watched ?? prog.currentTime ?? prog.time);
    duration = Number(prog.duration);
  } else {
    const p = data.payload || data.data || data;
    currentTime = Number(p.currentTime ?? p.watched ?? p.position ?? p.time);
    duration = Number(p.duration ?? p.totalDuration);
    completed = p.completed === true || p.event === "ended";
  }

  if (!Number.isFinite(currentTime) || !Number.isFinite(duration) || duration <= 0 || currentTime < 0) return;
  watchState.progressSupported = true;
  watchState.lastKnownCurrentTime = Math.min(currentTime, duration);
  watchState.lastKnownDuration = duration;
  watchState.resumeSeconds = watchState.lastKnownCurrentTime;
  const isDone = completed || watchState.lastKnownCurrentTime >= duration - 1;
  startPlaybackSaveTimer();
  setPlaybackStatus("Playback progress is syncing to your account.");
  savePlaybackEntry(context, watchState.lastKnownCurrentTime, duration, isDone);
}

function getVoteMap() {
  try {
    return JSON.parse(localStorage.getItem(VOTE_STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

function getTitleVote() {
  if (!watchState.id) return null;
  return getVoteMap()[`${watchState.type}:${watchState.id}`] || null;
}

function toggleTitleVote(kind) {
  if (!watchState.id) return;
  const key = `${watchState.type}:${watchState.id}`;
  const map = getVoteMap();
  if (map[key] === kind) delete map[key];
  else map[key] = kind;
  try {
    localStorage.setItem(VOTE_STORAGE_KEY, JSON.stringify(map));
  } catch {}
  syncActionBarUi();
}

function showPlayerHud(label) {
  const hud = $("#playerHud");
  if (!hud || !label) return;
  window.clearTimeout(watchState.hudTimer);
  hud.textContent = label;
  hud.hidden = false;
  hud.classList.remove("is-visible");
  void hud.offsetWidth;
  hud.classList.add("is-visible");
  watchState.hudTimer = window.setTimeout(() => {
    hud.classList.remove("is-visible");
    hud.hidden = true;
  }, 850);
}

function toggleShortcutsPopover(force) {
  watchState.shortcutsOpen = typeof force === "boolean" ? force : !watchState.shortcutsOpen;
  const pop = $("#shortcutsPopover");
  const btn = $("#barShortcutsBtn");
  if (pop) pop.hidden = !watchState.shortcutsOpen;
  if (btn) {
    btn.classList.toggle("is-active", watchState.shortcutsOpen);
    btn.setAttribute("aria-expanded", String(watchState.shortcutsOpen));
  }
}

function setLightsOff(enabled) {
  watchState.lightsOff = Boolean(enabled);
  document.body.classList.toggle("is-lights-off", watchState.lightsOff);
  const btn = $("#lightsOffBtn");
  if (btn) {
    btn.classList.toggle("is-active", watchState.lightsOff);
    btn.setAttribute("aria-pressed", String(watchState.lightsOff));
    const lbl = btn.querySelector("[data-lights-label]");
    if (lbl) lbl.textContent = watchState.lightsOff ? "Lights On" : "Lights Off";
  }
}

function toggleTheaterMode() {
  watchState.theater = !watchState.theater;
  $("#ctrlTheater")?.classList.toggle("is-active", watchState.theater);
  $("#barTheaterBtn")?.classList.toggle("is-active", watchState.theater);
  $("#barTheaterBtn")?.setAttribute("aria-pressed", String(watchState.theater));
  $("#watchShell")?.classList.toggle("is-theater", watchState.theater);
}

function syncActionBarUi() {
  const vote = getTitleVote();
  const likeBtn = $("#likeBtn");
  const dislikeBtn = $("#dislikeBtn");
  const dlBtn = $("#barDownloadBtn");
  if (likeBtn) {
    likeBtn.classList.toggle("is-liked", vote === "like");
    likeBtn.setAttribute("aria-pressed", String(vote === "like"));
  }
  if (dislikeBtn) {
    dislikeBtn.classList.toggle("is-disliked", vote === "dislike");
    dislikeBtn.setAttribute("aria-pressed", String(vote === "dislike"));
  }
  if (dlBtn) {
    dlBtn.classList.toggle("is-active", watchState.downloadDrawerOpen);
    dlBtn.setAttribute("aria-pressed", String(watchState.downloadDrawerOpen));
  }
  setLightsOff(watchState.lightsOff);
}

function getWatchServers() {
  if (watchState.type === "anime") {
    const base = CONFIG.ANIME?.HIANIME_API_BASE;
    const hiServers = base
      ? [
          { name: "HiAnime HLS (Sub)", badge: "Direct HLS", kind: "hianime", category: "sub" },
          { name: "HiAnime HLS (Dub)", badge: "Direct HLS", kind: "hianime", category: "dub" }
        ]
      : [];
    const embedServers = Array.isArray(CONFIG.ANIME?.SOURCES) ? CONFIG.ANIME.SOURCES : [];
    return [...hiServers, ...embedServers];
  }
  return getNextStreamServers();
}

function playerSourceIcon(name) {
  const label = String(name || "").toLowerCase();
  if (label.includes("cinelite")) {
    return '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>';
  }
  if (label.includes("nexstream") || label.includes("player")) {
    return '<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>';
  }
  if (label.includes("vidlink")) {
    return '<path d="M10 13a5 5 0 0 0 7.07 0l3-3A5 5 0 0 0 13 2.93l-1.72 1.72"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3A5 5 0 0 0 11 21.07l1.72-1.72"/>';
  }
  if (label.includes("vidfast")) {
    return '<path d="m5 4 10 8-10 8z"/><path d="M19 5v14"/>';
  }
  if (label.includes("vidnext") || label.includes("vidnest")) {
    return '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>';
  }
  if (label.includes("rock")) {
    return '<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m10 9 5 3-5 3z"/>';
  }
  if (label.includes("src") || label.includes("moviesapi")) {
    return '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4"/>';
  }
  if (label.includes("autoembed")) {
    return '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>';
  }
  if (label.includes("local")) {
    return '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>';
  }
  if (label.includes("nontongo")) {
    return '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>';
  }
  return '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>';
}

function sourceDropdownMarkup(inTrailer, isAnime) {
  if (inTrailer) return "";
  const servers = getWatchServers();
  const sources = [];
  if (!isAnime) sources.push({ key: "cinelite", name: "Cinelite", badge: "Default" });
  servers.forEach((server, idx) => {
    sources.push({
      key: `server:${idx}`,
      name: server.name || `Source ${idx + 1}`,
      badge: server.badge || ""
    });
  });
  watchState.directStreams.forEach((stream, idx) => {
    sources.push({
      key: `direct:${idx}`,
      name: stream.name || `Direct stream ${idx + 1}`,
      badge: stream.quality || "Direct"
    });
  });
  sources.push({ key: "local", name: "Local File", badge: "Offline / HD" });

  const activeKey = activePlayerSourceKey();
  const activeSource = sources.find((source) => source.key === activeKey) || sources[0];
  const items = sources.map((source) => {
    const selected = source.key === activeSource?.key;
    const badge = source.badge ? `<span class="player-source-badge">${esc(source.badge)}</span>` : "";
    return `<button type="button" class="player-source-option${selected ? " is-active" : ""}" role="menuitemradio" aria-checked="${selected}" data-player-source="${esc(source.key)}">
      <span class="player-source-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${playerSourceIcon(source.name)}</svg></span>
      <span class="player-source-name">${esc(source.name)}</span>
      ${badge}
      <svg class="player-source-check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>
    </button>`;
  }).join("");
  return `<div class="player-source-dropdown">
    <button type="button" class="player-source-trigger" id="playerSourceTrigger" aria-haspopup="true" aria-expanded="false" aria-controls="playerSourceMenu">
      <span class="player-source-trigger-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${playerSourceIcon(activeSource?.name || "Cinelite")}</svg></span>
      <span class="player-source-trigger-name">${esc(activeSource?.name || "Cinelite")}</span>
      <svg class="player-source-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>
    </button>
    <div class="player-source-menu" id="playerSourceMenu" role="menu" aria-label="Choose playback source" hidden>${items}</div>
  </div>`;
}

function syncUrlState() {
  const url = new URL(window.location.href);
  url.searchParams.set("type", watchState.type);
  url.searchParams.set("id", String(watchState.id));
  if (watchState.type === "tv") {
    url.searchParams.set("season", String(watchState.season));
    url.searchParams.set("episode", String(watchState.episode));
  } else if (watchState.type === "anime") {
    url.searchParams.delete("season");
    url.searchParams.set("episode", String(watchState.episode));
  } else {
    url.searchParams.delete("season");
    url.searchParams.delete("episode");
  }
  if (watchState.mode === "trailer") url.searchParams.set("trailer", "1");
  else url.searchParams.delete("trailer");
  url.searchParams.set("player", watchState.playerType);
  if (watchState.type !== "anime" && watchState.playerType === "cinelite") {
    url.searchParams.set("source", "cinelite");
  } else {
    url.searchParams.set("source", `server:${watchState.serverIndex}`);
  }
  url.searchParams.delete("t");
  history.replaceState(null, "", url.toString());
}

function getCertification(d, type) {
  const region = CONFIG.REGION || "US";
  if (type === "movie") {
    const entries = d.release_dates?.results || [];
    const pick = (code) =>
      entries
        .find((r) => r.iso_3166_1 === code)
        ?.release_dates?.find((x) => x.certification)?.certification;
    return pick(region) || pick("US") || entries.flatMap((r) => r.release_dates || []).find((x) => x.certification)?.certification || "";
  }
  const ratings = d.content_ratings?.results || [];
  const pick = (code) => ratings.find((r) => r.iso_3166_1 === code)?.rating;
  return pick(region) || pick("US") || ratings[0]?.rating || "";
}

function formatVotes(n) {
  if (!n) return "";
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
  return String(n);
}

function goBackBrowse() {
  const navigateBack = () => {
    try {
      if (document.referrer) {
        const ref = new URL(document.referrer);
        if (ref.origin === window.location.origin && !ref.pathname.endsWith("/watch.html")) {
          history.back();
          return;
        }
      }
    } catch {}
    window.location.href = watchState.type === "tv" ? "./?tab=tv" : "./";
  };

  if (typeof window.closeWithClapperboard === "function") window.closeWithClapperboard(navigateBack, watchState.title, "quick");
  else navigateBack();
}

const FS_ENTER_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
const FS_EXIT_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>';

function syncWatchFsUi() {
  const shell = $("#watchShell");
  const active = Boolean(getFullscreenElement() || shell?.classList.contains("is-css-fullscreen"));
  const fsBtn = $("#ctrlFs");
  const barFsBtn = $("#barFsBtn");
  if (fsBtn) {
    fsBtn.classList.toggle("is-active", active);
    fsBtn.textContent = active ? "Exit" : "Full";
  }
  if (barFsBtn) {
    barFsBtn.classList.toggle("is-active", active);
    barFsBtn.innerHTML = active ? FS_EXIT_ICON : FS_ENTER_ICON;
    barFsBtn.setAttribute("aria-label", active ? "Exit fullscreen (F)" : "Fullscreen (F)");
    barFsBtn.setAttribute("title", active ? "Exit fullscreen (F)" : "Fullscreen (F)");
  }
}

function toggleWatchFullscreen() {
  const shell = $("#watchShell");
  const stage = $("#playerStage");
  const video = $("#playerVideo");
  if (!stage) return;

  if (getFullscreenElement() || shell?.classList.contains("is-css-fullscreen")) {
    exitAnyFullscreen(shell);
    syncWatchFsUi();
    return;
  }

  const enterFallbackFullscreen = () => {
    if (typeof video?.webkitEnterFullscreen === "function") {
      video.webkitEnterFullscreen();
      return;
    }
    shell?.classList.add("is-css-fullscreen");
    document.body.classList.add("lock-fs");
    syncWatchFsUi();
  };

  const reqFs =
    stage.requestFullscreen ||
    stage.webkitRequestFullscreen ||
    stage.mozRequestFullScreen ||
    stage.msRequestFullscreen;

  if (reqFs) {
    try {
      const res = reqFs.call(stage);
      if (res && typeof res.catch === "function") {
        res.catch(enterFallbackFullscreen);
      }
    } catch {
      enterFallbackFullscreen();
    }
    return;
  }

  enterFallbackFullscreen();
}

function getActiveHlsQualityLabel() {
  if (!watchState.hlsInstance) return "Auto";
  const level = watchState.hlsInstance.currentLevel;
  if (level < 0) {
    const autoLevel = watchState.hlsInstance.loadLevel;
    const lvlObj = autoLevel >= 0 ? watchState.hlsInstance.levels?.[autoLevel] : null;
    return lvlObj?.height ? `Auto (${lvlObj.height}p)` : "Auto";
  }
  const lvl = watchState.hlsInstance.levels?.[level];
  return lvl?.height ? `${lvl.height}p` : `L${level + 1}`;
}

function hydrateHlsPlayer(video, stream) {
  if (!video || !stream?.url) return;
  if (typeof Hls !== "undefined" && Hls.isSupported()) {
    const hls = new Hls({
      enableWorker: true,
      lowLatencyMode: false,
      maxBufferLength: 60,
      maxMaxBufferLength: 120,
      backBufferLength: 30,
      fragLoadingMaxRetry: 4
    });
    watchState.hlsInstance = hls;
    hls.loadSource(stream.url);
    hls.attachMedia(video);

    hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
      const levels = (data?.levels || [])
        .map((lvl, idx) => ({
          key: String(idx),
          label: lvl.height ? `${lvl.height}p` : `Track ${idx + 1}`,
          height: lvl.height || 0,
          bitrate: lvl.bitrate || 0
        }))
        .sort((a, b) => b.height - a.height);
      watchState.qualities = [{ key: "auto", label: "Auto" }, ...levels];
      watchState.activeQualityKey = "auto";
      const qBtn = $("#ctrlQuality");
      if (qBtn) {
        qBtn.hidden = watchState.qualities.length <= 1;
        qBtn.textContent = getActiveHlsQualityLabel();
      }
      renderLocalQualityMenu();
      video.play().catch(() => {});
    });

    hls.on(Hls.Events.LEVEL_SWITCHED, () => {
      const qBtn = $("#ctrlQuality");
      if (qBtn) qBtn.textContent = getActiveHlsQualityLabel();
    });

    hls.on(Hls.Events.ERROR, (_evt, data) => {
      if (!data?.fatal) return;
      if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
      else hls.destroy();
    });
  } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
    video.src = stream.url;
    video.play().catch(() => {});
  }
}

const LOCAL_SUB_STYLE_KEY = "ap_local_sub_style_v1";
const DEFAULT_LOCAL_SUB_STYLE = {
  size: "1.08rem",
  color: "#ffffff",
  bg: "rgba(0, 0, 0, 0.72)",
  shadow: "0 2px 8px rgba(0, 0, 0, 0.92)"
};

function loadLocalSubStyle() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_SUB_STYLE_KEY) || "{}");
    return { ...DEFAULT_LOCAL_SUB_STYLE, ...(raw && typeof raw === "object" ? raw : {}) };
  } catch {
    return { ...DEFAULT_LOCAL_SUB_STYLE };
  }
}

function applyLocalSubStyle(style = loadLocalSubStyle()) {
  const box = $("#playerSubtitles");
  if (!box) return;
  box.style.setProperty("--sub-size", style.size);
  box.style.setProperty("--sub-color", style.color);
  box.style.setProperty("--sub-bg", style.bg);
  box.style.setProperty("--sub-shadow", style.shadow);
}

function parseVttTimeSec(str) {
  const m = /(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{3})/.exec(String(str || "").trim());
  if (!m) return 0;
  return (Number(m[1] || 0) * 3600) + (Number(m[2]) * 60) + Number(m[3]) + (Number(m[4]) / 1000);
}

function parseSpriteVtt(text) {
  const blocks = String(text || "").replace(/\r\n/g, "\n").split(/\n{2,}/);
  const sprites = [];
  for (const b of blocks) {
    const lines = b.split("\n").map((l) => l.trim()).filter(Boolean);
    const timeLine = lines.find((l) => l.includes("-->"));
    if (!timeLine) continue;
    const [sRaw, eRaw] = timeLine.split("-->");
    const urlLine = lines[lines.indexOf(timeLine) + 1] || "";
    const xywhMatch = /#xywh=(\d+),(\d+),(\d+),(\d+)/i.exec(urlLine);
    if (!xywhMatch) continue;
    sprites.push({
      start: parseVttTimeSec(sRaw),
      end: parseVttTimeSec(eRaw),
      url: urlLine.split("#")[0],
      x: Number(xywhMatch[1]),
      y: Number(xywhMatch[2]),
      w: Number(xywhMatch[3]),
      h: Number(xywhMatch[4])
    });
  }
  return sprites;
}

function parseChaptersVtt(text) {
  const blocks = String(text || "").replace(/\r\n/g, "\n").split(/\n{2,}/);
  const chapters = [];
  for (const b of blocks) {
    const lines = b.split("\n").map((l) => l.trim()).filter(Boolean);
    const timeLine = lines.find((l) => l.includes("-->"));
    if (!timeLine) continue;
    const [sRaw, eRaw] = timeLine.split("-->");
    const title = lines.slice(lines.indexOf(timeLine) + 1).join(" ") || `Chapter ${chapters.length + 1}`;
    chapters.push({ start: parseVttTimeSec(sRaw), end: parseVttTimeSec(eRaw), title });
  }
  return chapters;
}

function buildAutoChapters(duration) {
  if (!Number.isFinite(duration) || duration < 120) return [];
  const introEnd = Math.min(90, Math.round(duration * 0.08));
  const creditsStart = Math.max(introEnd + 30, Math.round(duration * 0.92));
  const mid1 = Math.round(introEnd + (creditsStart - introEnd) * 0.33);
  const mid2 = Math.round(introEnd + (creditsStart - introEnd) * 0.66);
  return [
    { start: 0, end: 15, title: "Cold Open" },
    { start: 15, end: introEnd, title: "Intro" },
    { start: introEnd, end: mid1, title: "Act I" },
    { start: mid1, end: mid2, title: "Act II" },
    { start: mid2, end: creditsStart, title: "Act III" },
    { start: creditsStart, end: duration, title: "Credits" }
  ];
}

function renderLocalQualityMenu() {
  const menu = $("#localQualityMenu");
  if (!menu) return;
  const activeKey = watchState.hlsInstance
    ? (watchState.hlsInstance.currentLevel < 0 ? "auto" : String(watchState.hlsInstance.currentLevel))
    : "auto";
  menu.innerHTML = (watchState.qualities || []).map((q) => `
    <button type="button" class="local-quality-opt${q.key === activeKey ? " is-active" : ""}" data-local-quality="${esc(q.key)}">
      <span>${esc(q.label)}</span>
      ${q.bitrate ? `<small>${(q.bitrate / 1000000).toFixed(1)} Mbps</small>` : ""}
    </button>
  `).join("");
}

function wireLocalProPlayer(video, stream) {
  const stage = $("#playerStage");
  if (!stage || !video) return;

  video.style.filter = `brightness(${watchState.localBrightness || 1})`;
  const subStyle = loadLocalSubStyle();
  applyLocalSubStyle(subStyle);

  const sizeSel = $("#localSubSize");
  const colorSel = $("#localSubColor");
  const bgSel = $("#localSubBg");
  if (sizeSel) sizeSel.value = subStyle.size;
  if (colorSel) colorSel.value = subStyle.color;
  if (bgSel) bgSel.value = subStyle.bg;

  const updateSubStyle = () => {
    const next = {
      ...loadLocalSubStyle(),
      size: sizeSel?.value || DEFAULT_LOCAL_SUB_STYLE.size,
      color: colorSel?.value || DEFAULT_LOCAL_SUB_STYLE.color,
      bg: bgSel?.value || DEFAULT_LOCAL_SUB_STYLE.bg
    };
    try { localStorage.setItem(LOCAL_SUB_STYLE_KEY, JSON.stringify(next)); } catch {}
    applyLocalSubStyle(next);
  };
  sizeSel?.addEventListener("change", updateSubStyle);
  colorSel?.addEventListener("change", updateSubStyle);
  bgSel?.addEventListener("change", updateSubStyle);

  const qBtn = $("#ctrlQuality");
  const qMenu = $("#localQualityMenu");
  qBtn?.addEventListener("click", (ev) => {
    if (!watchState.hlsInstance || !qMenu) return;
    ev.stopImmediatePropagation();
    qMenu.hidden = !qMenu.hidden;
    renderLocalQualityMenu();
  });
  qMenu?.addEventListener("click", (ev) => {
    const opt = ev.target.closest("[data-local-quality]");
    if (!opt || !watchState.hlsInstance) return;
    const key = opt.dataset.localQuality;
    watchState.hlsInstance.currentLevel = key === "auto" ? -1 : Number(key);
    if (qBtn) qBtn.textContent = getActiveHlsQualityLabel();
    qMenu.hidden = true;
    renderLocalQualityMenu();
    showPlayerHud(`Quality: ${getActiveHlsQualityLabel()}`);
  });

  const updateBufferedBar = () => {
    const layer = $("#localBufferLayer");
    const dur = Number(video.duration);
    if (!layer || !Number.isFinite(dur) || dur <= 0) return;
    const ranges = [];
    for (let i = 0; i < video.buffered.length; i += 1) {
      const startPct = (video.buffered.start(i) / dur) * 100;
      const widthPct = ((video.buffered.end(i) - video.buffered.start(i)) / dur) * 100;
      ranges.push(`<span class="local-buffer-seg" style="left:${startPct.toFixed(2)}%;width:${widthPct.toFixed(2)}%"></span>`);
    }
    layer.innerHTML = ranges.join("");
  };
  video.addEventListener("progress", updateBufferedBar);
  video.addEventListener("timeupdate", updateBufferedBar);

  const renderChapterMarkers = () => {
    const host = $("#localChapterMarkers");
    const dur = Number(video.duration);
    if (!host || !Number.isFinite(dur) || dur <= 0) return;
    if (!watchState.localChapters.length) {
      watchState.localChapters = buildAutoChapters(dur);
    }
    host.innerHTML = watchState.localChapters.map((ch) => {
      const leftPct = (ch.start / dur) * 100;
      return leftPct > 0.5 ? `<span class="local-chapter-tick" style="left:${leftPct.toFixed(2)}%" title="${esc(ch.title)}"></span>` : "";
    }).join("");
  };
  video.addEventListener("loadedmetadata", renderChapterMarkers);
  if (video.readyState >= 1) renderChapterMarkers();

  const skipBtn = $("#localSkipIntroBtn");
  const upNextBox = $("#localUpNextOverlay");
  let upNextTimer = 0;

  const playNextLocalFile = () => {
    if (watchState.localQueueIndex + 1 >= watchState.localQueue.length) return;
    window.clearInterval(upNextTimer);
    watchState.localQueueIndex += 1;
    watchState.localFile = watchState.localQueue[watchState.localQueueIndex];
    watchState.localChapters = [];
    watchState.localSkipIntroDismissed = false;
    watchState.localUpNextDismissed = false;
    watchState.localTranscoded = false;
    renderWatchPlayer();
  };

  skipBtn?.addEventListener("click", () => {
    const introCh = watchState.localChapters.find((c) => /intro|opening/i.test(c.title));
    const targetEnd = introCh ? introCh.end : Math.min(90, Math.round((video.duration || 0) * 0.08));
    if (targetEnd > video.currentTime) video.currentTime = targetEnd;
    watchState.localSkipIntroDismissed = true;
    skipBtn.hidden = true;
    showPlayerHud("Skipped Intro");
  });

  video.addEventListener("timeupdate", () => {
    const t = Number(video.currentTime) || 0;
    const dur = Number(video.duration) || 0;
    if (skipBtn && dur > 120) {
      const introCh = watchState.localChapters.find((c) => /intro|opening/i.test(c.title));
      const inIntro = introCh ? (t >= introCh.start && t < introCh.end - 1) : (t >= 15 && t < 90);
      skipBtn.hidden = watchState.localSkipIntroDismissed || !inIntro;
    }
    const hasNext = watchState.localQueueIndex + 1 < watchState.localQueue.length;
    if (upNextBox && hasNext && dur > 30 && dur - t <= 15 && !watchState.localUpNextDismissed && upNextBox.hidden) {
      const nextFile = watchState.localQueue[watchState.localQueueIndex + 1];
      let rem = Math.max(1, Math.ceil(dur - t));
      upNextBox.hidden = false;
      upNextBox.innerHTML = `
        <span class="local-upnext-kicker">Up Next in <b data-un-cd>${rem}</b>s</span>
        <strong>${esc(nextFile.name)}</strong>
        <div class="player-next-actions">
          <button type="button" class="btn-ghost" data-un-cancel>Cancel</button>
          <button type="button" class="btn" data-un-now>Play Next</button>
        </div>`;
      upNextBox.querySelector("[data-un-cancel]")?.addEventListener("click", () => {
        watchState.localUpNextDismissed = true;
        window.clearInterval(upNextTimer);
        upNextBox.hidden = true;
      });
      upNextBox.querySelector("[data-un-now]")?.addEventListener("click", playNextLocalFile);
      upNextTimer = window.setInterval(() => {
        if (!document.body.contains(upNextBox)) return window.clearInterval(upNextTimer);
        rem = Math.max(0, Math.ceil((video.duration || 0) - (video.currentTime || 0)));
        const cdEl = upNextBox.querySelector("[data-un-cd]");
        if (cdEl) cdEl.textContent = String(rem);
        if (rem <= 0) playNextLocalFile();
      }, 500);
    }
  });
  video.addEventListener("ended", () => {
    if (watchState.localQueueIndex + 1 < watchState.localQueue.length && !watchState.localUpNextDismissed) {
      playNextLocalFile();
    }
  });

  const timelineWrap = $("#localTimelineWrap");
  const previewEl = $("#localThumbPreview");
  const thumbImg = $("#localThumbImg");
  const thumbTime = $("#localThumbTime");
  const thumbCh = $("#localThumbChapter");
  let scrubVideo = null;
  let scrubCanvas = null;
  let lastScrubSec = -1;

  if (stream.mode === "video" && stream.url) {
    scrubVideo = document.createElement("video");
    scrubVideo.src = stream.url;
    scrubVideo.muted = true;
    scrubVideo.preload = "metadata";
    scrubCanvas = document.createElement("canvas");
    scrubCanvas.width = 160;
    scrubCanvas.height = 90;
    scrubVideo.addEventListener("seeked", () => {
      if (!thumbImg || watchState.localSprites.length) return;
      try {
        const ctx = scrubCanvas.getContext("2d");
        ctx.drawImage(scrubVideo, 0, 0, 160, 90);
        thumbImg.style.backgroundImage = `url(${scrubCanvas.toDataURL("image/jpeg", 0.65)})`;
        thumbImg.style.backgroundSize = "cover";
        thumbImg.style.backgroundPosition = "center";
        thumbImg.style.width = "160px";
        thumbImg.style.height = "90px";
      } catch {}
    });
  }

  timelineWrap?.addEventListener("pointermove", (ev) => {
    const dur = Number(video.duration);
    if (!previewEl || !Number.isFinite(dur) || dur <= 0) return;
    const rect = timelineWrap.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
    const targetSec = ratio * dur;
    previewEl.hidden = false;
    previewEl.style.left = `${Math.max(84, Math.min(rect.width - 84, ratio * rect.width))}px`;
    if (thumbTime) thumbTime.textContent = formatTime(targetSec);
    if (thumbCh) {
      const ch = watchState.localChapters.find((c) => targetSec >= c.start && targetSec < c.end);
      thumbCh.textContent = ch ? ch.title : "";
    }
    const sprite = watchState.localSprites.find((s) => targetSec >= s.start && targetSec <= s.end);
    if (sprite && thumbImg) {
      thumbImg.style.width = `${sprite.w}px`;
      thumbImg.style.height = `${sprite.h}px`;
      thumbImg.style.backgroundImage = `url(${sprite.url})`;
      thumbImg.style.backgroundSize = "auto";
      thumbImg.style.backgroundPosition = `-${sprite.x}px -${sprite.y}px`;
    } else if (scrubVideo && Math.abs(targetSec - lastScrubSec) >= 1) {
      lastScrubSec = targetSec;
      scrubVideo.currentTime = targetSec;
    }
  });
  timelineWrap?.addEventListener("pointerleave", () => {
    if (previewEl) previewEl.hidden = true;
  });

  const triggerRipple = (side) => {
    const el = $(side === "left" ? "#localRippleLeft" : "#localRippleRight");
    if (!el) return;
    el.classList.remove("is-active");
    void el.offsetWidth;
    el.classList.add("is-active");
  };

  let lastTapTime = 0;
  let lastTapSide = "";
  let gestureStart = null;
  const gestureHud = $("#localGestureHud");
  let gestureHudTimer = 0;
  const showGestureHud = (label) => {
    if (!gestureHud) return;
    gestureHud.textContent = label;
    gestureHud.hidden = false;
    window.clearTimeout(gestureHudTimer);
    gestureHudTimer = window.setTimeout(() => { gestureHud.hidden = true; }, 900);
  };

  stage.addEventListener("pointerdown", (ev) => {
    if (ev.target.closest("#playerControls, #localSkipIntroBtn, #localUpNextOverlay, #openSubPanel, #localQualityMenu")) return;
    const rect = stage.getBoundingClientRect();
    const xPct = (ev.clientX - rect.left) / Math.max(1, rect.width);
    const side = xPct < 0.38 ? "left" : xPct > 0.62 ? "right" : "center";
    const now = Date.now();
    if (side !== "center" && side === lastTapSide && now - lastTapTime < 320) {
      const delta = side === "left" ? -10 : 10;
      video.currentTime = Math.max(0, Math.min(video.duration || 0, (video.currentTime || 0) + delta));
      triggerRipple(side);
      lastTapTime = 0;
      return;
    }
    lastTapTime = now;
    lastTapSide = side;
    gestureStart = {
      x: ev.clientX,
      y: ev.clientY,
      side: xPct < 0.5 ? "left" : "right",
      brightness: watchState.localBrightness || 1,
      volume: watchState.volume || 1,
      active: false
    };
  });

  stage.addEventListener("pointermove", (ev) => {
    if (!gestureStart) return;
    const dx = ev.clientX - gestureStart.x;
    const dy = gestureStart.y - ev.clientY;
    if (!gestureStart.active && Math.abs(dy) > 18 && Math.abs(dy) > Math.abs(dx) * 1.35) {
      gestureStart.active = true;
    }
    if (!gestureStart.active) return;
    const deltaNorm = dy / 180;
    if (gestureStart.side === "left") {
      const nextB = Math.max(0.3, Math.min(1.5, Number((gestureStart.brightness + deltaNorm).toFixed(2))));
      watchState.localBrightness = nextB;
      video.style.filter = `brightness(${nextB})`;
      showGestureHud(`Brightness ${Math.round(nextB * 100)}%`);
    } else {
      const nextV = Math.max(0, Math.min(1, Number((gestureStart.volume + deltaNorm).toFixed(2))));
      watchState.volume = nextV;
      watchState.isMuted = nextV === 0;
      video.volume = nextV;
      video.muted = watchState.isMuted;
      const vol = $("#playerVol");
      if (vol) {
        vol.value = String(nextV);
        vol.style.setProperty("--pct", `${nextV * 100}%`);
      }
      showGestureHud(`Volume ${Math.round(nextV * 100)}%`);
    }
  });

  const endGesture = () => { gestureStart = null; };
  stage.addEventListener("pointerup", endGesture);
  stage.addEventListener("pointercancel", endGesture);
}

function convertSubtitleToVtt(text, ext = "srt") {
  const clean = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/^\uFEFF/, "");
  if (ext === "vtt" || /^WEBVTT/i.test(clean.trim())) return clean;
  if (ext === "ass" || ext === "ssa") {
    const lines = ["WEBVTT", ""];
    const toVttTime = (t) => {
      const m = /^(\d+):(\d{2}):(\d{2})\.(\d{2})$/.exec(t.trim());
      if (!m) return "00:00:00.000";
      return `${m[1].padStart(2, "0")}:${m[2]}:${m[3]}.${m[4]}0`;
    };
    clean.split("\n").forEach((line) => {
      if (!/^Dialogue:/i.test(line)) return;
      const parts = line.replace(/^Dialogue:\s*/i, "").split(",");
      if (parts.length < 10) return;
      const start = toVttTime(parts[1]);
      const end = toVttTime(parts[2]);
      const body = parts.slice(9).join(",").replace(/\{[^}]*\}/g, "").replace(/\\N/gi, "\n").trim();
      if (body) lines.push(`${start} --> ${end}`, body, "");
    });
    return lines.join("\n");
  }
  if (typeof convertSrtToVtt === "function") return convertSrtToVtt(clean);
  return `WEBVTT\n\n${clean.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2")}`;
}

function addSubtitleBlobTrack(label, lang, vttText) {
  const blobUrl = URL.createObjectURL(new Blob([vttText], { type: "text/vtt" }));
  watchState.blobUrls.push(blobUrl);
  const subEntry = { label: label || "Custom Sub", lang: lang || "en", src: blobUrl, needsConvert: false };
  if (watchState.sourceKind === "local") {
    watchState.localSubtitles = [...watchState.localSubtitles, subEntry];
    watchState.activeTrackIndex = watchState.localSubtitles.length - 1;
  } else if (watchState.stream) {
    watchState.stream.subtitles = [...(watchState.stream.subtitles || []), subEntry];
    watchState.activeTrackIndex = watchState.stream.subtitles.length - 1;
  }
  watchState.ccEnabled = true;
  const video = $("#playerVideo");
  if (video) {
    const trackEl = document.createElement("track");
    trackEl.kind = "subtitles";
    trackEl.label = subEntry.label;
    trackEl.srclang = subEntry.lang;
    trackEl.src = blobUrl;
    trackEl.default = true;
    video.appendChild(trackEl);
    for (let i = 0; i < video.textTracks.length; i++) {
      video.textTracks[i].mode = i === video.textTracks.length - 1 ? "showing" : "disabled";
    }
    $("#ctrlCC")?.classList.add("is-active");
    const ccLangBtn = $("#ctrlCCLang");
    if (ccLangBtn) {
      ccLangBtn.hidden = false;
      ccLangBtn.textContent = subEntry.lang.toUpperCase().slice(0, 4);
    }
  }
}

async function handleLocalFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  const newVideos = [];
  for (const file of files) {
    const name = file.name || "Local media";
    const ext = (name.split(".").pop() || "").toLowerCase();
    if (["srt", "vtt", "ass", "ssa"].includes(ext)) {
      const text = await file.text();
      if (ext === "vtt" && /#xywh=/i.test(text)) {
        watchState.localSprites = parseSpriteVtt(text);
        showPlayerHud(`Loaded ${watchState.localSprites.length} sprite thumbs`);
        continue;
      }
      if (ext === "vtt" && /chapter|intro|act\s/i.test(name + text.slice(0, 200))) {
        const parsedCh = parseChaptersVtt(text);
        if (parsedCh.length) {
          watchState.localChapters = parsedCh;
          showPlayerHud(`Loaded ${parsedCh.length} chapters`);
          continue;
        }
      }
      const vtt = convertSubtitleToVtt(text, ext);
      addSubtitleBlobTrack(name.replace(/\.[^.]+$/, ""), "en", vtt);
      continue;
    }
    const url = URL.createObjectURL(file);
    watchState.blobUrls.push(url);
    newVideos.push({
      name,
      file,
      url,
      ext,
      mode: ext === "m3u8" ? "hls" : "video",
      size: file.size || 0
    });
  }
  if (newVideos.length) {
    if (watchState.localFile?.url) {
      try { URL.revokeObjectURL(watchState.localFile.url); } catch {}
    }
    watchState.localQueue = newVideos;
    watchState.localQueueIndex = 0;
    watchState.localFile = newVideos[0];
    watchState.localChapters = [];
    watchState.localSprites = [];
    watchState.localSkipIntroDismissed = false;
    watchState.localUpNextDismissed = false;
    watchState.localTranscoded = false;
    watchState.sourceKind = "local";
    watchState.mode = "stream";
    renderWatchPlayer();
  }
}

async function fetchToBlobUrl(url, mime) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}`);
  const buf = await res.arrayBuffer();
  return URL.createObjectURL(new Blob([buf], { type: mime }));
}

function loadExternalScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

async function transcodeLocalFileFallback(localEntry) {
  const stage = $("#playerStage");
  if (!stage || !localEntry?.file || watchState.localTranscoded) return;
  watchState.localTranscoded = true;

  stage.querySelector("#localDecodeOverlay")?.remove();
  const overlay = document.createElement("div");
  overlay.id = "localDecodeOverlay";
  overlay.className = "local-decode-overlay";
  overlay.innerHTML = `
    <div class="local-decode-card">
      <div class="local-decode-spinner" aria-hidden="true"></div>
      <h3>Decoding Audio / Container</h3>
      <p id="localDecodeMsg">Loading in-browser decoder for <strong>${esc(localEntry.name)}</strong>…</p>
      <div class="local-decode-bar"><div class="local-decode-fill" id="localDecodeFill" style="width:6%"></div></div>
      <div class="local-drop-actions">
        <button type="button" class="btn-ghost" id="localDecodePickBtn">Choose Another File</button>
      </div>
    </div>`;
  stage.appendChild(overlay);
  overlay.querySelector("#localDecodePickBtn")?.addEventListener("click", () => $("#localFileInput")?.click());

  const setMsg = (txt) => {
    const el = overlay.querySelector("#localDecodeMsg");
    if (el) el.textContent = txt;
  };
  const setPct = (pct) => {
    const el = overlay.querySelector("#localDecodeFill");
    if (el) el.style.width = `${Math.max(4, Math.min(100, Math.round(pct)))}%`;
  };

  try {
    await loadExternalScript("https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/umd/ffmpeg.js");
    const FFmpegNS = window.FFmpegWASM;
    if (!FFmpegNS?.FFmpeg) throw new Error("Decoder unavailable");
    const ffmpeg = new FFmpegNS.FFmpeg();
    ffmpeg.on("progress", ({ progress }) => {
      const pct = Math.max(8, Math.min(98, Math.round((Number(progress) || 0) * 100)));
      setPct(pct);
      setMsg(`Remuxing & decoding audio for browser playback… ${pct}%`);
    });

    setMsg("Initializing hardware-compatible decoder…");
    const [classWorkerURL, coreURL, wasmURL] = await Promise.all([
      fetchToBlobUrl("https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/umd/814.ffmpeg.js", "text/javascript"),
      fetchToBlobUrl("https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd/ffmpeg-core.js", "text/javascript"),
      fetchToBlobUrl("https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd/ffmpeg-core.wasm", "application/wasm")
    ]);
    await ffmpeg.load({ classWorkerURL, coreURL, wasmURL });

    const inName = `input.${localEntry.ext || "mkv"}`;
    const bytes = new Uint8Array(await localEntry.file.arrayBuffer());
    await ffmpeg.writeFile(inName, bytes);

    setMsg("Remuxing video & converting audio to AAC…");
    let code = await ffmpeg.exec(["-i", inName, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "out.mp4"]);
    let outData = code === 0 ? await ffmpeg.readFile("out.mp4").catch(() => null) : null;

    if (!outData || !outData.length) {
      setMsg("Transcoding video & audio to H.264/AAC MP4…");
      code = await ffmpeg.exec(["-i", inName, "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "out.mp4"]);
      outData = code === 0 ? await ffmpeg.readFile("out.mp4").catch(() => null) : null;
    }

    if (!outData || !outData.length) throw new Error("Could not decode file");
    const outUrl = URL.createObjectURL(new Blob([outData.buffer], { type: "video/mp4" }));
    watchState.blobUrls.push(outUrl);
    watchState.localFile = { ...localEntry, url: outUrl, ext: "mp4", mode: "video" };
    try { ffmpeg.terminate(); } catch {}
    renderWatchPlayer();
  } catch (err) {
    console.error("In-browser decode error:", err);
    setMsg("Could not decode this file in browser (file may be too large for WASM memory or offline). Try MP4/WebM or H.264/AAC MKV.");
    setPct(100);
  }
}

function ensureAudioEnhancer(video) {
  if (!video || watchState.audioSource) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const source = ctx.createMediaElementSource(video);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -24;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    const gain = ctx.createGain();
    gain.gain.value = watchState.audioBoost || 1;
    source.connect(comp);
    comp.connect(gain);
    gain.connect(ctx.destination);
    watchState.audioCtx = ctx;
    watchState.audioSource = source;
    watchState.audioGain = gain;
  } catch {}
}

async function searchOpenSubtitles(query, lang = "eng") {
  watchState.openSubLoading = true;
  watchState.openSubError = "";
  renderOpenSubPanel();
  try {
    const imdbId = watchState.details?.external_ids?.imdb_id || "";
    const results = [];
    if (imdbId) {
      const stremioType = watchState.type === "tv" ? "series" : "movie";
      const stremioId = watchState.type === "tv"
        ? `${imdbId}:${watchState.season}:${watchState.episode}`
        : imdbId;
      const res = await fetch(`https://opensubtitles-v3.strem.io/subtitles/${stremioType}/${stremioId}.json`);
      if (res.ok) {
        const data = await res.json();
        (data?.subtitles || []).forEach((s) => {
          if (lang !== "all" && s.lang && !String(s.lang).toLowerCase().startsWith(lang.slice(0, 2))) return;
          results.push({
            id: s.id || s.url,
            name: `${watchState.title || "Subtitle"} (${String(s.lang || "en").toUpperCase()})`,
            lang: String(s.lang || "en").slice(0, 3),
            url: s.url
          });
        });
      }
    }
    if (!results.length && query) {
      const cleanQ = encodeURIComponent(query.trim());
      const langSlug = lang === "all" ? "" : `/sublanguageid-${encodeURIComponent(lang)}`;
      const res = await fetch(`https://rest.opensubtitles.org/search/query-${cleanQ}${langSlug}`, {
        headers: { "X-User-Agent": "TemporaryUserAgent" }
      });
      if (res.ok) {
        const list = await res.json();
        (Array.isArray(list) ? list : []).slice(0, 20).forEach((item) => {
          const dl = item.SubDownloadLink ? String(item.SubDownloadLink).replace(/\.gz$/, "") : "";
          if (!dl) return;
          results.push({
            id: item.IDSubtitleFile || dl,
            name: item.SubFileName || item.MovieName || query,
            lang: item.ISO639 || "en",
            url: dl
          });
        });
      }
    }
    watchState.openSubResults = results.slice(0, 24);
    if (!watchState.openSubResults.length) {
      watchState.openSubError = "No subtitles found. Try a shorter title or load a local .srt/.vtt/.ass file.";
    }
  } catch {
    watchState.openSubError = "OpenSubtitles request blocked or offline. You can load a local .srt/.vtt/.ass file below.";
  }
  watchState.openSubLoading = false;
  renderOpenSubPanel();
}

function renderOpenSubPanel() {
  const panel = $("#openSubPanel");
  if (!panel) return;
  panel.hidden = !watchState.openSubOpen;
  if (!watchState.openSubOpen) return;
  const listEl = $("#openSubList");
  const statusEl = $("#openSubStatus");
  if (statusEl) {
    statusEl.textContent = watchState.openSubLoading
      ? "Searching OpenSubtitlesâ€¦"
      : watchState.openSubError || (watchState.openSubResults.length ? `${watchState.openSubResults.length} subtitles ready` : "Search OpenSubtitles or upload a local subtitle.");
  }
  if (listEl) {
    listEl.innerHTML = watchState.openSubResults.map((sub, idx) => `
      <button type="button" class="opensub-item" data-opensub-idx="${idx}">
        <span class="opensub-item-name">${esc(sub.name)}</span>
        <span class="opensub-item-lang">${esc(String(sub.lang || "en").toUpperCase())}</span>
      </button>
    `).join("");
  }
}

async function hydrateSubtitleTracks(video, subtitles, seq) {
  if (!video || !Array.isArray(subtitles) || !subtitles.length) return;
  for (let i = 0; i < subtitles.length; i++) {
    const sub = subtitles[i];
    if (!sub.needsConvert) continue;
    try {
      const res = await fetch(sub.src);
      if (seq !== watchState.seq || !res.ok) continue;
      const text = await res.text();
      if (seq !== watchState.seq) continue;
      const vtt = convertSrtToVtt(text);
      const blobUrl = URL.createObjectURL(new Blob([vtt], { type: "text/vtt" }));
      watchState.blobUrls.push(blobUrl);
      const trackEl = video.querySelectorAll("track")[i];
      if (trackEl) trackEl.src = blobUrl;
    } catch {}
  }
}

function wireWatchControls(streamSeq) {
  const video = $("#playerVideo");
  const seek = $("#playerSeek");
  const vol = $("#playerVol");
  const timeEl = $("#playerTime");
  const playBtn = $("#ctrlPlay");
  const centerPlay = $("#playerCenterPlay");
  const ccLangBtn = $("#ctrlCCLang");
  const stream = watchState.stream;

  const VOL_ON_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  const VOL_OFF_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  const stage = $("#playerStage");
  const wakeStage = () => {
    if (!stage) return;
    stage.classList.remove("is-idle");
    window.clearTimeout(watchState.idleTimer);
    if (video && !video.paused) {
      watchState.idleTimer = window.setTimeout(() => {
        stage.classList.add("is-idle");
      }, 2600);
    }
  };
  stage?.addEventListener("mousemove", wakeStage);
  stage?.addEventListener("pointerdown", wakeStage);
  wakeStage();

  const updatePlayIcons = (playing) => {
    watchState.isPlaying = playing;
    const icon = playing ? '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>' : '<path d="M8 5v14l11-7z"/>';
    if (playBtn) playBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icon}</svg>`;
    if (centerPlay) centerPlay.innerHTML = `<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icon}</svg>`;
    if (playing) wakeStage();
    else {
      stage?.classList.remove("is-idle");
      window.clearTimeout(watchState.idleTimer);
    }
  };

  const togglePlay = () => {
    if (video) {
      if (video.paused) {
        video.play().catch(() => {});
        showPlayerHud("Play");
      } else {
        video.pause();
        showPlayerHud("Paused");
      }
    } else {
      updatePlayIcons(!watchState.isPlaying);
    }
  };

  if (playBtn) playBtn.addEventListener("click", togglePlay);
  if (centerPlay) centerPlay.addEventListener("click", togglePlay);

  const seekPlayerBy = (deltaSec, zone) => {
    if (video) {
      const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : Infinity;
      video.currentTime = Math.max(0, Math.min(dur, (video.currentTime || 0) + deltaSec));
    }
    const label = deltaSec < 0 ? `Â« ${Math.abs(deltaSec)}s` : `${deltaSec}s Â»`;
    showPlayerHud(label);
    const pulseEl = $("#playerGesturePulse");
    if (pulseEl) {
      pulseEl.dataset.zone = zone || (deltaSec < 0 ? "left" : "right");
      pulseEl.textContent = label;
      pulseEl.hidden = false;
      pulseEl.classList.remove("is-active");
      void pulseEl.offsetWidth;
      pulseEl.classList.add("is-active");
      window.clearTimeout(watchState.gesturePulseTimer);
      watchState.gesturePulseTimer = window.setTimeout(() => {
        pulseEl.classList.remove("is-active");
        pulseEl.hidden = true;
      }, 480);
    }
  };

  let singleTapTimer = 0;
  let lastTapTime = 0;
  let lastTapX = 0;
  let lastTapY = 0;

  const handleStageDoubleGesture = (clientX) => {
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const width = rect.width || 1;
    const relX = (clientX - rect.left) / width;
    if (relX < 0.34) {
      seekPlayerBy(-10, "left");
    } else if (relX > 0.66) {
      seekPlayerBy(10, "right");
    } else {
      toggleWatchFullscreen();
    }
  };

  if (stage) {
    stage.addEventListener("dblclick", (ev) => {
      if (ev.target.closest(".player-controls, button, input, select, a")) return;
      ev.preventDefault();
      window.clearTimeout(singleTapTimer);
      handleStageDoubleGesture(ev.clientX);
    });

    stage.addEventListener("touchend", (ev) => {
      if (ev.target.closest(".player-controls, button, input, select, a")) return;
      const touch = ev.changedTouches && ev.changedTouches[0];
      if (!touch) return;
      const now = Date.now();
      const dt = now - lastTapTime;
      const dx = Math.abs(touch.clientX - lastTapX);
      const dy = Math.abs(touch.clientY - lastTapY);
      if (dt > 0 && dt < 320 && dx < 48 && dy < 48) {
        ev.preventDefault();
        window.clearTimeout(singleTapTimer);
        lastTapTime = 0;
        handleStageDoubleGesture(touch.clientX);
      } else {
        lastTapTime = now;
        lastTapX = touch.clientX;
        lastTapY = touch.clientY;
      }
    }, { passive: false });
  }

  if (video) {
    video.addEventListener("click", (ev) => {
      if (ev.detail === 1) {
        window.clearTimeout(singleTapTimer);
        singleTapTimer = window.setTimeout(() => {
          togglePlay();
        }, 230);
      } else if (ev.detail >= 2) {
        window.clearTimeout(singleTapTimer);
      }
    });
  }

  $("#ctrlBack10")?.addEventListener("click", () => {
    seekPlayerBy(-10, "left");
  });
  $("#ctrlFwd10")?.addEventListener("click", () => {
    seekPlayerBy(10, "right");
  });

  $("#ctrlMute")?.addEventListener("click", () => {
    watchState.isMuted = !watchState.isMuted;
    if (video) video.muted = watchState.isMuted;
    const muted = watchState.isMuted || watchState.volume === 0;
    $("#ctrlMute").innerHTML = muted ? VOL_OFF_ICON : VOL_ON_ICON;
    showPlayerHud(muted ? "Muted" : `Vol ${Math.round(watchState.volume * 100)}%`);
    if (vol) {
      const displayVol = watchState.isMuted ? 0 : watchState.volume;
      vol.value = String(displayVol);
      vol.style.setProperty("--pct", `${displayVol * 100}%`);
    }
  });

  vol?.addEventListener("input", (e) => {
    const val = Number(e.target.value);
    watchState.volume = val;
    watchState.isMuted = val === 0;
    if (video) {
      video.volume = val;
      video.muted = val === 0;
    }
    vol.style.setProperty("--pct", `${val * 100}%`);
    const muteBtn = $("#ctrlMute");
    if (muteBtn) muteBtn.innerHTML = watchState.isMuted ? VOL_OFF_ICON : VOL_ON_ICON;
    showPlayerHud(watchState.isMuted ? "Muted" : `Vol ${Math.round(val * 100)}%`);
  });

  $("#ctrlSpeed")?.addEventListener("click", () => {
    const speeds = [0.75, 1, 1.25, 1.5, 2];
    const next = speeds[(speeds.indexOf(watchState.speed) + 1) % speeds.length];
    watchState.speed = next;
    if (video) video.playbackRate = next;
    $("#ctrlSpeed").textContent = `${next}x`;
    showPlayerHud(`Speed ${next}x`);
  });

  $("#ctrlQuality")?.addEventListener("click", () => {
    if (!watchState.hlsInstance || !watchState.qualities.length) return;
    const idx = watchState.qualities.findIndex((q) => q.key === watchState.activeQualityKey);
    const next = watchState.qualities[(idx + 1) % watchState.qualities.length];
    if (!next) return;
    watchState.activeQualityKey = next.key;
    watchState.hlsInstance.currentLevel = next.key === "auto" ? -1 : Number(next.key);
    $("#ctrlQuality").textContent = getActiveHlsQualityLabel();
  });

  const renderSubtitles = () => {
    const box = $("#playerSubtitles");
    if (!box || !video) return;
    if (!watchState.ccEnabled) {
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
    const tracks = Array.from(video.textTracks);
    const safeIdx = tracks.length ? ((watchState.activeTrackIndex % tracks.length) + tracks.length) % tracks.length : 0;
    watchState.activeTrackIndex = safeIdx;
    tracks.forEach((track, idx) => {
      track.mode = watchState.ccEnabled && idx === safeIdx ? "hidden" : "disabled";
    });
    if (ccLangBtn) {
      ccLangBtn.hidden = tracks.length <= 1;
      const activeSub = (stream?.subtitles || [])[safeIdx];
      ccLangBtn.textContent = (activeSub?.lang || tracks[safeIdx]?.language || "SUB").toUpperCase().slice(0, 4);
    }
    renderSubtitles();
  };

  $("#ctrlCC")?.addEventListener("click", () => {
    watchState.ccEnabled = !watchState.ccEnabled;
    $("#ctrlCC").classList.toggle("is-active", watchState.ccEnabled);
    syncTextTracks();
  });

  ccLangBtn?.addEventListener("click", () => {
    if (!video?.textTracks?.length) return;
    watchState.ccEnabled = true;
    $("#ctrlCC")?.classList.add("is-active");
    watchState.activeTrackIndex = (watchState.activeTrackIndex + 1) % video.textTracks.length;
    syncTextTracks();
  });

  $("#ctrlTheater")?.addEventListener("click", toggleTheaterMode);
  $("#barTheaterBtn")?.addEventListener("click", toggleTheaterMode);
  $("#lightsOffBtn")?.addEventListener("click", () => setLightsOff(!watchState.lightsOff));
  $("#likeBtn")?.addEventListener("click", () => toggleTitleVote("like"));
  $("#dislikeBtn")?.addEventListener("click", () => toggleTitleVote("dislike"));

  const localInput = $("#localFileInput");
  $("#localBrowseBtn")?.addEventListener("click", () => localInput?.click());
  $("#ctrlLocalFile")?.addEventListener("click", () => localInput?.click());
  localInput?.addEventListener("change", (ev) => handleLocalFiles(ev.target.files));

  const dropStage = $("#playerStage");
  if (dropStage) {
    dropStage.addEventListener("dragover", (ev) => {
      ev.preventDefault();
      dropStage.classList.add("is-drag-over");
    });
    dropStage.addEventListener("dragleave", () => dropStage.classList.remove("is-drag-over"));
    dropStage.addEventListener("drop", (ev) => {
      ev.preventDefault();
      dropStage.classList.remove("is-drag-over");
      if (ev.dataTransfer?.files?.length) handleLocalFiles(ev.dataTransfer.files);
    });
  }

  $("#ctrlBoost")?.addEventListener("click", () => {
    const levels = [1, 1.5, 2];
    const next = levels[(levels.indexOf(watchState.audioBoost || 1) + 1) % levels.length];
    watchState.audioBoost = next;
    if (video) ensureAudioEnhancer(video);
    if (watchState.audioCtx?.state === "suspended") watchState.audioCtx.resume().catch(() => {});
    if (watchState.audioGain) watchState.audioGain.gain.value = next;
    const boostBtn = $("#ctrlBoost");
    if (boostBtn) {
      boostBtn.textContent = `${Math.round(next * 100)}%`;
      boostBtn.classList.toggle("is-active", next > 1);
    }
    showPlayerHud(`Audio Boost ${Math.round(next * 100)}%`);
  });

  $("#ctrlPip")?.addEventListener("click", async () => {
    if (!video || !document.pictureInPictureEnabled) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await video.requestPictureInPicture();
    } catch {}
  });

  $("#ctrlOpenSub")?.addEventListener("click", () => {
    watchState.openSubOpen = !watchState.openSubOpen;
    $("#ctrlOpenSub")?.classList.toggle("is-active", watchState.openSubOpen);
    renderOpenSubPanel();
    if (watchState.openSubOpen && !watchState.openSubResults.length && !watchState.openSubLoading) {
      const q = $("#openSubQuery")?.value || watchState.title || "";
      const l = $("#openSubLang")?.value || "eng";
      if (q || watchState.details?.external_ids?.imdb_id) searchOpenSubtitles(q, l);
    }
  });

  $("#localOpenSubQuickBtn")?.addEventListener("click", () => {
    watchState.openSubOpen = true;
    renderOpenSubPanel();
  });

  $("#openSubForm")?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    searchOpenSubtitles($("#openSubQuery")?.value || "", $("#openSubLang")?.value || "eng");
  });

  $("#openSubUploadBtn")?.addEventListener("click", () => $("#openSubFileInput")?.click());
  $("#openSubFileInput")?.addEventListener("change", async (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    const ext = (file.name.split(".").pop() || "srt").toLowerCase();
    const vtt = convertSubtitleToVtt(await file.text(), ext);
    addSubtitleBlobTrack(file.name.replace(/\.[^.]+$/, ""), "en", vtt);
    watchState.openSubOpen = false;
    $("#ctrlOpenSub")?.classList.remove("is-active");
    renderOpenSubPanel();
  });

  const shiftActiveSubtitleCues = (delta) => {
    watchState.subOffsetSec = Number((watchState.subOffsetSec + delta).toFixed(1));
    const lbl = $("#openSubSyncLabel");
    if (lbl) lbl.textContent = `${watchState.subOffsetSec >= 0 ? "+" : ""}${watchState.subOffsetSec.toFixed(1)}s`;
    if (video?.textTracks?.length) {
      for (const track of video.textTracks) {
        if (!track.cues) continue;
        for (const cue of track.cues) {
          cue.startTime = Math.max(0, cue.startTime + delta);
          cue.endTime = Math.max(cue.startTime + 0.2, cue.endTime + delta);
        }
      }
      renderSubtitles();
    }
  };
  $("#openSubSyncMinus")?.addEventListener("click", () => shiftActiveSubtitleCues(-0.5));
  $("#openSubSyncPlus")?.addEventListener("click", () => shiftActiveSubtitleCues(0.5));

  $("#openSubList")?.addEventListener("click", async (ev) => {
    const btn = ev.target.closest("[data-opensub-idx]");
    if (!btn) return;
    const item = watchState.openSubResults[Number(btn.dataset.opensubIdx)];
    if (!item?.url) return;
    const statusEl = $("#openSubStatus");
    if (statusEl) statusEl.textContent = "Downloading subtitleâ€¦";
    try {
      const res = await fetch(item.url);
      if (!res.ok) throw new Error("Failed");
      const text = await res.text();
      const vtt = convertSubtitleToVtt(text, item.url.endsWith(".vtt") ? "vtt" : "srt");
      addSubtitleBlobTrack(item.name, item.lang || "en", vtt);
      watchState.openSubOpen = false;
      $("#ctrlOpenSub")?.classList.remove("is-active");
      renderOpenSubPanel();
      showPlayerHud(`Loaded ${item.lang?.toUpperCase() || "Sub"} subtitles`);
    } catch {
      if (statusEl) statusEl.textContent = "Could not download this subtitle directly. Try another result or Load File.";
    }
  });

  if (!wireWatchControls._fsListenersBound) {
    document.addEventListener("fullscreenchange", syncWatchFsUi);
    document.addEventListener("webkitfullscreenchange", syncWatchFsUi);
    wireWatchControls._fsListenersBound = true;
  }
  syncWatchFsUi();
  syncActionBarUi();

  $("#ctrlFs")?.addEventListener("click", toggleWatchFullscreen);
  $("#barFsBtn")?.addEventListener("click", toggleWatchFullscreen);

  if (video) {
    if (watchState.sourceKind === "local") {
      wireLocalProPlayer(video, stream);
    }
    video.volume = watchState.volume;
    video.muted = watchState.isMuted;
    video.playbackRate = watchState.speed;

    if (stream?.mode === "hls") {
      hydrateHlsPlayer(video, stream);
    }
    if (stream?.subtitles?.length) {
      hydrateSubtitleTracks(video, stream.subtitles, streamSeq);
    }

    for (const track of video.textTracks || []) {
      track.addEventListener("cuechange", renderSubtitles);
    }
    video.textTracks?.addEventListener?.("addtrack", (ev) => {
      if (!ev.track) return;
      ev.track.addEventListener("cuechange", renderSubtitles);
      syncTextTracks();
    });
    syncTextTracks();

    video.addEventListener("loadedmetadata", () => {
      const badge = $("#ctrlDecodeBadge");
      if (badge) {
        const h = Number(video.videoHeight) || 0;
        const label = h >= 2100 ? "4K Â· HW" : h >= 1000 ? "1080p Â· HW" : h >= 700 ? "720p Â· HW" : h > 0 ? `${h}p Â· HW` : "HW";
        badge.textContent = label;
        badge.hidden = false;
      }
      const duration = Number(video.duration);
      if (!Number.isFinite(duration) || duration <= 0) return;
      watchState.progressSupported = true;
      watchState.lastKnownDuration = duration;
      const resumeAt = Math.max(0, Number(watchState.resumeSeconds) || 0);
      if (resumeAt > 0 && video.currentTime < 1) {
        video.currentTime = Math.min(resumeAt, Math.max(0, duration - 1));
      }
      setPlaybackStatus("Playback progress sync is ready.");
    });
    video.addEventListener("error", () => {
      if (watchState.sourceKind === "local") {
        if (!watchState.localTranscoded && watchState.localFile?.file) {
          transcodeLocalFileFallback(watchState.localFile);
        } else {
          setPlaybackStatus("This codec/container could not be decoded. Try MP4/WebM or H.264/AAC MKV.");
        }
      }
    });
    video.addEventListener("play", () => {
      if (watchState.audioBoost > 1) ensureAudioEnhancer(video);
      if (watchState.audioCtx?.state === "suspended") watchState.audioCtx.resume().catch(() => {});
      updatePlayIcons(true);
      const context = watchState.renderedPlaybackContext;
      if (context && watchState.progressSupported) {
        ensureViewingSession(context).catch(() => {});
        startPlaybackSaveTimer();
      }
    });
    video.addEventListener("pause", () => {
      updatePlayIcons(false);
      saveCurrentPlaybackSnapshot();
    });
    video.addEventListener("ended", () => {
      watchState.lastKnownCurrentTime = Number(video.duration) || watchState.lastKnownCurrentTime;
      watchState.lastKnownDuration = Number(video.duration) || watchState.lastKnownDuration;
      savePlaybackEntry(
        watchState.renderedPlaybackContext,
        watchState.lastKnownCurrentTime,
        watchState.lastKnownDuration,
        true,
        { force: true }
      );
      const settings = window.APSettings?.get?.() || {};
      if (settings.autoPlayNext !== false && (watchState.type === "tv" || watchState.type === "anime")) {
        const nextEp = (watchState.episodes || []).find((ep) => Number(ep.episode_number) === Number(watchState.episode) + 1);
        if (nextEp) {
          const stage = $("#playerStage");
          if (stage) {
            stage.querySelector(".player-next-countdown")?.remove();
            let remaining = Math.max(3, Number(settings.countdownSeconds) || 10);
            const box = document.createElement("div");
            box.className = "player-next-countdown";
            const playNext = () => {
              window.clearInterval(timerId);
              box.remove();
              const nextBtn = document.querySelector(`[data-player-episode="${nextEp.episode_number}"]`);
              if (nextBtn) nextBtn.click();
            };
            box.innerHTML = `
              <strong>Up Next: Episode ${nextEp.episode_number}</strong>
              <span>Starting in <b data-cd>${remaining}</b>s</span>
              <div class="player-next-actions">
                <button type="button" class="btn-ghost" data-next-cancel>Cancel</button>
                <button type="button" class="btn" data-next-now>Play Now</button>
              </div>`;
            stage.appendChild(box);
            const timerId = window.setInterval(() => {
              remaining -= 1;
              const cdEl = box.querySelector("[data-cd]");
              if (cdEl) cdEl.textContent = String(Math.max(0, remaining));
              if (remaining <= 0) playNext();
            }, 1000);
            box.querySelector("[data-next-cancel]")?.addEventListener("click", () => {
              window.clearInterval(timerId);
              box.remove();
            });
            box.querySelector("[data-next-now]")?.addEventListener("click", playNext);
          }
        }
      }
    });
    video.addEventListener("timeupdate", () => {
      const duration = Number(video.duration);
      if (Number.isFinite(duration) && duration > 0) {
        watchState.progressSupported = true;
        watchState.lastKnownCurrentTime = Math.max(0, Number(video.currentTime) || 0);
        watchState.lastKnownDuration = duration;
        watchState.resumeSeconds = watchState.lastKnownCurrentTime;
        savePlaybackEntry(
          watchState.renderedPlaybackContext,
          watchState.lastKnownCurrentTime,
          duration,
          watchState.lastKnownCurrentTime >= duration - 1
        );
      }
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

function getAdjacentEpisodes() {
  const list = watchState.episodes || [];
  const idx = list.findIndex((ep) => ep.episode_number === watchState.episode);
  return {
    prev: idx > 0 ? list[idx - 1] : null,
    next: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null
  };
}

function renderSourcesAndDownloadsHtml() {
  const inTrailer = watchState.mode === "trailer";
  const savedApiBase = getTmdbEmbedApiBase();
  const providers = getTmdbEmbedProvidersList();

  let directListHtml = "";
  if (watchState.downloadDrawerOpen) {
    const providerOptions = [
      `<option value="all" ${watchState.embedApiProvider === "all" ? "selected" : ""}>All 13 Built-in Providers</option>`,
      ...providers.map(
        (p) => `<option value="${esc(p.id)}" ${watchState.embedApiProvider === p.id ? "selected" : ""}>${esc(p.name)}</option>`
      )
    ].join("");

    let streamRowsHtml = "";
    if (watchState.embedApiLoading) {
      streamRowsHtml = `<p class="note">Fetching direct streams &amp; download links from TMDB-Embed-APIâ€¦</p>`;
    } else if (watchState.embedApiError) {
      streamRowsHtml = `<p class="direct-api-msg is-error">${esc(watchState.embedApiError)}</p>`;
    } else if (watchState.directStreams.length) {
      streamRowsHtml = `
        <div class="direct-streams-list">
          ${watchState.directStreams
            .map((st, idx) => {
              const isPlaying = watchState.sourceKind === "direct" && watchState.activeDirectIndex === idx && !inTrailer;
              const dlAction = st.downloadable
                ? `<a class="player-server-pill is-dl-ready" href="${esc(st.url)}" download target="_blank" rel="noopener">Download MP4</a>`
                : `<button type="button" class="player-server-pill" data-copy-stream="${esc(st.url)}">Copy HLS Link</button>`;
              return `
                <div class="direct-stream-row ${isPlaying ? "is-active" : ""}">
                  <div class="direct-stream-meta">
                    <span class="direct-stream-title">${esc(st.title)}</span>
                    <div class="direct-stream-badges">
                      <span class="source-chip-badge">${esc(st.quality)}</span>
                      <span class="source-chip-badge">${esc(st.provider)}</span>
                      <span class="source-chip-badge">${st.mode === "hls" ? "HLS" : "MP4"}</span>
                    </div>
                  </div>
                  <div class="direct-stream-actions">
                    <button type="button" class="player-server-pill ${isPlaying ? "is-active" : ""}" data-play-direct="${idx}">${isPlaying ? "Playing" : "Play"}</button>
                    ${dlAction}
                  </div>
                </div>`;
            })
            .join("")}
        </div>`;
    } else if (savedApiBase) {
      streamRowsHtml = `<p class="note">Click <strong>Fetch Download Links</strong> to scan 13 built-in direct providers.</p>`;
    } else {
      streamRowsHtml = `<p class="note">Connect a self-hosted <code>Inside4ndroid/TMDB-Embed-API</code> URL (e.g. <code>http://localhost:8787</code>) for direct MP4 downloads, or use <strong>SuperEmbed</strong> video hosts above.</p>`;
    }

    directListHtml = `
      <div class="download-drawer" id="downloadPanel">
        <div class="download-drawer-head">
          <div>
            <h4>Direct Streams &amp; Downloads <span class="source-chip-badge">TMDB-Embed-API (13 Providers)</span></h4>
          </div>
          ${savedApiBase ? `<span class="direct-api-status">Connected: <strong>${esc(savedApiBase)}</strong></span>` : ""}
        </div>
        <form id="tmdbEmbedApiForm" class="download-api-form">
          <input id="tmdbEmbedApiUrlInput" type="url" placeholder="https://your-tmdb-embed-api.example or http://localhost:8787" value="${esc(savedApiBase)}">
          <select id="tmdbEmbedProviderSelect" aria-label="TMDB-Embed-API provider">${providerOptions}</select>
          <button type="submit" class="player-server-pill is-active">Fetch Download Links</button>
        </form>
        ${streamRowsHtml}
      </div>`;
  }

  return watchState.downloadDrawerOpen
    ? `<section class="watch-sources-card" aria-label="Direct streams and downloads">${directListHtml}</section>`
    : "";
}

function renderWatchPlayer() {
  destroyPlaybackResources();
  watchState.renderId += 1;
  const host = $("#watchPlayerArea");
  const servers = getWatchServers();
  const isSeries = watchState.type === "tv" || watchState.type === "anime";
  const isAnime = watchState.type === "anime";
  const inTrailer = watchState.mode === "trailer" && Boolean(watchState.activeTrailerKey || watchState.trailerKey);
  const activeTrailerKey = watchState.activeTrailerKey || watchState.trailerKey;
  const isLocalMode = !inTrailer && watchState.sourceKind === "local";
  const stream = isLocalMode
    ? (watchState.localFile
        ? { url: watchState.localFile.url, mode: watchState.localFile.mode, subtitles: watchState.localSubtitles }
        : { url: "", mode: "local-picker", subtitles: [] })
    : (watchState.stream || { url: "", mode: "pending", subtitles: [] });
  const isCinelite = !isAnime && !isLocalMode && watchState.playerType === "cinelite" && !inTrailer;
  const playbackContext = !inTrailer ? getPlaybackContext() : null;
  const contextChanged = Boolean(watchState.renderedPlaybackContext && playbackContext?.playback_key !== watchState.renderedPlaybackContext.playback_key);
  const playerChanged = watchState.renderedPlayerType && watchState.renderedPlayerType !== watchState.playerType;
  if (contextChanged || playerChanged) {
    watchState.progressSupported = false;
    watchState.lastProgressSavedAt = 0;
    window.clearInterval(watchState.progressSaveInterval);
    watchState.progressSaveInterval = 0;
  }
  if (contextChanged) {
    watchState.viewingSessionId = "";
    watchState.viewingSessionKey = "";
    watchState.viewingSessionPending = null;
    if (watchState.progressLoadedForKey !== (playbackContext?.playback_key || "")) {
      watchState.lastKnownCurrentTime = 0;
      watchState.lastKnownDuration = 0;
    }
  }
  watchState.renderedPlaybackContext = playbackContext;
  watchState.renderedPlayerType = watchState.playerType;

  const activeServerName = isLocalMode
    ? (watchState.localFile?.name || "Local File")
    : isCinelite
      ? "Cinelite"
      : watchState.playerType === "nexplay" && watchState.sourceKind === "direct"
      ? (watchState.directStreams[watchState.activeDirectIndex]?.name || "Direct MP4/HLS")
      : watchState.playerType === "nexplay"
        ? (servers[watchState.serverIndex]?.name || "NexPlay")
        : "Player";

  const subTitle = inTrailer
    ? `${isAnime ? "Anime" : isSeries ? "TV Series" : "Movie"} Â· Official Trailer`
    : isAnime
      ? `Anime Â· Ep ${watchState.episode} Â· ${activeServerName}`
      : isSeries
        ? `TV Series Â· S${watchState.season} E${watchState.episode}${watchState.episodeName ? ` â€” ${watchState.episodeName}` : ""} Â· ${activeServerName}`
        : `Movie${watchState.year ? ` Â· ${watchState.year}` : ""} Â· ${activeServerName}`;

  const playerSourceSelector = sourceDropdownMarkup(inTrailer, isAnime);

  const backdropImg = watchState.backdrop
    ? `<img class="player-backdrop" src="${esc(getImgSrc(watchState.backdrop, "w1280"))}" alt="">`
    : "";

  let stageMedia = "";
  let stageClass = "";
  const isIframeLike = inTrailer || isCinelite || stream.mode === "iframe";
  const isNativePlayer = !inTrailer && (stream.mode === "video" || stream.mode === "hls");

  if (isCinelite) {
    stageClass = "has-iframe";
    stageMedia = `<iframe id="cinelitePlayerFrame" class="player-iframe" src="${esc(buildCineliteEmbedUrl())}" width="640" height="360" title="${esc(watchState.title)} - Cinelite player" referrerpolicy="no-referrer" allow="autoplay; fullscreen; encrypted-media; picture-in-picture; presentation" allowfullscreen></iframe>`;
  } else if (inTrailer) {
    stageClass = "has-iframe";
    stageMedia = `<iframe class="player-iframe" src="https://www.youtube-nocookie.com/embed/${esc(activeTrailerKey)}?autoplay=1&rel=0" title="${esc(watchState.title)} â€” Trailer" referrerpolicy="no-referrer" allow="autoplay; fullscreen; encrypted-media; picture-in-picture; presentation" allowfullscreen></iframe>`;
  } else if (stream.mode === "iframe") {
    stageClass = "has-iframe";
    stageMedia = `<iframe id="nexplayPlayerFrame" class="player-iframe" src="${esc(stream.url)}" title="${esc(watchState.title)} â€” ${esc(activeServerName)}" referrerpolicy="no-referrer" allow="autoplay; fullscreen; encrypted-media; picture-in-picture; presentation" allowfullscreen></iframe>`;
  } else if (isNativePlayer) {
    stageClass = isLocalMode ? "has-video is-local-pro" : "has-video";
    const settings = window.APSettings?.get?.() || {};
    const prefSub = String(settings.subtitleLanguage || "English").toLowerCase();
    if (prefSub === "off") {
      watchState.ccEnabled = false;
    } else if (stream.subtitles?.length && watchState.activeTrackIndex === 0) {
      const matchedIdx = stream.subtitles.findIndex((t) =>
        String(t.label || t.lang || "").toLowerCase().includes(prefSub.slice(0, 3))
      );
      if (matchedIdx >= 0) watchState.activeTrackIndex = matchedIdx;
    }
    const tracks = (stream.subtitles || [])
      .map(
        (t, idx) =>
          `<track kind="subtitles" label="${esc(t.label || `Sub ${idx + 1}`)}" srclang="${esc(t.lang || "en")}" src="${esc(t.needsConvert ? "" : t.src)}" ${idx === watchState.activeTrackIndex && watchState.ccEnabled ? "default" : ""}>`
      )
      .join("");
    const corsAttr = stream.subtitles?.length ? ' crossorigin="anonymous"' : "";
    const autoPlayAttr = settings.startPlayingRightAway === false ? "" : " autoplay";
    const srcAttr = stream.mode === "video" ? ` src="${esc(stream.url)}"${autoPlayAttr}` : "";
    stageMedia = `
      <video id="playerVideo" class="player-video"${srcAttr}${corsAttr} playsinline>${tracks}</video>
      <div class="player-subtitles" id="playerSubtitles" aria-live="polite" hidden></div>
      ${isLocalMode ? `
        <div class="local-ripple local-ripple-left" id="localRippleLeft" aria-hidden="true"><span>« 10s</span></div>
        <div class="local-ripple local-ripple-right" id="localRippleRight" aria-hidden="true"><span>10s »</span></div>
        <div class="local-gesture-hud" id="localGestureHud" hidden></div>
        <button type="button" class="local-skip-intro-btn" id="localSkipIntroBtn" hidden>Skip Intro</button>
        <div class="local-upnext-overlay" id="localUpNextOverlay" hidden></div>
      ` : ""}`;
  } else if (stream.mode === "local-picker") {
    stageMedia = `
      ${backdropImg}
      <div class="local-dropzone" id="localFileDropzone">
        <input type="file" id="localFileInput" accept="video/*,.mkv,.mp4,.webm,.mov,.m4v,.avi,.m3u8,.ts,.srt,.vtt,.ass,.ssa" multiple hidden>
        <div class="local-drop-icon" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/><path d="M12 10v6"/><path d="m9 13 3-3 3 3"/></svg>
        </div>
        <h3>Play Local Video</h3>
        <p>Drop a video &amp; subtitle file here, or browse from your device. Hardware-accelerated decoding with Studio Audio Boost &amp; OpenSubtitles.</p>
        <div class="local-drop-actions">
          <button type="button" class="btn" id="localBrowseBtn">Choose Video / Subtitle</button>
          <button type="button" class="btn-ghost" id="localOpenSubQuickBtn">OpenSubtitles Plugin</button>
        </div>
        <span class="local-drop-formats">MP4 Â· MKV Â· WebM Â· MOV Â· M4V Â· HLS (.m3u8) Â· SRT / VTT / ASS</span>
      </div>`;
  } else {
    stageMedia = `
      ${backdropImg}
      <div class="player-center">
        <span class="player-status-badge"><span class="player-status-dot"></span>${esc(activeServerName)} Â· Source Pending</span>
        <button type="button" class="player-big-play" id="playerCenterPlay" aria-label="${watchState.isPlaying ? "Pause" : "Play"}">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            ${watchState.isPlaying ? '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>' : '<path d="M8 5v14l11-7z"/>'}
          </svg>
        </button>
        <h3>${esc(watchState.title)}</h3>
        <p>Choose another server from the menu above or connect a stream source in <code>js/config.js</code>.</p>
        ${watchState.trailerKey ? `
          <div class="player-center-actions">
            <button type="button" class="btn-ghost" data-watch-trailer-toggle>Watch Trailer Instead</button>
          </div>` : ""}
      </div>`;
  }

  const controlsHtml = isIframeLike || !isNativePlayer
    ? ""
    : `
      <div class="player-controls${isLocalMode ? " local-pro-controls" : ""}" id="playerControls">
        <div class="player-seek-row${isLocalMode ? " local-seek-row" : ""}" id="localTimelineWrap">
          ${isLocalMode ? `
            <div class="local-thumb-preview" id="localThumbPreview" hidden>
              <div class="local-thumb-img" id="localThumbImg"></div>
              <div class="local-thumb-meta"><span id="localThumbTime">00:00</span><small id="localThumbChapter"></small></div>
            </div>
            <div class="local-buffer-layer" id="localBufferLayer" aria-hidden="true"></div>
            <div class="local-chapter-markers" id="localChapterMarkers" aria-hidden="true"></div>
          ` : ""}
          <input type="range" id="playerSeek" class="player-range" min="0" max="100" value="0" aria-label="Seek timeline" style="--pct:0%">
        </div>
        <div class="player-ctrl-row">
          <div class="player-ctrl-left">
            <button type="button" class="ctrl-btn" id="ctrlPlay" aria-label="Play or pause (K)" title="Play / Pause (K or Space)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                ${watchState.isPlaying ? '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>' : '<path d="M8 5v14l11-7z"/>'}
              </svg>
            </button>
            <button type="button" class="ctrl-btn" id="ctrlBack10" aria-label="Rewind 10 seconds (J)" title="Rewind 10s (J / Left)">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
            </button>
            <button type="button" class="ctrl-btn" id="ctrlFwd10" aria-label="Forward 10 seconds (L)" title="Forward 10s (L / Right)">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>
            </button>
            <div class="player-vol-wrap">
              <button type="button" class="ctrl-btn" id="ctrlMute" aria-label="Mute or unmute (M)" title="Mute / Unmute (M)">
                ${watchState.isMuted || watchState.volume === 0
                  ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
                  : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>'}
              </button>
              <input type="range" id="playerVol" class="player-range player-vol" min="0" max="1" step="0.05" value="${watchState.isMuted ? 0 : watchState.volume}" aria-label="Volume" style="--pct:${(watchState.isMuted ? 0 : watchState.volume) * 100}%">
            </div>
            <span class="player-time" id="playerTime">00:00 / --:--</span>
          </div>
          <div class="player-ctrl-right">
            <span class="ctrl-decode-badge" id="ctrlDecodeBadge" hidden>HW</span>
            <button type="button" class="ctrl-btn ${watchState.audioBoost > 1 ? "is-active" : ""}" id="ctrlBoost" aria-label="Studio Audio Boost" title="Audio Boost (${Math.round((watchState.audioBoost || 1) * 100)}%)">${Math.round((watchState.audioBoost || 1) * 100)}%</button>
            <button type="button" class="ctrl-btn" id="ctrlQuality" aria-label="Video quality" hidden>Auto</button>
            ${isLocalMode ? `<div class="local-quality-wrap"><div class="local-quality-menu" id="localQualityMenu" hidden></div></div>` : ""}
            <button type="button" class="ctrl-btn player-speed-btn" id="ctrlSpeed" aria-label="Playback speed (< / >)" title="Playback speed (< / >)">${watchState.speed}x</button>
            <button type="button" class="ctrl-btn ${watchState.ccEnabled ? "is-active" : ""}" id="ctrlCC" aria-label="Subtitles (C)" title="Subtitles (C)">CC</button>
            <button type="button" class="ctrl-btn" id="ctrlCCLang" aria-label="Cycle subtitle track" hidden>SUB</button>
            <button type="button" class="ctrl-btn ${watchState.openSubOpen ? "is-active" : ""}" id="ctrlOpenSub" aria-label="OpenSubtitles Plugin" title="OpenSubtitles Plugin">OS</button>
            ${isLocalMode ? `<button type="button" class="ctrl-btn" id="ctrlLocalFile" aria-label="Change local file" title="Change local file">File</button><input type="file" id="localFileInput" accept="video/*,.mkv,.mp4,.webm,.mov,.m4v,.avi,.m3u8,.ts,.srt,.vtt,.ass,.ssa" multiple hidden>` : ""}
            <button type="button" class="ctrl-btn" id="ctrlPip" aria-label="Picture in Picture" title="Picture in Picture">PiP</button>
            <button type="button" class="ctrl-btn ${watchState.theater ? "is-active" : ""}" id="ctrlTheater" aria-label="Wide mode (T)" title="Wide mode (T)">Wide</button>
            <button type="button" class="ctrl-btn" id="ctrlFs" aria-label="Fullscreen (F)" title="Fullscreen (F)">${FS_ENTER_ICON}</button>
          </div>
        </div>
        <div class="opensub-panel" id="openSubPanel" hidden>
          <div class="opensub-head">
            <strong>OpenSubtitles Plugin</strong>
            <div class="opensub-sync">
              <button type="button" class="opensub-sync-btn" id="openSubSyncMinus" title="Delay -0.5s">-0.5s</button>
              <span id="openSubSyncLabel">${watchState.subOffsetSec >= 0 ? "+" : ""}${watchState.subOffsetSec.toFixed(1)}s</span>
              <button type="button" class="opensub-sync-btn" id="openSubSyncPlus" title="Advance +0.5s">+0.5s</button>
            </div>
          </div>
          <form class="opensub-form" id="openSubForm">
            <input type="text" id="openSubQuery" class="opensub-input" value="${esc(watchState.title || watchState.localFile?.name || "")}" placeholder="Movie or series name...">
            <select id="openSubLang" class="opensub-select" aria-label="Subtitle language">
              <option value="eng">English</option>
              <option value="mal">Malayalam</option>
              <option value="hin">Hindi</option>
              <option value="tam">Tamil</option>
              <option value="spa">Spanish</option>
              <option value="fre">French</option>
              <option value="jpn">Japanese</option>
              <option value="kor">Korean</option>
              <option value="all">All</option>
            </select>
            <button type="submit" class="btn opensub-search-btn">Search</button>
            <button type="button" class="btn-ghost opensub-upload-btn" id="openSubUploadBtn">Load File</button>
            <input type="file" id="openSubFileInput" accept=".srt,.vtt,.ass,.ssa" hidden>
          </form>
          <p class="opensub-status" id="openSubStatus">Search OpenSubtitles or upload a local .srt / .vtt / .ass file.</p>
          <div class="opensub-list" id="openSubList"></div>
          ${isLocalMode ? `
            <div class="local-sub-style-bar" id="localSubStyleBar">
              <span>Style</span>
              <select id="localSubSize" aria-label="Subtitle size">
                <option value="0.9rem">Small</option>
                <option value="1.08rem">Medium</option>
                <option value="1.3rem">Large</option>
                <option value="1.55rem">XL</option>
              </select>
              <select id="localSubColor" aria-label="Subtitle color">
                <option value="#ffffff">White</option>
                <option value="#fde047">Yellow</option>
                <option value="#67e8f9">Cyan</option>
                <option value="#86efac">Green</option>
              </select>
              <select id="localSubBg" aria-label="Subtitle background">
                <option value="rgba(0, 0, 0, 0.72)">Dark Pill</option>
                <option value="rgba(0, 0, 0, 0.94)">Opaque</option>
                <option value="transparent">Clear</option>
              </select>
            </div>
          ` : ""}
        </div>
      </div>`;

  const { prev, next } = isSeries ? getAdjacentEpisodes() : { prev: null, next: null };
  const epNavButtons = isSeries && watchState.episodes.length
    ? `
      <div class="ep-nav-group">
        <button type="button" class="player-server-pill" ${prev ? `data-player-episode="${prev.episode_number}"` : "disabled"}>Prev Ep</button>
        <button type="button" class="player-server-pill" ${next ? `data-player-episode="${next.episode_number}"` : "disabled"}>Next Ep</button>
      </div>`
    : "";

  const episodesHtml = (isSeries && (watchState.seasons.length || (isAnime && watchState.episodes.length)))
    ? `
      <section class="player-episodes" aria-label="Episodes">
        <div class="player-ep-head">
          <div class="player-ep-title-wrap">
            <h3>${isAnime ? "Episodes" : "Seasons &amp; Episodes"}</h3>
            ${epNavButtons}
          </div>
          ${watchState.seasons.length ? `
          <div class="season-pills">
            ${watchState.seasons
              .map(
                (s) =>
                  `<button type="button" class="season-pill ${s.season_number === watchState.season ? "is-active" : ""}" data-player-season="${s.season_number}">Season ${s.season_number}</button>`
              )
              .join("")}
          </div>` : ""}
        </div>
        <div class="ep-grid">
          ${watchState.episodes.length
            ? watchState.episodes
                .map((ep) => {
                  const thumb = ep.still_path
                    ? `<img loading="lazy" decoding="async" src="${esc(getImgSrc(ep.still_path, "w300"))}" alt="${esc(ep.name || `Episode ${ep.episode_number}`)}">`
                    : watchState.backdrop
                      ? `<img loading="lazy" decoding="async" src="${esc(getImgSrc(watchState.backdrop, "w300"))}" alt="">`
                      : "";
                  const playing = ep.episode_number === watchState.episode && !inTrailer;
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
            : `<p class="note">Loading episodesâ€¦</p>`}
        </div>
      </section>`
    : "";

  const trailerBtnMarkup = watchState.trailerKey
    ? `<button type="button" class="player-server-pill ${inTrailer ? "is-active" : ""}" data-watch-trailer-toggle>${inTrailer ? "Back to Stream" : "Watch Trailer"}</button>`
    : "";

  $("#watchShell")?.classList.toggle("is-theater", watchState.theater);

  host.innerHTML = `
    <div class="player-topbar">
      <div class="player-title-group">
        <button type="button" class="player-back" id="watchBackBtn">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
          Back
        </button>
        <div class="player-heading">
          <h2 class="player-now-title">${esc(watchState.title || "Loadingâ€¦")}</h2>
          <p class="player-sub">${esc(subTitle)}</p>
        </div>
      </div>
      <div class="player-top-actions">
        ${playerSourceSelector}
        ${trailerBtnMarkup}
      </div>
    </div>
    <div class="player-stage ${stageClass}" id="playerStage">
      ${stageMedia}
      <div class="player-gesture-pulse" id="playerGesturePulse" aria-hidden="true" hidden></div>
      <div class="player-hud" id="playerHud" aria-live="polite" hidden></div>
      ${controlsHtml}
    </div>
    ${!isAnime ? `<p class="playback-sync-note" id="playbackSyncNote" role="status" aria-live="polite">${esc(getPlaybackStatus())}</p>` : ""}
    <div class="player-action-bar" id="playerActionBar" role="toolbar" aria-label="Player actions">
      <div class="player-action-group">
        <button type="button" class="player-action-btn" id="likeBtn" aria-pressed="false">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>
          <span>Like</span>
        </button>
        <button type="button" class="player-action-btn" id="dislikeBtn" aria-pressed="false">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/></svg>
          <span>Dislike</span>
        </button>
        <button type="button" class="player-action-btn ${watchState.shortcutsOpen ? "is-active" : ""}" id="barShortcutsBtn" aria-expanded="${watchState.shortcutsOpen ? "true" : "false"}" title="Keyboard shortcuts (?)">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/></svg>
          <span>Shortcuts</span>
        </button>
      </div>
      <div class="player-action-group is-right">
        <button type="button" class="player-action-btn" id="lightsOffBtn" aria-pressed="false" title="Lights Off (D)">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>
          <span data-lights-label>Lights Off</span>
        </button>
        <button type="button" class="player-action-btn ${watchState.theater ? "is-active" : ""}" id="barTheaterBtn" aria-pressed="${watchState.theater ? "true" : "false"}" title="Wide Mode (T)">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/></svg>
          <span>Wide</span>
        </button>
        <button type="button" class="player-action-btn player-fs-pill" id="barFsBtn" data-player-fs aria-label="Fullscreen (F)" title="Fullscreen (F)">${FS_ENTER_ICON}</button>
      </div>
    </div>
    <section class="shortcuts-popover" id="shortcutsPopover" aria-label="Keyboard shortcuts" ${watchState.shortcutsOpen ? "" : "hidden"}>
      <div class="shortcuts-head">
        <strong>Keyboard Shortcuts</strong>
        <button type="button" class="shortcuts-close" id="shortcutsCloseBtn" aria-label="Close shortcuts">&times;</button>
      </div>
      <div class="shortcuts-grid">
        <div><kbd>K</kbd> / <kbd>Space</kbd> <span>Play / Pause</span></div>
        <div><kbd>F</kbd> <span>Fullscreen</span></div>
        <div><kbd>M</kbd> <span>Mute / Unmute</span></div>
        <div><kbd>C</kbd> <span>Captions / CC</span></div>
        <div><kbd>J</kbd> / <kbd>&larr;</kbd> <span>Rewind 10s</span></div>
        <div><kbd>L</kbd> / <kbd>&rarr;</kbd> <span>Forward 10s</span></div>
        <div><kbd>&uarr;</kbd> / <kbd>&darr;</kbd> <span>Volume &plusmn;10%</span></div>
        <div><kbd>0</kbd>â€“<kbd>9</kbd> <span>Jump to %</span></div>
        <div><kbd>&lt;</kbd> / <kbd>&gt;</kbd> <span>Playback Speed</span></div>
        <div><kbd>T</kbd> / <kbd>W</kbd> <span>Wide Mode</span></div>
        <div><kbd>D</kbd> <span>Lights Off</span></div>
        <div><kbd>N</kbd> / <kbd>P</kbd> <span>Next / Prev Ep</span></div>
        <div><kbd>/</kbd> <span>Search</span></div>
        <div><kbd>?</kbd> <span>Toggle Help</span></div>
      </div>
    </section>
    ${episodesHtml}
  `;

  wireWatchControls(watchState.seq);
  setPlaybackStatus(getPlaybackStatus());
  if (isCinelite) {
    watchState.progressSupported = false;
    if (watchState.lastKnownCurrentTime > 0) startPlaybackSaveTimer();
  } else if (isNativePlayer) {
    watchState.progressSupported = true;
    startPlaybackSaveTimer();
  }
}

function renderWatchDetails(d) {
  const container = $("#watchDetails");
  if (!container || !d) return;

  const isSeries = watchState.type === "tv";
  const title = d.title || d.name || "Untitled";
  const origTitle = d.original_title || d.original_name || "";
  const releaseRaw = d.release_date || d.first_air_date || "";
  const formattedDate = releaseRaw ? formatReleaseDate(releaseRaw) : "";
  const cert = getCertification(d, watchState.type);
  const langName = getLanguageName(d.original_language);
  const runtimeText = isSeries
    ? [
        d.number_of_seasons ? `${d.number_of_seasons} Season${d.number_of_seasons > 1 ? "s" : ""}` : "",
        d.number_of_episodes ? `${d.number_of_episodes} Ep` : ""
      ].filter(Boolean).join(" Â· ")
    : formatRuntime(d.runtime);

  const voteText = d.vote_average
    ? `â˜… ${d.vote_average.toFixed(1)}${d.vote_count ? ` (${formatVotes(d.vote_count)})` : ""}`
    : "";

  const metaPills = [
    voteText ? `<span class="meta-pill score">${esc(voteText)}</span>` : "",
    `<span class="meta-pill">${isSeries ? "TV Series" : "Movie"}</span>`,
    cert ? `<span class="meta-pill">${esc(cert)}</span>` : "",
    formattedDate ? `<span class="meta-pill">${esc(formattedDate)}</span>` : "",
    runtimeText ? `<span class="meta-pill">${esc(runtimeText)}</span>` : "",
    langName ? `<span class="meta-pill">${esc(langName)}</span>` : ""
  ].filter(Boolean).join("");

  const logoMarkup = watchState.logoPath
    ? `<h1 class="sr-only">${esc(title)}</h1><img class="watch-title-logo" src="${esc(getLogoSrc(watchState.logoPath))}" alt="${esc(title)}" onerror="this.style.display='none';this.previousElementSibling.classList.remove('sr-only')">`
    : `<h1 class="watch-title-heading">${esc(title)}</h1>`;

  const genresHtml = (d.genres || []).length
    ? `<div class="watch-genres">${d.genres.map((g) => `<span class="watch-genre-chip">${esc(g.name)}</span>`).join("")}</div>`
    : "";

  const directors = (d.credits?.crew || [])
    .filter((c) => c.job === "Director")
    .slice(0, 2)
    .map((c) => c.name);
  const creators = (d.created_by || []).slice(0, 2).map((c) => c.name);
  const directorText = (isSeries ? creators : directors).join(", ");
  const studio = (isSeries ? d.networks : d.production_companies)?.[0]?.name || "";
  const country = d.production_countries?.[0]?.name || "";

  const facts = [
    directorText ? { label: isSeries ? "Created By" : "Director", value: directorText } : null,
    d.status ? { label: "Status", value: d.status } : null,
    studio ? { label: isSeries ? "Network" : "Studio", value: studio } : null,
    country ? { label: "Country", value: country } : null,
    origTitle && origTitle !== title ? { label: "Original Title", value: origTitle } : null
  ].filter(Boolean);

  const factsHtml = facts.length
    ? `<div class="watch-facts">${facts
        .map((f) => `<div class="watch-fact"><span class="watch-fact-label">${esc(f.label)}</span><span class="watch-fact-value">${esc(f.value)}</span></div>`)
        .join("")}</div>`
    : "";

  const cast = (d.credits?.cast || []).slice(0, 12);
  const castHtml = cast.length
    ? `
      <div class="cast-section">
        <h3>Top Cast</h3>
        <div class="cast-list">
          ${cast
            .map((person) => {
              const avatar = person.profile_path
                ? `<img loading="lazy" decoding="async" src="${esc(getImgSrc(person.profile_path, "w185"))}" alt="${esc(person.name)}">`
                : `<span class="cast-fallback">${esc((person.name || "?")[0])}</span>`;
              const charLine = person.character ? `<span class="cast-role">${esc(person.character)}</span>` : "";
              return `<div class="cast-chip">${avatar}<div class="cast-meta"><span class="cast-name">${esc(person.name)}</span>${charLine}</div></div>`;
            })
            .join("")}
        </div>
      </div>`
    : "";

  const videos = watchState.videos.slice(0, 6);
  const videosHtml = videos.length
    ? `
      <div class="watch-videos">
        <h3>Trailers &amp; Clips</h3>
        <div class="watch-video-strip">
          ${videos
            .map((v) => {
              const isPlaying = watchState.mode === "trailer" && (watchState.activeTrailerKey || watchState.trailerKey) === v.key;
              return `
                <button type="button" class="watch-video-card ${isPlaying ? "is-playing" : ""}" data-play-video="${esc(v.key)}">
                  <div class="watch-video-thumb">
                    <img loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${esc(v.key)}/mqdefault.jpg" alt="${esc(v.name || v.type)}">
                    <span class="watch-video-play" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                    </span>
                  </div>
                  <span class="watch-video-name">${esc(v.name || v.type)}</span>
                  <span class="watch-video-type">${esc(v.type || "Video")}</span>
                </button>`;
            })
            .join("")}
        </div>
      </div>`
    : "";

  const wp = (d["watch/providers"]?.results || {})[CONFIG.REGION];
  const logos = (label, list) =>
    list && list.length
      ? `<div class="prov"><span>${label}</span>${list
          .map(
            (p) =>
              `<a href="${esc(wp.link)}" target="_blank" rel="noopener" title="${esc(p.provider_name)}"><img loading="lazy" src="${IMG}w92${p.logo_path}" alt="${esc(p.provider_name)}"></a>`
          )
          .join("")}</div>`
      : "";
  const providers = wp ? logos("Stream", wp.flatrate) + logos("Rent", wp.rent) + logos("Buy", wp.buy) : "";

  const posterHtml = d.poster_path
    ? `<img src="${esc(getImgSrc(d.poster_path, "w500"))}" alt="${esc(title)}">`
    : `<div class="watch-poster-fallback">${esc(title)}</div>`;

  container.hidden = false;
  container.innerHTML = `
    <div class="watch-details-grid">
      <aside class="watch-poster-col">
        <div class="watch-poster-card">
          ${posterHtml}
        </div>
        <div class="watch-sidebar-actions">
          <button type="button" class="btn-ghost watch-share-btn" id="watchShareBtn">Copy Watch Link</button>
          ${document.body.classList.contains("is-god-emperor-doom")
            ? `<a class="btn rtd-back-btn" href="road-to-doomsday.html">Road to Doomsday</a>`
            : ""}
        </div>
      </aside>
      <div class="watch-info-col">
        ${logoMarkup}
        ${d.tagline ? `<p class="tagline">${esc(d.tagline)}</p>` : ""}
        <div class="meta">${metaPills}</div>
        ${genresHtml}
        <p class="ov">${esc(d.overview || "No description available yet.")}</p>
        ${factsHtml}
        ${castHtml}
        ${videosHtml}
        <div class="watch">
          <h3>Where to watch</h3>
          ${providers || `<p class="note">Not listed for your region (${esc(CONFIG.REGION)}) yet.</p>`}
          ${wp ? `<p class="note">Availability data by JustWatch.</p>` : ""}
        </div>
      </div>
    </div>
  `;
}

function renderRecommendations(d) {
  const host = $("#watchRecs");
  if (!host || !d) return;

  const recs = (d.recommendations?.results || []).map((x) => normalize(x, watchState.type));
  const sim = (d.similar?.results || []).map((x) => normalize(x, watchState.type));
  const combined = interleave([recs, sim], 18);

  if (!combined.length) {
    host.hidden = true;
    host.innerHTML = "";
    return;
  }

  host.hidden = false;
  host.innerHTML = `
    <section class="row">
      <div class="row-head">
        <h2 class="row-title">
          <span class="row-icon" aria-hidden="true">${getRowIcon("more-like")}</span>
          <span class="row-bar" aria-hidden="true"></span>
          <span>More Like This</span>
        </h2>
      </div>
      <div class="row-track">
        <button type="button" class="row-arrow prev is-disabled" data-row-scroll="-1" aria-label="Scroll left">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <div class="scroller">
          ${combined.map((item) => buildCard(item, { showTypeBadge: true, trailerAsLink: true })).join("")}
        </div>
        <button type="button" class="row-arrow next" data-row-scroll="1" aria-label="Scroll right">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>
    </section>
  `;

  setupRowScrollers(host);
}

async function loadDirectEmbedStreams() {
  if (watchState.playerType !== "nexplay") return;
  const baseUrl = getTmdbEmbedApiBase();
  if (!baseUrl || !watchState.id) return;

  if (watchState.directAbort) watchState.directAbort.abort();
  const ac = new AbortController();
  watchState.directAbort = ac;

  watchState.embedApiLoading = true;
  watchState.embedApiError = "";
  renderWatchPlayer();

  try {
    const streams = await fetchTmdbEmbedStreams({
      baseUrl,
      type: watchState.type,
      tmdbId: watchState.id,
      season: watchState.season,
      episode: watchState.episode,
      providerId: watchState.embedApiProvider,
      signal: ac.signal
    });
    if (ac.signal.aborted) return;
    watchState.embedApiLoading = false;
    watchState.directStreams = streams;
    if (!streams.length) {
      watchState.embedApiError = "No direct streams returned for this title from your TMDB-Embed-API instance.";
    }
    renderWatchPlayer();
  } catch (err) {
    if (ac.signal.aborted) return;
    watchState.embedApiLoading = false;
    watchState.embedApiError = err?.message || "Failed to fetch direct streams.";
    renderWatchPlayer();
  }
}

async function refreshWatchStream() {
  const seq = ++watchState.seq;
  watchState.qualities = [];
  watchState.activeQualityKey = "auto";
  watchState.activeTrackIndex = 0;

  if (watchState.type !== "anime" && watchState.playerType === "cinelite") {
    watchState.sourceKind = "embed";
    watchState.stream = { url: buildCineliteEmbedUrl(), mode: "iframe", provider: "cinelite", subtitles: [] };
    watchState.isPlaying = true;
    renderWatchPlayer();
    rememberViewedTitle("Cinelite");
    return;
  }

  if (watchState.sourceKind === "direct") {
    const selected = watchState.directStreams[watchState.activeDirectIndex];
    if (selected) {
      watchState.stream = selected;
      watchState.isPlaying = true;
      renderWatchPlayer();
      return;
    }
    watchState.sourceKind = "embed";
  }

  const servers = getWatchServers();
  const firstIndex = Math.min(watchState.serverIndex, Math.max(0, servers.length - 1));
  const autoSwitch = window.APSettings?.get?.()?.autoSwitchServers !== false;
  const maxAttempts = autoSwitch ? servers.length : 1;
  for (let offset = 0; offset < maxAttempts; offset += 1) {
    const serverIndex = (firstIndex + offset) % servers.length;
    const srv = servers[serverIndex];
    let stream = null;
    try {
      if (watchState.type === "anime") {
        if (srv?.kind === "hianime" && window.APAnime) {
          stream = await window.APAnime.fetchHiAnimeStream(watchState.title, watchState.episode, srv.category || "sub");
        } else if (srv?.url) {
          const anilistId = watchState.id;
          const malId = watchState.details?.malId || watchState.id;
          const built = String(srv.url)
            .replace(/\{anilistId\}/g, encodeURIComponent(anilistId))
            .replace(/\{malId\}/g, encodeURIComponent(malId))
            .replace(/\{episode\}/g, encodeURIComponent(watchState.episode));
          stream = { url: built, mode: "iframe", subtitles: [] };
        }
      } else {
        stream = await resolveNextStream({
          id: watchState.id,
          type: watchState.type,
          season: watchState.season,
          episode: watchState.episode,
          serverIndex
        });
      }
    } catch {
      if (seq !== watchState.seq) return;
      continue;
    }

    if (seq !== watchState.seq) return;
    if (!stream?.url || stream.mode === "pending") continue;

    watchState.serverIndex = serverIndex;
    watchState.stream = stream;
    watchState.isPlaying = true;
    syncUrlState();
    renderWatchPlayer();
    rememberViewedTitle(servers[serverIndex]?.name || "Player");
    return;
  }

  if (seq !== watchState.seq) return;
  watchState.stream = { url: "", mode: "pending", subtitles: [] };
  watchState.isPlaying = false;
  renderWatchPlayer();
  showGlitchToast();
}

function selectPlayerSource(sourceKey) {
  if (sourceKey === "local") {
    if (activePlayerSourceKey() === "local") return;
    saveCurrentPlaybackSnapshot({ keepalive: true });
    watchState.sourceKind = "local";
    watchState.activeDirectIndex = -1;
    watchState.mode = "stream";
    renderWatchPlayer();
    return;
  }

  if (sourceKey === "cinelite" && watchState.type !== "anime") {
    if (activePlayerSourceKey() === sourceKey) return;
    saveCurrentPlaybackSnapshot({ keepalive: true });
    watchState.playerType = "cinelite";
    watchState.serverIndex = 0;
    watchState.sourceKind = "embed";
    watchState.activeDirectIndex = -1;
    watchState.mode = "stream";
    savePreferredSource("cinelite");
    syncUrlState();
    refreshWatchStream();
    return;
  }

  const directMatch = /^direct:(\d+)$/.exec(sourceKey);
  if (directMatch) {
    const directIndex = Number(directMatch[1]);
    if (!watchState.directStreams[directIndex]) return;
    saveCurrentPlaybackSnapshot({ keepalive: true });
    if (watchState.type !== "anime") watchState.playerType = savePreferredPlayer("nexplay");
    watchState.sourceKind = "direct";
    watchState.activeDirectIndex = directIndex;
    watchState.mode = "stream";
    savePreferredSource(`server:${watchState.serverIndex}`);
    syncUrlState();
    refreshWatchStream();
    return;
  }

  const serverMatch = /^server:(\d+)$/.exec(sourceKey);
  if (!serverMatch) return;
  const serverIndex = Number(serverMatch[1]);
  if (!getWatchServers()[serverIndex] || activePlayerSourceKey() === sourceKey) return;
  saveCurrentPlaybackSnapshot({ keepalive: true });
  if (watchState.type !== "anime") watchState.playerType = savePreferredPlayer("nexplay");
  watchState.serverIndex = serverIndex;
  watchState.sourceKind = "embed";
  watchState.activeDirectIndex = -1;
  watchState.mode = "stream";
  savePreferredSource(`server:${serverIndex}`);
  syncUrlState();
  refreshWatchStream();
}

async function loadWatchSeason(seasonNum) {
  const seq = ++watchState.seq;
  watchState.season = seasonNum;
  watchState.episode = 1;
  watchState.episodeName = "";
  watchState.episodes = [];
  watchState.directStreams = [];
  watchState.activeDirectIndex = -1;
  watchState.sourceKind = "embed";
  watchState.mode = "stream";
  syncUrlState();
  renderWatchPlayer();

  try {
    const data = await tmdb(`/tv/${watchState.id}/season/${seasonNum}`);
    if (seq !== watchState.seq) return;
    watchState.episodes = data.episodes || [];
    const firstEp = watchState.episodes[0];
    if (firstEp) {
      watchState.episode = firstEp.episode_number;
      watchState.episodeName = firstEp.name || "";
    }
    await restorePlaybackProgress();
    syncUrlState();
    await refreshWatchStream();
    if (watchState.downloadDrawerOpen && getTmdbEmbedApiBase()) {
      loadDirectEmbedStreams();
    }
  } catch {
    if (seq !== watchState.seq) return;
    watchState.episodes = [];
    renderWatchPlayer();
  }
}

function syncHeaderNav() {
  const navTabs = $("#navTabs");
  if (!navTabs) return;
  const target = watchState.type === "tv" ? "tv" : "movies";
  $$(".tab", navTabs).forEach((el) => {
    el.classList.toggle("is-active", el.dataset.watchNav === target);
  });
  const active = $(".tab.is-active", navTabs);
  if (active) moveTabIndicator(active, true);
}

function bindWatchEvents() {
  bindNavbarScroll();
  bindRowArrowClicks(document);
  window.addEventListener("message", handleEmbedProgressMessage);
  window.addEventListener("pagehide", () => saveCurrentPlaybackSnapshot({ keepalive: true }));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveCurrentPlaybackSnapshot({ keepalive: true });
  });

  const navTabs = $("#navTabs");
  const syncPill = () => moveTabIndicator($(".tab.is-active", navTabs), true);
  window.addEventListener("resize", () => {
    syncPill();
    setupRowScrollers($("#watchRecs"));
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncPill);
  }
  if (typeof ResizeObserver !== "undefined" && navTabs) {
    new ResizeObserver(syncPill).observe(navTabs);
  }

  $("#searchForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = $("#q").value.trim();
    const navigateToSearch = () => {
      window.location.href = val ? `./?q=${encodeURIComponent(val)}` : "./";
    };
    if (typeof window.closeWithClapperboard === "function") window.closeWithClapperboard(navigateToSearch);
    else navigateToSearch();
  });

  $("#q")?.addEventListener("input", (e) => {
    const val = e.target.value;
    $("#searchForm").classList.toggle("has-value", Boolean(val.trim()));
    $("#clearSearch").hidden = !val;
  });

  $("#clearSearch")?.addEventListener("click", () => {
    $("#q").value = "";
    $("#searchForm").classList.remove("has-value");
    $("#clearSearch").hidden = true;
    $("#q").focus();
  });

  document.addEventListener("submit", (e) => {
    if (e.target.id === "tmdbEmbedApiForm") {
      e.preventDefault();
      saveTmdbEmbedApiBase($("#tmdbEmbedApiUrlInput")?.value || "");
      watchState.embedApiProvider = $("#tmdbEmbedProviderSelect")?.value || "all";
      if (!getTmdbEmbedApiBase()) {
        watchState.directStreams = [];
        watchState.embedApiError = "Enter a valid TMDB-Embed-API server URL first.";
        renderWatchPlayer();
        return;
      }
      loadDirectEmbedStreams();
    }
  });

  document.addEventListener("keydown", (e) => {
    const menu = $("#playerSourceMenu");
    const trigger = $("#playerSourceTrigger");
    if (e.key === "Escape") {
      if (!menu || menu.hidden) return;
      menu.hidden = true;
      trigger?.setAttribute("aria-expanded", "false");
      trigger?.focus();
      return;
    }

    const items = menu ? $$("[role='menuitemradio']", menu) : [];
    if (!menu || !trigger || !items.length) return;
    if (menu.hidden && document.activeElement === trigger && e.key === "ArrowDown") {
      e.preventDefault();
      menu.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      (items.find((item) => item.getAttribute("aria-checked") === "true") || items[0]).focus();
      return;
    }
    if (menu.hidden) return;

    let nextIndex = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") nextIndex = (nextIndex + 1) % items.length;
    else if (e.key === "ArrowUp") nextIndex = (nextIndex - 1 + items.length) % items.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = items.length - 1;
    else return;
    e.preventDefault();
    items[nextIndex].focus();
  });

  document.addEventListener("click", (e) => {
    const menu = $("#playerSourceMenu");
    const trigger = $("#playerSourceTrigger");
    if (menu && !menu.hidden && !e.target.closest(".player-source-dropdown")) {
      menu.hidden = true;
      trigger?.setAttribute("aria-expanded", "false");
    }

    if (e.target.id === "lightsDimmer") {
      setLightsOff(false);
      return;
    }

    if (e.target.closest("#watchBackBtn")) {
      goBackBrowse();
      return;
    }

    const sourceTrigger = e.target.closest("#playerSourceTrigger");
    if (sourceTrigger) {
      const sourceMenu = $("#playerSourceMenu");
      const isExpanded = sourceTrigger.getAttribute("aria-expanded") === "true";
      if (sourceMenu) sourceMenu.hidden = isExpanded;
      sourceTrigger.setAttribute("aria-expanded", String(!isExpanded));
      return;
    }

    const sourceOption = e.target.closest("[data-player-source]");
    if (sourceOption) {
      selectPlayerSource(sourceOption.dataset.playerSource);
      return;
    }

    if (e.target.closest("#barShortcutsBtn")) {
      toggleShortcutsPopover();
      return;
    }

    if (e.target.closest("#shortcutsCloseBtn")) {
      toggleShortcutsPopover(false);
      return;
    }

    if (e.target.closest("#barDownloadBtn")) {
      watchState.downloadDrawerOpen = !watchState.downloadDrawerOpen;
      renderWatchPlayer();
      if (watchState.downloadDrawerOpen) {
        if (getTmdbEmbedApiBase() && !watchState.directStreams.length && !watchState.embedApiLoading) {
          loadDirectEmbedStreams();
        }
        $("#downloadPanel")?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "nearest" });
      }
      return;
    }

    const playDirectBtn = e.target.closest("[data-play-direct]");
    if (playDirectBtn) {
      watchState.sourceKind = "direct";
      watchState.activeDirectIndex = Number(playDirectBtn.dataset.playDirect);
      watchState.mode = "stream";
      syncUrlState();
      refreshWatchStream();
      window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
      return;
    }

    const copyBtn = e.target.closest("[data-copy-stream]");
    if (copyBtn) {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(copyBtn.dataset.copyStream).then(() => {
          copyBtn.textContent = "Copied!";
          setTimeout(() => { copyBtn.textContent = "Copy HLS Link"; }, 1800);
        }).catch(() => {});
      }
      return;
    }

    if (e.target.closest("#watchShareBtn")) {
      const btn = e.target.closest("#watchShareBtn");
      const href = window.location.href;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(href).then(() => {
          btn.textContent = "Link Copied!";
          setTimeout(() => { btn.textContent = "Copy Watch Link"; }, 1800);
        }).catch(() => {});
      }
      return;
    }

    const srvBtn = e.target.closest("[data-player-server]");
    if (srvBtn) {
      watchState.sourceKind = "embed";
      watchState.serverIndex = Number(srvBtn.dataset.playerServer);
      watchState.mode = "stream";
      syncUrlState();
      refreshWatchStream();
      return;
    }

    if (e.target.closest("[data-watch-trailer-toggle]")) {
      if (watchState.mode === "trailer") {
        watchState.mode = "stream";
      } else if (watchState.trailerKey) {
        watchState.mode = "trailer";
        watchState.activeTrailerKey = watchState.trailerKey;
      }
      syncUrlState();
      renderWatchPlayer();
      if (watchState.details) renderWatchDetails(watchState.details);
      return;
    }

    const videoBtn = e.target.closest("[data-play-video]");
    if (videoBtn) {
      watchState.mode = "trailer";
      watchState.activeTrailerKey = videoBtn.dataset.playVideo;
      syncUrlState();
      renderWatchPlayer();
      renderWatchDetails(watchState.details);
      window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
      return;
    }

    const seasonBtn = e.target.closest("[data-player-season]");
    if (seasonBtn) {
      loadWatchSeason(Number(seasonBtn.dataset.playerSeason));
      return;
    }

    const epBtn = e.target.closest("[data-player-episode]");
    if (epBtn && !epBtn.disabled) {
      const epNum = Number(epBtn.dataset.playerEpisode);
      watchState.episode = epNum;
      watchState.directStreams = [];
      watchState.activeDirectIndex = -1;
      watchState.sourceKind = "embed";
      watchState.mode = "stream";
      const found = watchState.episodes.find((ep) => ep.episode_number === epNum);
      watchState.episodeName = found?.name || "";
      syncUrlState();
      restorePlaybackProgress().then(() => refreshWatchStream()).then(() => {
        if (watchState.downloadDrawerOpen && getTmdbEmbedApiBase() && watchState.playerType === "nexplay") {
          loadDirectEmbedStreams();
        }
      });
      return;
    }

    const cardEl = e.target.closest(".card[data-id]");
    if (cardEl && !e.target.closest("a")) {
      const trailerMode = Boolean(e.target.closest('[data-action="trailer"]'));
      const url = getWatchUrl(cardEl.dataset.id, cardEl.dataset.type || "movie", {
        trailer: trailerMode
      });
      const cardTitle = cardEl.querySelector(".t")?.textContent?.trim() || "";
      if ((cardEl.classList.contains("is-thanos-card") || cardEl.dataset.id === "299536") && typeof window.triggerThanosSnap === "function") {
        window.triggerThanosSnap(cardEl, () => { window.location.href = url; });
      } else if (typeof window.closeWithClapperboard === "function") {
        window.closeWithClapperboard(() => { window.location.href = url; }, cardTitle, "full");
      } else {
        window.location.href = url;
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "");
    const mod = e.ctrlKey || e.metaKey || e.altKey;

    if (e.key === "Escape") {
      if (watchState.shortcutsOpen) {
        toggleShortcutsPopover(false);
      } else if ($("#watchShell")?.classList.contains("is-css-fullscreen")) {
        exitAnyFullscreen($("#watchShell"));
        syncWatchFsUi();
      } else if (watchState.lightsOff) {
        setLightsOff(false);
      }
      return;
    }

    if (typing) return;

    if (e.key === "/") {
      e.preventDefault();
      $("#q")?.focus();
      return;
    }

    if ((e.key === "Enter" || e.key === " ") && e.target.classList?.contains("card")) {
      e.preventDefault();
      const url = getWatchUrl(e.target.dataset.id, e.target.dataset.type || "movie");
      const cardTitle = e.target.dataset.title || e.target.querySelector(".t")?.textContent?.trim() || "";
      if (typeof window.closeWithClapperboard === "function") {
        window.closeWithClapperboard(() => { window.location.href = url; }, cardTitle, "full");
      } else {
        window.location.href = url;
      }
      return;
    }

    if (mod) return;

    const k = e.key.toLowerCase();
    const video = $("#playerVideo");

    if (k === "f") {
      e.preventDefault();
      toggleWatchFullscreen();
      showPlayerHud(getFullscreenElement() || $("#watchShell")?.classList.contains("is-css-fullscreen") ? "Fullscreen" : "Exit Fullscreen");
    } else if (k === "t" || k === "w") {
      e.preventDefault();
      toggleTheaterMode();
      showPlayerHud(watchState.theater ? "Wide Mode" : "Default Size");
    } else if (k === "d") {
      e.preventDefault();
      setLightsOff(!watchState.lightsOff);
      showPlayerHud(watchState.lightsOff ? "Lights Off" : "Lights On");
    } else if (e.key === "?" || k === "h") {
      e.preventDefault();
      toggleShortcutsPopover();
    } else if (k === "k" || (e.key === " " && !e.target.closest("button, a"))) {
      e.preventDefault();
      const playBtn = $("#ctrlPlay");
      if (playBtn) playBtn.click();
      else showPlayerHud("Play / Pause (K)");
    } else if (k === "c") {
      e.preventDefault();
      const ccBtn = $("#ctrlCC");
      if (ccBtn) {
        ccBtn.click();
        showPlayerHud(watchState.ccEnabled ? "Captions On" : "Captions Off");
      } else {
        showPlayerHud("Captions (C)");
      }
    } else if (k === "m") {
      e.preventDefault();
      const muteBtn = $("#ctrlMute");
      if (muteBtn) muteBtn.click();
      else showPlayerHud("Mute (M)");
    } else if (k === "j" || e.key === "ArrowLeft") {
      if (video) {
        e.preventDefault();
        const baseStep = Number(window.APSettings?.get?.()?.seekStepSeconds) || 10;
        const step = e.shiftKey ? baseStep * 3 : baseStep;
        video.currentTime = Math.max(0, video.currentTime - step);
        showPlayerHud(`-${step}s`);
      }
    } else if (k === "l" || e.key === "ArrowRight") {
      if (video) {
        e.preventDefault();
        const baseStep = Number(window.APSettings?.get?.()?.seekStepSeconds) || 10;
        const step = e.shiftKey ? baseStep * 3 : baseStep;
        video.currentTime = Math.min(video.duration || 0, video.currentTime + step);
        showPlayerHud(`+${step}s`);
      }
    } else if (e.key === "ArrowUp" && video) {
      e.preventDefault();
      watchState.volume = Math.min(1, Number((watchState.volume + 0.1).toFixed(2)));
      watchState.isMuted = false;
      video.volume = watchState.volume;
      video.muted = false;
      const vol = $("#playerVol");
      if (vol) {
        vol.value = String(watchState.volume);
        vol.style.setProperty("--pct", `${watchState.volume * 100}%`);
      }
      showPlayerHud(`Vol ${Math.round(watchState.volume * 100)}%`);
    } else if (e.key === "ArrowDown" && video) {
      e.preventDefault();
      watchState.volume = Math.max(0, Number((watchState.volume - 0.1).toFixed(2)));
      watchState.isMuted = watchState.volume === 0;
      video.volume = watchState.volume;
      video.muted = watchState.isMuted;
      const vol = $("#playerVol");
      if (vol) {
        vol.value = String(watchState.volume);
        vol.style.setProperty("--pct", `${watchState.volume * 100}%`);
      }
      showPlayerHud(watchState.isMuted ? "Muted" : `Vol ${Math.round(watchState.volume * 100)}%`);
    } else if (/^[0-9]$/.test(e.key) && video && video.duration) {
      e.preventDefault();
      const pct = Number(e.key) * 10;
      video.currentTime = (pct / 100) * video.duration;
      showPlayerHud(`${pct}%`);
    } else if (k === "b" && video && watchState.sourceKind === "local") {
      e.preventDefault();
      const nextB = Math.max(0.3, Math.min(1.5, Number(((watchState.localBrightness || 1) + (e.shiftKey ? -0.1 : 0.1)).toFixed(2))));
      watchState.localBrightness = nextB;
      video.style.filter = `brightness(${nextB})`;
      showPlayerHud(`Brightness ${Math.round(nextB * 100)}%`);
    } else if ((k === "g" || k === "h") && video && watchState.sourceKind === "local") {
      e.preventDefault();
      $(k === "g" ? "#openSubSyncMinus" : "#openSubSyncPlus")?.click();
    } else if (k === "p" && video && watchState.sourceKind === "local") {
      e.preventDefault();
      $("#ctrlPip")?.click();
    } else if ((e.key === ">" || e.key === "<") && video) {
      e.preventDefault();
      const speeds = [0.75, 1, 1.25, 1.5, 2];
      const curIdx = speeds.indexOf(watchState.speed);
      const nextIdx = e.key === ">" ? Math.min(speeds.length - 1, curIdx + 1) : Math.max(0, curIdx - 1);
      watchState.speed = speeds[nextIdx];
      video.playbackRate = watchState.speed;
      const speedBtn = $("#ctrlSpeed");
      if (speedBtn) speedBtn.textContent = `${watchState.speed}x`;
      showPlayerHud(`Speed ${watchState.speed}x`);
    } else if (k === "n" && watchState.type === "tv") {
      const { next } = getAdjacentEpisodes();
      if (next) {
        e.preventDefault();
        $(`[data-player-episode="${next.episode_number}"]`)?.click();
      }
    } else if (k === "p" && watchState.type === "tv") {
      const { prev } = getAdjacentEpisodes();
      if (prev) {
        e.preventDefault();
        $(`[data-player-episode="${prev.episode_number}"]`)?.click();
      }
    }
  });
}

async function initWatch() {
  bindWatchEvents();

  const params = new URLSearchParams(window.location.search);
  const rawId = params.get("id");
  const rawType = params.get("type");
  const type = rawType === "tv" ? "tv" : rawType === "anime" ? "anime" : "movie";
  const seasonParam = Number(params.get("season")) || 1;
  const episodeParam = Number(params.get("episode")) || 1;
  const wantTrailer = params.get("trailer") === "1";

  watchState.type = type;
  watchState.lightsOff = Boolean(window.APSettings?.get?.()?.theaterLightsOff);
  const requestedPlayer = params.get("player");
  const requestedSource = params.get("source");
  const savedSource = getPreferredSource();
  const sourceMatch = /^server:(\d+)$/.exec(requestedSource || "");
  if (type !== "anime" && requestedSource === "cinelite") {
    watchState.playerType = "cinelite";
    watchState.serverIndex = 0;
  } else if (sourceMatch && Number(sourceMatch[1]) < getWatchServers().length) {
    watchState.playerType = type === "anime" ? savedSource.playerType : "nexplay";
    watchState.serverIndex = Number(sourceMatch[1]);
  } else if (requestedPlayer === "cinelite" && type !== "anime") {
    watchState.playerType = "cinelite";
    watchState.serverIndex = 0;
  } else if (requestedPlayer === "nexplay" && type !== "anime") {
    watchState.playerType = "nexplay";
    watchState.serverIndex = savedSource.playerType === "nexplay" ? savedSource.serverIndex : 0;
  } else {
    const userSettings = window.APSettings?.get?.() || {};
    const prefSrv = userSettings.preferredServer || "auto";
    const servers = getWatchServers();
    if (prefSrv === "last") {
      watchState.playerType = savedSource.playerType;
      watchState.serverIndex = savedSource.serverIndex;
    } else if (prefSrv === "cinelite" && type !== "anime") {
      watchState.playerType = "cinelite";
      watchState.serverIndex = 0;
    } else if (prefSrv !== "auto") {
      const prefIdx = servers.findIndex((s) => s.name === prefSrv);
      watchState.playerType = "nexplay";
      watchState.serverIndex = prefIdx >= 0 ? prefIdx : 0;
    } else if (type === "anime") {
      const wantDub = userSettings.defaultAnimeAudio === "dub";
      const audioIdx = wantDub ? servers.findIndex((s) => s.category === "dub") : 0;
      watchState.playerType = "nexplay";
      watchState.serverIndex = audioIdx >= 0 ? audioIdx : 0;
    } else {
      watchState.playerType = servers.length ? "nexplay" : "cinelite";
      watchState.serverIndex = 0;
    }
  }
  const requestedResumeRaw = params.get("t");
  const requestedResume = requestedResumeRaw === null ? NaN : Number(requestedResumeRaw);
  watchState.resumeOverride = Number.isFinite(requestedResume) && requestedResume >= 0
    ? requestedResume
    : null;
  watchState.downloadDrawerOpen = Boolean(getTmdbEmbedApiBase());
  syncHeaderNav();

  if (!rawId) {
    $("#watchPlayerArea").innerHTML = `
      <div class="watch-empty">
        <h2>No title selected</h2>
        <p>Pick a movie or TV series from the catalog to start watching.</p>
        <a class="btn" href="./">Browse Movies &amp; Series</a>
      </div>`;
    return;
  }

  watchState.id = rawId;
  watchState.season = seasonParam;
  watchState.episode = episodeParam;

  const isInfinityWar = type === "movie" && String(rawId) === "299536";
  document.documentElement.classList.toggle("is-infinity-gold", isInfinityWar);
  document.body.classList.toggle("is-infinity-gold", isInfinityWar);

  const isAnime = type === "anime";
  document.documentElement.classList.toggle("is-anime-sakura", isAnime);
  document.body.classList.toggle("is-anime-sakura", isAnime);

  const wantDoomTheme = params.get("doom") === "1" || (type === "movie" && String(rawId) === "1003596");
  if (wantDoomTheme) {
    document.documentElement.classList.add("is-god-emperor-doom");
    document.body.classList.add("is-god-emperor-doom");
    const logoLink = $("#logoLink");
    if (logoLink) {
      logoLink.classList.add("rtd-logo");
      logoLink.innerHTML = `<img class="doom-wordmark-img" src="assets/absolute-doom-wordmark.png" alt="Absolute Doom">`;
    }
    const fav = document.querySelector('link[rel="icon"]');
    if (fav) fav.setAttribute("href", "assets/doom-a-logo.png");

    let doomExitPending = false;
    document.addEventListener("click", (ev) => {
      if (doomExitPending) return;
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
      const link = ev.target.closest("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("javascript:") || link.target === "_blank") return;
      let targetUrl;
      try {
        targetUrl = new URL(link.href, window.location.href);
      } catch {
        return;
      }
      if (targetUrl.origin === window.location.origin && targetUrl.href === window.location.href) return;

      ev.preventDefault();
      doomExitPending = true;
      const overlay = document.createElement("div");
      overlay.className = "doom-return-overlay";
      overlay.setAttribute("role", "status");
      overlay.setAttribute("aria-live", "polite");
      overlay.innerHTML = `
        <p class="doom-return-text">
          <span class="doom-glitch" data-text="GOD EMPEROR DOOM">GOD EMPEROR DOOM</span>
          will return in Avengers : Secret Wars
        </p>`;
      document.body.append(overlay);
      window.setTimeout(() => {
        window.location.href = link.href;
      }, 2000);
    });
  }

  const seq = ++watchState.seq;

  try {
    const d = type === "anime" && window.APAnime
      ? await window.APAnime.fetchAnimeDetails(rawId)
      : await tmdb(`/${type}/${rawId}`, {
          append_to_response: "videos,watch/providers,credits,recommendations,similar,images,release_dates,content_ratings,external_ids",
          include_video_language: "en,ml,hi,ta,null",
          include_image_language: "en,ml,hi,ta,null"
        });
    if (seq !== watchState.seq) return;

    const ytVids = (d.videos?.results || [])
      .filter((v) => v.site === "YouTube")
      .sort((a, b) => {
        const langScore = (v) => (v.iso_639_1 === "en" ? 2 : v.iso_639_1 === d.original_language ? 1 : 0);
        const typeScore = (v) => (v.type === "Trailer" ? 2 : v.type === "Teaser" ? 1 : 0);
        return (langScore(b) - langScore(a)) || (typeScore(b) - typeScore(a)) || ((b.official ? 1 : 0) - (a.official ? 1 : 0));
      });
    const trailer =
      ytVids.find((v) => v.iso_639_1 === "en" && v.type === "Trailer") ||
      ytVids.find((v) => v.iso_639_1 === "en" && v.type === "Teaser") ||
      ytVids.find((v) => v.type === "Trailer") ||
      ytVids.find((v) => v.type === "Teaser") ||
      ytVids[0];

    watchState.details = d;
    watchState.title = d.title || d.name || "Untitled";
    watchState.year = (d.release_date || d.first_air_date || "").slice(0, 4);
    watchState.backdrop = d.backdrop_path || "";
    watchState.logoPath = type === "anime" ? "" : pickBestLogo(d.images?.logos, { original_language: d.original_language });
    watchState.videos = ytVids;
    watchState.trailerKey = trailer?.key || "";
    watchState.activeTrailerKey = watchState.trailerKey;
    watchState.mode = wantTrailer && watchState.trailerKey ? "trailer" : "stream";

    document.title = `${watchState.title}${watchState.year ? ` (${watchState.year})` : ""} â€” Absolute Padam`;

    if (params.get("secretwars") === "1" || /avengers\s*:?\s*secret\s*wars/i.test(watchState.title || "")) {
      renderSecretWarsDoomsdayTimer();
      return;
    }

    const backdropBox = $("#watchBackdrop");
    if (backdropBox && watchState.backdrop) {
      backdropBox.innerHTML = `<img src="${esc(getImgSrc(watchState.backdrop, "w1280"))}" alt="">`;
      backdropBox.classList.add("is-ready");
    }

    if (type === "anime") {
      const totalEps = Math.max(1, Math.min(200, Number(d.episodes) || 12));
      watchState.episodes = Array.from({ length: totalEps }, (_, i) => ({
        episode_number: i + 1,
        name: `Episode ${i + 1}`,
        still_path: d.backdrop_path || d.poster_path || ""
      }));
      watchState.episode = Math.min(totalEps, Math.max(1, episodeParam));
      watchState.episodeName = `Episode ${watchState.episode}`;
    } else if (type === "tv") {
      const seasons = (d.seasons || []).filter((s) => s.season_number > 0);
      watchState.seasons = seasons.length ? seasons : d.seasons || [];
      if (!params.has("season") && !params.has("episode") && window.APAuth?.getCurrentUser?.()) {
        try {
          const records = await window.APAuth.getPlaybackProgress();
          const latestEpisode = (Array.isArray(records) ? records : [])
            .filter((entry) => entry.media_type === "tv" && String(entry.media_id) === String(rawId) && !entry.completion_status && Number(entry.current_time_seconds) > 0 && Number(entry.duration_seconds) > 0)
            .sort((a, b) => new Date(b.last_watched_at || b.updated_at || 0) - new Date(a.last_watched_at || a.updated_at || 0))[0];
          if (latestEpisode) {
            const savedSeason = Number(latestEpisode.season_number);
            const savedEpisode = Number(latestEpisode.episode_number);
            if (savedSeason > 0 && savedEpisode > 0) {
              watchState.season = savedSeason;
              watchState.episode = savedEpisode;
            }
          }
        } catch {
          // Use the normal first episode if account progress is unavailable.
        }
      }
      if (watchState.seasons.length && !watchState.seasons.some((s) => s.season_number === watchState.season)) {
        watchState.season = watchState.seasons[0].season_number;
      }
      const seasonData = await tmdb(`/tv/${rawId}/season/${watchState.season}`).catch(() => ({ episodes: [] }));
      if (seq !== watchState.seq) return;
      watchState.episodes = seasonData.episodes || [];
      const activeEp = watchState.episodes.find((e) => e.episode_number === watchState.episode) || watchState.episodes[0];
      if (activeEp) {
        watchState.episode = activeEp.episode_number;
        watchState.episodeName = activeEp.name || "";
      }
    }

    await restorePlaybackProgress();
    syncUrlState();
    renderWatchDetails(d);
    renderRecommendations(d);
    await refreshWatchStream();
    if (getTmdbEmbedApiBase() && watchState.playerType === "nexplay") {
      loadDirectEmbedStreams();
    }
  } catch (err) {
    console.error("Watch init error:", err);
    if (seq !== watchState.seq) return;
    $("#watchPlayerArea").innerHTML = `
      <div class="watch-empty">
        <h2>Couldnâ€™t load this title</h2>
        <p>Check your connection or TMDB key and return to browse, or play a local video file offline.</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <a class="btn" href="./">Back to Browse</a>
          <button type="button" class="btn-ghost" id="fallbackLocalFileBtn">Play Local File</button>
        </div>
      </div>`;
    $("#fallbackLocalFileBtn")?.addEventListener("click", () => {
      watchState.title = watchState.title || "Local Video";
      selectPlayerSource("local");
    });
  }
}

initWatch();
