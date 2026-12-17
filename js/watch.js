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
  hlsInstance: null,
  blobUrls: [],
  directAbort: null,
  hudTimer: 0,
  idleTimer: 0,
  shortcutsOpen: false,
  seq: 0
};

const VOTE_STORAGE_KEY = "ap_watch_votes_v1";

function destroyPlaybackResources() {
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
    const hls = new Hls({ enableWorker: true });
    watchState.hlsInstance = hls;
    hls.loadSource(stream.url);
    hls.attachMedia(video);

    hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
      const levels = (data?.levels || [])
        .map((lvl, idx) => ({
          key: String(idx),
          label: lvl.height ? `${lvl.height}p` : `Track ${idx + 1}`,
          height: lvl.height || 0
        }))
        .sort((a, b) => b.height - a.height);
      watchState.qualities = [{ key: "auto", label: "Auto" }, ...levels];
      watchState.activeQualityKey = "auto";
      const qBtn = $("#ctrlQuality");
      if (qBtn) {
        qBtn.hidden = watchState.qualities.length <= 1;
        qBtn.textContent = getActiveHlsQualityLabel();
      }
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
    const label = deltaSec < 0 ? `« ${Math.abs(deltaSec)}s` : `${deltaSec}s »`;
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
      streamRowsHtml = `<p class="note">Fetching direct streams &amp; download links from TMDB-Embed-API…</p>`;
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
  const host = $("#watchPlayerArea");
  const servers = getWatchServers();
  const stream = watchState.stream || { url: "", mode: "pending", subtitles: [] };
  const isSeries = watchState.type === "tv" || watchState.type === "anime";
  const isAnime = watchState.type === "anime";
  const inTrailer = watchState.mode === "trailer" && Boolean(watchState.activeTrailerKey || watchState.trailerKey);
  const activeTrailerKey = watchState.activeTrailerKey || watchState.trailerKey;

  const activeServerName = watchState.sourceKind === "direct"
    ? (watchState.directStreams[watchState.activeDirectIndex]?.name || "Direct MP4/HLS")
    : (servers[watchState.serverIndex]?.name || "Player");

  const subTitle = inTrailer
    ? `${isAnime ? "Anime" : isSeries ? "TV Series" : "Movie"} · Official Trailer`
    : isAnime
      ? `Anime · Ep ${watchState.episode} · ${activeServerName}`
      : isSeries
        ? `TV Series · S${watchState.season} E${watchState.episode}${watchState.episodeName ? ` — ${watchState.episodeName}` : ""} · ${activeServerName}`
        : `Movie${watchState.year ? ` · ${watchState.year}` : ""} · ${activeServerName}`;

  const serverMenuItems = servers
    .map((server, idx) => {
      const active = !inTrailer && watchState.sourceKind === "embed" && idx === watchState.serverIndex;
      const badge = server.badge ? `<span class="source-chip-badge">${esc(server.badge)}</span>` : "";
      return `<button type="button" class="source-chip ${active ? "is-active" : ""}" role="menuitemradio" aria-checked="${active}" data-player-server="${idx}"><span>${esc(server.name || `Server ${idx + 1}`)}</span>${badge}</button>`;
    })
    .join("");
  const topServerPill = `
    <div class="source-dropdown">
      <button type="button" class="player-server-pill is-active source-dropdown-trigger" id="topActiveSourceBtn" aria-haspopup="true" aria-expanded="false" aria-controls="sourceMenu">
        <span class="source-dropdown-label">${esc(activeServerName)}</span>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>
      </button>
      <div class="source-dropdown-menu" id="sourceMenu" role="menu" aria-label="Choose a streaming server" hidden>
        ${serverMenuItems}
      </div>
    </div>`;

  const backdropImg = watchState.backdrop
    ? `<img class="player-backdrop" src="${esc(getImgSrc(watchState.backdrop, "w1280"))}" alt="">`
    : "";

  let stageMedia = "";
  let stageClass = "";
  const isIframeLike = inTrailer || stream.mode === "iframe";
  const isNativePlayer = !inTrailer && (stream.mode === "video" || stream.mode === "hls");

  if (inTrailer) {
    stageClass = "has-iframe";
    stageMedia = `<iframe class="player-iframe" src="https://www.youtube-nocookie.com/embed/${esc(activeTrailerKey)}?autoplay=1&rel=0" title="${esc(watchState.title)} — Trailer" referrerpolicy="origin" allow="autoplay *; fullscreen *; encrypted-media *; picture-in-picture *" allowfullscreen="true" webkitallowfullscreen="true" mozallowfullscreen="true"></iframe>`;
  } else if (stream.mode === "iframe") {
    stageClass = "has-iframe";
    stageMedia = `<iframe class="player-iframe" src="${esc(stream.url)}" title="${esc(watchState.title)} — ${esc(activeServerName)}" referrerpolicy="origin" allow="autoplay *; fullscreen *; encrypted-media *; picture-in-picture *" allowfullscreen="true" webkitallowfullscreen="true" mozallowfullscreen="true"></iframe>`;
  } else if (isNativePlayer) {
    stageClass = "has-video";
    const tracks = (stream.subtitles || [])
      .map(
        (t, idx) =>
          `<track kind="subtitles" label="${esc(t.label || `Sub ${idx + 1}`)}" srclang="${esc(t.lang || "en")}" src="${esc(t.needsConvert ? "" : t.src)}" ${idx === watchState.activeTrackIndex && watchState.ccEnabled ? "default" : ""}>`
      )
      .join("");
    const corsAttr = stream.subtitles?.length ? ' crossorigin="anonymous"' : "";
    const srcAttr = stream.mode === "video" ? ` src="${esc(stream.url)}" autoplay` : "";
    stageMedia = `
      <video id="playerVideo" class="player-video"${srcAttr}${corsAttr} playsinline>${tracks}</video>
      <div class="player-subtitles" id="playerSubtitles" aria-live="polite" hidden></div>`;
  } else {
    stageMedia = `
      ${backdropImg}
      <div class="player-center">
        <span class="player-status-badge"><span class="player-status-dot"></span>${esc(activeServerName)} · Source Pending</span>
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
      <div class="player-controls" id="playerControls">
        <div class="player-seek-row">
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
            <button type="button" class="ctrl-btn" id="ctrlQuality" aria-label="Video quality" hidden>Auto</button>
            <button type="button" class="ctrl-btn player-speed-btn" id="ctrlSpeed" aria-label="Playback speed (< / >)" title="Playback speed (< / >)">${watchState.speed}x</button>
            <button type="button" class="ctrl-btn ${watchState.ccEnabled ? "is-active" : ""}" id="ctrlCC" aria-label="Subtitles (C)" title="Subtitles (C)">CC</button>
            <button type="button" class="ctrl-btn" id="ctrlCCLang" aria-label="Cycle subtitle track" hidden>SUB</button>
            <button type="button" class="ctrl-btn ${watchState.theater ? "is-active" : ""}" id="ctrlTheater" aria-label="Wide mode (T)" title="Wide mode (T)">Wide</button>
            <button type="button" class="ctrl-btn" id="ctrlFs" aria-label="Fullscreen (F)" title="Fullscreen (F)">${FS_ENTER_ICON}</button>
          </div>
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
            : `<p class="note">Loading episodes…</p>`}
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
          <h2 class="player-now-title">${esc(watchState.title || "Loading…")}</h2>
          <p class="player-sub">${esc(subTitle)}</p>
        </div>
      </div>
      <div class="player-top-actions">
        ${topServerPill}
        ${trailerBtnMarkup}
      </div>
    </div>
    <div class="player-stage ${stageClass}" id="playerStage">
      ${stageMedia}
      <div class="player-gesture-pulse" id="playerGesturePulse" aria-hidden="true" hidden></div>
      <div class="player-hud" id="playerHud" aria-live="polite" hidden></div>
      ${controlsHtml}
    </div>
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
        <div><kbd>0</kbd>–<kbd>9</kbd> <span>Jump to %</span></div>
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
      ].filter(Boolean).join(" · ")
    : formatRuntime(d.runtime);

  const voteText = d.vote_average
    ? `★ ${d.vote_average.toFixed(1)}${d.vote_count ? ` (${formatVotes(d.vote_count)})` : ""}`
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
  for (let offset = 0; offset < servers.length; offset += 1) {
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
    window.APAuth?.recordViewedTitle?.({
      id: watchState.id,
      type: watchState.type,
      title: watchState.title,
      poster_path: watchState.details?.poster_path || "",
      backdrop_path: watchState.backdrop || "",
      year: watchState.year || "",
      season: watchState.season,
      episode: watchState.episode,
      episodeName: watchState.episodeName || "",
      server: servers[serverIndex]?.name || "Player"
    });
    return;
  }

  if (seq !== watchState.seq) return;
  watchState.stream = { url: "", mode: "pending", subtitles: [] };
  watchState.isPlaying = false;
  renderWatchPlayer();
  showGlitchToast();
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
    const menu = $("#sourceMenu");
    const trigger = $("#topActiveSourceBtn");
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
    const menu = $("#sourceMenu");
    const trigger = $("#topActiveSourceBtn");
    if (menu && !menu.hidden && !e.target.closest(".source-dropdown")) {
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

    const sourceTrigger = e.target.closest("#topActiveSourceBtn");
    if (sourceTrigger) {
      const sourceMenu = $("#sourceMenu");
      const isExpanded = sourceTrigger.getAttribute("aria-expanded") === "true";
      if (sourceMenu) sourceMenu.hidden = isExpanded;
      sourceTrigger.setAttribute("aria-expanded", String(!isExpanded));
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
      refreshWatchStream();
      if (watchState.downloadDrawerOpen && getTmdbEmbedApiBase()) {
        loadDirectEmbedStreams();
      }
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
        const step = e.shiftKey ? 30 : 10;
        video.currentTime = Math.max(0, video.currentTime - step);
        showPlayerHud(`-${step}s`);
      }
    } else if (k === "l" || e.key === "ArrowRight") {
      if (video) {
        e.preventDefault();
        const step = e.shiftKey ? 30 : 10;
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
          append_to_response: "videos,watch/providers,credits,recommendations,similar,images,release_dates,content_ratings",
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

    document.title = `${watchState.title}${watchState.year ? ` (${watchState.year})` : ""} — Absolute Padam`;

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

    syncUrlState();
    renderWatchDetails(d);
    renderRecommendations(d);
    await refreshWatchStream();
    if (getTmdbEmbedApiBase()) {
      loadDirectEmbedStreams();
    }
  } catch {
    if (seq !== watchState.seq) return;
    $("#watchPlayerArea").innerHTML = `
      <div class="watch-empty">
        <h2>Couldn’t load this title</h2>
        <p>Check your connection or TMDB key and return to browse.</p>
        <a class="btn" href="./">Back to Browse</a>
      </div>`;
  }
}

initWatch();
