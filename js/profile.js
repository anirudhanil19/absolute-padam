/* Profile, Viewed Movie Database & Admin Users Inspector */
(() => {
  let pendingPhoto = undefined;
  let activeProfileTab = window.location.hash === "#settings" ? "settings" : "history";
  let historyFilterType = "all";
  let historySearchQuery = "";
  let adminSearchQuery = "";
  let editProfileOpen = false;
  let cachedAdminUsers = null;

  function formatViewedDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function renderHistoryCards(items) {
    if (!items || !items.length) {
      return `<p class="note">No movies or series viewed yet. Start watching any title to log it here.</p>`;
    }
    return `
      <div class="history-grid">
        ${items
          .map((item) => {
            const url = getWatchUrl(item.id, item.type || "movie", {
              season: item.season || 1,
              episode: item.episode || 1
            });
            const poster = item.poster_path
              ? `<img loading="lazy" src="${esc(getImgSrc(item.poster_path, "w342"))}" alt="${esc(item.title)}">`
              : `<div class="history-poster-fallback">${esc(item.title)}</div>`;
            const sub = item.type === "tv" && item.season && item.episode
              ? `TV · S${item.season} E${item.episode}`
              : (item.type === "tv" ? "TV Series" : "Movie");
            return `
              <a class="history-card" href="${esc(url)}" data-title="${esc(item.title)}">
                <div class="history-poster">${poster}</div>
                <div class="history-meta">
                  <strong class="history-title">${esc(item.title)}</strong>
                  <span class="history-sub">${esc(sub)}${item.server ? ` · ${esc(item.server)}` : ""}</span>
                  <span class="history-time">${esc(formatViewedDate(item.viewedAt))}</span>
                </div>
              </a>`;
          })
          .join("")}
      </div>`;
  }

  let playbackSessionsSeq = 0;

  async function renderPlaybackSessions() {
    const host = $("#playbackSessionsHost");
    if (!host) return;
    const seq = ++playbackSessionsSeq;
    host.innerHTML = `<p class="note">Loading viewing sessions…</p>`;
    try {
      const sessions = await window.APAuth.getViewingSessions();
      if (seq !== playbackSessionsSeq || !host.isConnected) return;
      if (!sessions.length) {
        host.innerHTML = `<p class="note">Playback sessions will appear here as you watch with a timestamp-enabled player.</p>`;
        return;
      }
      host.innerHTML = `
        <div class="history-grid">
          ${sessions.map((session) => {
            const url = getWatchUrl(session.media_id, session.media_type || "movie", {
              season: session.season_number,
              episode: session.episode_number
            });
            const poster = session.poster_path
              ? `<img loading="lazy" src="${esc(getImgSrc(session.poster_path, "w342"))}" alt="">`
              : `<div class="history-poster-fallback">${esc(session.title)}</div>`;
            const episode = session.media_type === "tv"
              ? `TV · S${session.season_number} E${session.episode_number}${session.episode_title ? ` · ${esc(session.episode_title)}` : ""}`
              : "Movie";
            const savedAt = session.last_watched_at || session.started_at;
            const savedTime = Number(session.current_time_seconds) > 0
              ? ` · ${formatClock(session.current_time_seconds)}`
              : "";
            return `
              <a class="history-card" href="${esc(url)}" aria-label="${esc(session.title)} viewing session, ${episode}">
                <div class="history-poster">${poster}</div>
                <div class="history-meta">
                  <strong class="history-title">${esc(session.title)}</strong>
                  <span class="history-sub">${episode}</span>
                  <span class="history-time">Started ${esc(formatViewedDate(session.started_at))}</span>
                  <span class="history-time">Last watched ${esc(formatViewedDate(savedAt))}${esc(savedTime)}${session.completion_status ? " · Completed" : ""}</span>
                </div>
              </a>`;
          }).join("")}
        </div>`;
    } catch {
      if (seq !== playbackSessionsSeq) return;
      host.innerHTML = `<p class="note" role="status">Viewing sessions could not be loaded. Check your account connection and playback database setup.</p>`;
    }
  }

  function renderAdminUsersList(users) {
    const adminHost = $("#adminUsersHost");
    if (!adminHost) return;
    const q = adminSearchQuery.trim().toLowerCase();
    const filtered = (users || []).filter((u) => !q || String(u.username || "").toLowerCase().includes(q));
    if (!filtered.length) {
      adminHost.innerHTML = `<p class="note">No users matched "${esc(adminSearchQuery)}".</p>`;
      return;
    }
    adminHost.innerHTML = `
      <div class="admin-users-list">
        ${filtered
          .map((u, idx) => {
            const avatar = u.photo
              ? `<img class="admin-user-avatar" src="${esc(u.photo)}" alt="">`
              : `<span class="admin-user-avatar fallback">${esc((u.username || "?")[0].toUpperCase())}</span>`;
            const count = Array.isArray(u.history) ? u.history.length : 0;
            return `
              <details class="admin-user-block admin-user-details" ${idx === 0 && !q ? "open" : ""}>
                <summary class="admin-user-head">
                  <div class="admin-user-id">
                    ${avatar}
                    <div>
                      <strong>${esc(u.username)}</strong>
                      <span class="meta-pill">${esc(u.role || "user")}</span>
                    </div>
                  </div>
                  <span class="note">${count} title${count === 1 ? "" : "s"}</span>
                </summary>
                <div class="admin-user-body">
                  ${renderHistoryCards(u.history || [])}
                </div>
              </details>`;
          })
          .join("")}
      </div>`;
  }

  async function renderAdminSection() {
    const adminHost = $("#adminUsersHost");
    if (!adminHost) return;
    try {
      cachedAdminUsers = await window.APAuth.getAdminUsers();
      renderAdminUsersList(cachedAdminUsers);
    } catch (err) {
      adminHost.innerHTML = `<p class="auth-err">${esc(err?.message || "Failed to load users.")}</p>`;
    }
  }

  function renderSettingsSection() {
    if (!window.APSettings) return "";
    const s = window.APSettings.get();
    const accentPalette = window.APSettings.deriveAccentPalette(s.accentColor);
    const serverNames = (typeof CONFIG !== "undefined" && Array.isArray(CONFIG?.NEXTSTREAM?.SOURCES))
      ? CONFIG.NEXTSTREAM.SOURCES.map((src) => src.name).filter(Boolean)
      : [];
    const subtitleLangs = ["English", "Malayalam", "Hindi", "Tamil", "Spanish", "French", "Japanese", "Korean", "Off"];
    const countdowns = [5, 10, 15, 20, 30];

    return `
      <div class="ap-settings-stack" id="profileSettingsHost">
        <section class="profile-card ap-settings-card" aria-label="Playback Settings">
          <div class="ap-settings-head">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m10 9 5 3-5 3V9z"/></svg>
            <h2>Playback</h2>
          </div>

          <label class="ap-setting-row">
            <div>
              <strong>Auto-play next episode</strong>
              <span>When an episode ends, the next one starts after a short countdown.</span>
            </div>
            <input type="checkbox" class="ap-switch" data-setting-toggle="autoPlayNext" ${s.autoPlayNext ? "checked" : ""}>
          </label>

          <label class="ap-setting-row">
            <div>
              <strong>Auto-switch servers</strong>
              <span>If a server doesn't load, Absolute Padam moves to the next one by itself.</span>
            </div>
            <input type="checkbox" class="ap-switch" data-setting-toggle="autoSwitchServers" ${s.autoSwitchServers ? "checked" : ""}>
          </label>

          <label class="ap-setting-row">
            <div>
              <strong>Start playing right away</strong>
              <span>Ask servers to autoplay when you press Play.</span>
            </div>
            <input type="checkbox" class="ap-switch" data-setting-toggle="startPlayingRightAway" ${s.startPlayingRightAway ? "checked" : ""}>
          </label>

          <label class="ap-setting-row">
            <div>
              <strong>Remember playback position</strong>
              <span>Resume movies and episodes from where you left off.</span>
            </div>
            <input type="checkbox" class="ap-switch" data-setting-toggle="resumePlayback" ${s.resumePlayback ? "checked" : ""}>
          </label>

          <label class="ap-setting-row">
            <div>
              <strong>Theater mode (Lights Off)</strong>
              <span>Automatically dim surrounding UI when opening the player.</span>
            </div>
            <input type="checkbox" class="ap-switch" data-setting-toggle="theaterLightsOff" ${s.theaterLightsOff ? "checked" : ""}>
          </label>

          <div class="ap-setting-row">
            <div>
              <strong>Skip / seek step</strong>
              <span>Seconds skipped with arrow keys or J / L</span>
            </div>
            <select class="ap-setting-select" data-setting-select="seekStepSeconds" aria-label="Skip or seek step">
              ${[5, 10, 15, 30].map((sec) => `<option value="${sec}" ${Number(s.seekStepSeconds || 10) === sec ? "selected" : ""}>${sec}s</option>`).join("")}
            </select>
          </div>

          <div class="ap-setting-row">
            <div>
              <strong>Countdown before next episode</strong>
              <span>Seconds</span>
            </div>
            <select class="ap-setting-select" data-setting-select="countdownSeconds" aria-label="Countdown before next episode">
              ${countdowns.map((sec) => `<option value="${sec}" ${Number(s.countdownSeconds) === sec ? "selected" : ""}>${sec}</option>`).join("")}
            </select>
          </div>

          <div class="ap-setting-row">
            <div>
              <strong>Preferred stream</strong>
              <span>Stream tried first for everything you play</span>
            </div>
            <select class="ap-setting-select" data-setting-select="preferredServer" aria-label="Preferred stream">
              <option value="auto" ${s.preferredServer === "auto" ? "selected" : ""}>Automatic (best first)</option>
              <option value="last" ${s.preferredServer === "last" ? "selected" : ""}>Keep last used stream</option>
              <option value="cinelite" ${s.preferredServer === "cinelite" ? "selected" : ""}>CineLite</option>
              ${serverNames.map((name) => `<option value="${esc(name)}" ${s.preferredServer === name ? "selected" : ""}>${esc(name)}</option>`).join("")}
            </select>
          </div>

          <div class="ap-setting-row">
            <div>
              <strong>Default anime audio</strong>
              <span>Prefer Sub or Dub when opening anime titles</span>
            </div>
            <select class="ap-setting-select" data-setting-select="defaultAnimeAudio" aria-label="Default anime audio">
              <option value="sub" ${s.defaultAnimeAudio !== "dub" ? "selected" : ""}>Subtitled (Sub)</option>
              <option value="dub" ${s.defaultAnimeAudio === "dub" ? "selected" : ""}>Dubbed (Dub)</option>
            </select>
          </div>

          <div class="ap-setting-row">
            <div>
              <strong>Subtitle language</strong>
              <span>Servers that support it start with these subtitles</span>
            </div>
            <select class="ap-setting-select" data-setting-select="subtitleLanguage" aria-label="Subtitle language">
              ${subtitleLangs.map((lang) => `<option value="${esc(lang)}" ${s.subtitleLanguage === lang ? "selected" : ""}>${esc(lang)}</option>`).join("")}
            </select>
          </div>
        </section>

        <section class="profile-card ap-settings-card" aria-label="Look Settings">
          <div class="ap-settings-head">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <h2>Look &amp; Layout</h2>
          </div>

          <div class="ap-setting-row">
            <div>
              <strong>Accent colour</strong>
              <span>${esc(accentPalette.label)} · Applies across the entire website</span>
            </div>
            <button type="button" class="ap-color-trigger" id="openAccentPickerBtn" aria-haspopup="dialog">
              <span class="ap-color-dot" style="background:${esc(accentPalette.accent)};box-shadow:0 0 12px ${esc(accentPalette.glow)}"></span>
              <span class="ap-color-code">${esc(accentPalette.label)}</span>
              <span class="ap-color-edit">Change</span>
            </button>
          </div>

          <label class="ap-setting-row">
            <div>
              <strong>Animations</strong>
              <span>Turn off for a calmer, faster feel on slow devices.</span>
            </div>
            <input type="checkbox" class="ap-switch" data-setting-toggle="animations" ${s.animations ? "checked" : ""}>
          </label>

          <label class="ap-setting-row">
            <div>
              <strong>Compact catalog density</strong>
              <span>Tighter card spacing to fit more titles on screen.</span>
            </div>
            <input type="checkbox" class="ap-switch" data-setting-toggle="compactDensity" ${s.compactDensity ? "checked" : ""}>
          </label>

          <label class="ap-setting-row">
            <div>
              <strong>Show rating badges</strong>
              <span>Display TMDB score badges on poster cards.</span>
            </div>
            <input type="checkbox" class="ap-switch" data-setting-toggle="showCardRatings" ${s.showCardRatings ? "checked" : ""}>
          </label>

          <label class="ap-setting-row">
            <div>
              <strong>Show release year on cards</strong>
              <span>Display release year and type metadata under poster cards.</span>
            </div>
            <input type="checkbox" class="ap-switch" data-setting-toggle="showCardYears" ${s.showCardYears !== false ? "checked" : ""}>
          </label>
        </section>

        <section class="profile-card ap-settings-card" aria-label="Privacy and Data Settings">
          <div class="ap-settings-head">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            <h2>Privacy &amp; Data</h2>
          </div>

          <label class="ap-setting-row">
            <div>
              <strong>Save watch history</strong>
              <span>Record watched movies and series to your profile.</span>
            </div>
            <input type="checkbox" class="ap-switch" data-setting-toggle="saveWatchHistory" ${s.saveWatchHistory ? "checked" : ""}>
          </label>

          <label class="ap-setting-row">
            <div>
              <strong>Sync playback progress</strong>
              <span>Save and sync viewing sessions across devices.</span>
            </div>
            <input type="checkbox" class="ap-switch" data-setting-toggle="syncPlaybackProgress" ${s.syncPlaybackProgress ? "checked" : ""}>
          </label>

          <div class="ap-setting-row">
            <div>
              <strong>Clear stream cache</strong>
              <span>Forget remembered last-used stream choices on this device.</span>
            </div>
            <button type="button" class="btn-ghost" id="clearPlayerCacheBtn">Clear</button>
          </div>

          <div class="ap-setting-row">
            <div>
              <strong>Reset preferences</strong>
              <span>Restore default playback, look, and privacy settings.</span>
            </div>
            <button type="button" class="btn-ghost" id="resetSettingsBtn">Reset</button>
          </div>
        </section>
      </div>`;
  }

  function renderProfilePage() {
    const root = $("#profileRoot");
    if (!root || !window.APAuth) return;
    const user = window.APAuth.getCurrentUser();

    if (!user) {
      root.innerHTML = `
        <section class="profile-card profile-signedout">
          <h1>Sign in to your Profile</h1>
          <p class="note">Create an account or sign in to customize your username and photo, and keep a personal database of every movie and series you watch.</p>
          <div class="profile-actions">
            <button type="button" class="btn" id="profileOpenSignIn">Sign In</button>
            <button type="button" class="btn-ghost" id="profileOpenSignUp">Create Account</button>
          </div>
        </section>
        ${renderSettingsSection()}`;
      return;
    }

    const avatarPreview = (pendingPhoto !== undefined ? pendingPhoto : user.photo)
      ? `<img class="profile-avatar-lg" id="profileAvatarPreview" src="${esc(pendingPhoto !== undefined ? pendingPhoto : user.photo)}" alt="${esc(user.username)}">`
      : `<div class="profile-avatar-lg fallback" id="profileAvatarPreview">${esc((user.username || "?")[0].toUpperCase())}</div>`;

    const history = Array.isArray(user.history) ? user.history : [];
    const movieCount = history.filter((h) => h.type !== "tv").length;
    const tvCount = history.filter((h) => h.type === "tv").length;
    if (activeProfileTab === "admin" && user.role !== "admin") activeProfileTab = "history";

    const filteredHistory = history.filter((item) => {
      const itemType = item.type === "tv" ? "tv" : "movie";
      if (historyFilterType !== "all" && itemType !== historyFilterType) return false;
      if (historySearchQuery.trim()) {
        return String(item.title || "").toLowerCase().includes(historySearchQuery.trim().toLowerCase());
      }
      return true;
    });

    root.innerHTML = `
      <section class="profile-card profile-hero-card">
        <div class="profile-header">
          <div class="profile-identity">
            ${avatarPreview}
            <div>
              <div class="profile-name-row">
                <h1>${esc(user.username)}</h1>
                <span class="meta-pill ${user.role === "admin" ? "score" : ""}">${esc(user.role === "admin" ? "Admin" : "Member")}</span>
              </div>
              <div class="profile-stats">
                <span><strong>${history.length}</strong> Watched</span>
                <span><strong>${movieCount}</strong> Movies</span>
                <span><strong>${tvCount}</strong> TV</span>
              </div>
            </div>
          </div>
          <div class="profile-header-actions">
            <button type="button" class="btn-ghost" id="toggleEditProfileBtn">${editProfileOpen ? "Close Edit" : "Edit Profile"}</button>
            <button type="button" class="btn-ghost" id="profileSignOutBtn">Sign Out</button>
          </div>
        </div>

        <form id="profileEditForm" class="profile-edit-form" ${editProfileOpen ? "" : "hidden"}>
          <div class="profile-field">
            <label for="profileUsernameInput">Username</label>
            <input id="profileUsernameInput" type="text" value="${esc(user.username)}" ${user.role === "admin" ? "readonly title=\"Admin username is fixed\"" : ""} required>
          </div>
          <div class="profile-field">
            <label for="profilePhotoInput">Upload Profile Photo</label>
            <input id="profilePhotoInput" type="file" accept="image/*">
          </div>
          <div class="profile-edit-actions">
            <button type="submit" class="btn" id="profileSaveBtn">Save Profile</button>
            <span class="note" id="profileSaveMsg" aria-live="polite"></span>
          </div>
        </form>
      </section>

      ${renderSettingsSection()}

      <nav class="profile-tabs" role="tablist" aria-label="Profile sections">
        <button type="button" class="profile-tab ${activeProfileTab === "history" ? "is-active" : ""}" data-profile-tab="history" role="tab" aria-selected="${activeProfileTab === "history"}">Watch History</button>
        <button type="button" class="profile-tab ${activeProfileTab === "sessions" ? "is-active" : ""}" data-profile-tab="sessions" role="tab" aria-selected="${activeProfileTab === "sessions"}">Sessions</button>
        ${user.role === "admin"
          ? `<button type="button" class="profile-tab ${activeProfileTab === "admin" ? "is-active" : ""}" data-profile-tab="admin" role="tab" aria-selected="${activeProfileTab === "admin"}">Admin</button>`
          : ""}
      </nav>

      <div class="profile-tab-panel" ${activeProfileTab === "history" ? "" : "hidden"}>
        <section class="profile-card">
          <div class="profile-section-head">
            <div>
              <h2>Watch History</h2>
              <p class="note">Synced automatically when you watch titles while signed in.</p>
            </div>
            <div class="profile-toolbar-actions">
              ${history.length ? `<button type="button" class="btn-ghost" id="exportHistoryBtn">Export JSON</button>` : ""}
              ${history.length ? `<button type="button" class="btn-ghost" id="clearHistoryBtn">Clear</button>` : ""}
            </div>
          </div>
          ${history.length
            ? `<div class="profile-toolbar">
                <div class="profile-filter-pills">
                  <button type="button" class="disc-pill ${historyFilterType === "all" ? "is-active" : ""}" data-history-type="all">All (${history.length})</button>
                  <button type="button" class="disc-pill ${historyFilterType === "movie" ? "is-active" : ""}" data-history-type="movie">Movies (${movieCount})</button>
                  <button type="button" class="disc-pill ${historyFilterType === "tv" ? "is-active" : ""}" data-history-type="tv">TV (${tvCount})</button>
                </div>
                <input type="search" id="historySearchInput" class="profile-search-input" value="${esc(historySearchQuery)}" placeholder="Filter your history…" aria-label="Filter watch history">
              </div>`
            : ""}
          <div id="profileHistoryHost">${renderHistoryCards(filteredHistory)}</div>
        </section>
      </div>

      <div class="profile-tab-panel" ${activeProfileTab === "sessions" ? "" : "hidden"}>
        <section class="profile-card">
          <div class="profile-section-head">
            <div>
              <h2>Viewing Sessions</h2>
              <p class="note">Playback visits and resume timestamps.</p>
            </div>
          </div>
          <div id="playbackSessionsHost"><p class="note">Loading viewing sessions…</p></div>
        </section>
      </div>

      ${user.role === "admin"
        ? `
          <div class="profile-tab-panel" ${activeProfileTab === "admin" ? "" : "hidden"}>
            <section class="profile-card admin-panel">
              <div class="profile-section-head">
                <div>
                  <h2>Admin Console</h2>
                  <p class="note">Inspect registered accounts and watched histories.</p>
                </div>
                <div class="profile-toolbar-actions">
                  <input type="search" id="adminUserSearchInput" class="profile-search-input" value="${esc(adminSearchQuery)}" placeholder="Filter users…" aria-label="Filter users">
                  <button type="button" class="btn-ghost" id="refreshAdminBtn">Refresh</button>
                </div>
              </div>
              <div id="adminUsersHost"><p class="note">Loading users…</p></div>
            </section>
          </div>`
        : ""}`;

    if (user.role === "admin" && activeProfileTab === "admin") {
      if (cachedAdminUsers) renderAdminUsersList(cachedAdminUsers);
      else renderAdminSection();
    }
    if (activeProfileTab === "sessions") {
      renderPlaybackSessions();
    }
  }

  document.addEventListener("change", async (e) => {
    const toggleKey = e.target.dataset?.settingToggle;
    if (toggleKey && window.APSettings) {
      window.APSettings.set({ [toggleKey]: Boolean(e.target.checked) });
      return;
    }
    const selectKey = e.target.dataset?.settingSelect;
    if (selectKey && window.APSettings) {
      const val = selectKey === "countdownSeconds" ? Number(e.target.value) : e.target.value;
      window.APSettings.set({ [selectKey]: val });
      return;
    }
    if (e.target.id !== "profilePhotoInput") return;
    const file = e.target.files?.[0];
    if (!file) return;
    const msg = $("#profileSaveMsg");
    try {
      pendingPhoto = await window.APAuth.resizeAvatarFile(file);
      const preview = $("#profileAvatarPreview");
      if (preview) {
        if (preview.tagName === "IMG") {
          preview.src = pendingPhoto;
        } else {
          const img = document.createElement("img");
          img.className = "profile-avatar-lg";
          img.id = "profileAvatarPreview";
          img.src = pendingPhoto;
          img.alt = "";
          preview.replaceWith(img);
        }
      }
      if (msg) msg.textContent = "Photo ready — click Save Profile.";
    } catch (err) {
      if (msg) msg.textContent = err?.message || "Invalid image.";
    }
  });

  document.addEventListener("submit", async (e) => {
    if (e.target.id === "profileEditForm") {
      e.preventDefault();
      const msg = $("#profileSaveMsg");
      const btn = $("#profileSaveBtn");
      const username = $("#profileUsernameInput")?.value.trim();
      btn.disabled = true;
      try {
        await window.APAuth.updateProfile({ username, photo: pendingPhoto });
        pendingPhoto = undefined;
        renderProfilePage();
        const savedMsg = $("#profileSaveMsg");
        if (savedMsg) savedMsg.textContent = "Profile saved!";
      } catch (err) {
        if (msg) msg.textContent = err?.message || "Could not update profile.";
      } finally {
        btn.disabled = false;
      }
      return;
    }

    if (e.target.id === "searchForm") {
      e.preventDefault();
      const q = $("#q")?.value.trim();
      if (q) window.location.href = `./?q=${encodeURIComponent(q)}`;
    }
  });

  document.addEventListener("click", async (e) => {
    if (e.target.closest("#profileOpenSignIn")) {
      window.APAuth.openAuthModal("signin");
    } else if (e.target.closest("#profileOpenSignUp")) {
      window.APAuth.openAuthModal("signup");
    } else if (e.target.closest("#profileSignOutBtn")) {
      pendingPhoto = undefined;
      await window.APAuth.signOut();
      renderProfilePage();
    } else if (e.target.closest("#clearHistoryBtn")) {
      await window.APAuth.clearMyHistory();
      renderProfilePage();
    } else if (e.target.closest("#refreshAdminBtn")) {
      cachedAdminUsers = null;
      renderAdminSection();
    } else if (e.target.closest("#toggleEditProfileBtn")) {
      editProfileOpen = !editProfileOpen;
      renderProfilePage();
    } else if (e.target.closest("#exportHistoryBtn")) {
      const user = window.APAuth.getCurrentUser();
      const data = JSON.stringify(user?.history || [], null, 2);
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `absolute-padam-${(user?.username || "history").toLowerCase()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (e.target.closest("#clearPlayerCacheBtn")) {
      try {
        Object.keys(localStorage).forEach((k) => {
          if (k.startsWith("ap_player_preference_v1") || k.startsWith("ap_player_source_preference_v1")) {
            localStorage.removeItem(k);
          }
        });
      } catch {}
      const btn = e.target.closest("#clearPlayerCacheBtn");
      if (btn) {
        btn.textContent = "Cleared";
        btn.disabled = true;
        window.setTimeout(() => {
          btn.textContent = "Clear";
          btn.disabled = false;
        }, 1500);
      }
    } else if (e.target.closest("#resetSettingsBtn")) {
      if (window.APSettings) {
        window.APSettings.set(window.APSettings.DEFAULTS);
        renderProfilePage();
      }
    } else if (e.target.closest("[data-profile-tab]")) {
      activeProfileTab = e.target.closest("[data-profile-tab]").dataset.profileTab;
      renderProfilePage();
    } else if (e.target.closest("[data-history-type]")) {
      historyFilterType = e.target.closest("[data-history-type]").dataset.historyType;
      renderProfilePage();
    } else if (e.target.closest("#openAccentPickerBtn")) {
      openAccentColorPicker();
    }
  });

  function hexToHsv(hex) {
    const clean = window.APSettings.resolveAccentHex(hex);
    const r = parseInt(clean.slice(1, 3), 16) / 255;
    const g = parseInt(clean.slice(3, 5), 16) / 255;
    const b = parseInt(clean.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    if (d) {
      h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h = Math.round((h * 60 + 360) % 360);
    }
    const s = max === 0 ? 0 : d / max;
    return { h, s, v: max };
  }

  function hsvToHex(h, s, v) {
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function openAccentColorPicker() {
    if (!window.APSettings) return;
    document.getElementById("apColorModal")?.remove();
    const initialSettings = window.APSettings.get();
    const initialHex = window.APSettings.resolveAccentHex(initialSettings.accentColor);
    let hsv = hexToHsv(initialHex);
    let currentHex = initialHex;

    const modal = document.createElement("div");
    modal.id = "apColorModal";
    modal.className = "ap-color-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Choose accent colour");
    modal.innerHTML = `
      <div class="ap-color-dialog">
        <div class="ap-color-dialog-head">
          <div>
            <h3>Website Accent Colour</h3>
            <p>Changes buttons, tabs, scrollbars, logo, and profile glow.</p>
          </div>
          <button type="button" class="ap-color-close" id="apPickerCloseBtn" aria-label="Close">&times;</button>
        </div>
        <div class="ap-spectrum-wrap">
          <canvas id="apPickerCanvas" width="320" height="176"></canvas>
          <span class="ap-spectrum-thumb" id="apSpectrumThumb"></span>
        </div>
        <div class="ap-hue-wrap">
          <input type="range" class="ap-hue-slider" id="apPickerHue" min="0" max="360" value="${hsv.h}" aria-label="Hue">
        </div>
        <div class="ap-color-controls">
          <div class="ap-color-preview-pill">
            <span class="ap-color-dot" id="apPickerPreviewDot"></span>
            <input type="text" class="ap-hex-input" id="apPickerHex" value="${initialHex.toUpperCase()}" maxlength="7" spellcheck="false" aria-label="Hex color code">
          </div>
          <button type="button" class="btn-ghost" id="apPickerDefaultBtn">Neon Red</button>
        </div>
        <div class="ap-color-dialog-actions">
          <button type="button" class="btn-ghost" id="apPickerCancelBtn">Cancel</button>
          <button type="button" class="btn" id="apPickerApplyBtn">Apply Colour</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const canvas = modal.querySelector("#apPickerCanvas");
    const ctx = canvas.getContext("2d");
    const thumb = modal.querySelector("#apSpectrumThumb");
    const hueSlider = modal.querySelector("#apPickerHue");
    const hexInput = modal.querySelector("#apPickerHex");
    const previewDot = modal.querySelector("#apPickerPreviewDot");

    function drawSpectrum() {
      const w = canvas.width, h = canvas.height;
      ctx.fillStyle = `hsl(${hsv.h}, 100%, 50%)`;
      ctx.fillRect(0, 0, w, h);
      const whiteGrad = ctx.createLinearGradient(0, 0, w, 0);
      whiteGrad.addColorStop(0, "#ffffff");
      whiteGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = whiteGrad;
      ctx.fillRect(0, 0, w, h);
      const blackGrad = ctx.createLinearGradient(0, 0, 0, h);
      blackGrad.addColorStop(0, "rgba(0,0,0,0)");
      blackGrad.addColorStop(1, "#000000");
      ctx.fillStyle = blackGrad;
      ctx.fillRect(0, 0, w, h);
    }

    function syncUI({ previewSite = true } = {}) {
      currentHex = hsvToHex(hsv.h, hsv.s, hsv.v);
      thumb.style.left = `${(hsv.s * 100).toFixed(2)}%`;
      thumb.style.top = `${((1 - hsv.v) * 100).toFixed(2)}%`;
      thumb.style.background = currentHex;
      hueSlider.value = String(hsv.h);
      if (document.activeElement !== hexInput) {
        hexInput.value = currentHex.toUpperCase();
      }
      previewDot.style.background = currentHex;
      previewDot.style.boxShadow = `0 0 14px ${currentHex}`;
      if (previewSite) {
        window.APSettings.applyLook({ ...initialSettings, accentColor: currentHex });
      }
    }

    function pickAtPointer(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      hsv.s = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      hsv.v = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height));
      syncUI();
    }

    drawSpectrum();
    syncUI({ previewSite: false });

    let dragging = false;
    canvas.addEventListener("pointerdown", (ev) => {
      dragging = true;
      canvas.setPointerCapture(ev.pointerId);
      pickAtPointer(ev.clientX, ev.clientY);
    });
    canvas.addEventListener("pointermove", (ev) => {
      if (dragging) pickAtPointer(ev.clientX, ev.clientY);
    });
    canvas.addEventListener("pointerup", () => { dragging = false; });
    canvas.addEventListener("pointercancel", () => { dragging = false; });

    hueSlider.addEventListener("input", () => {
      hsv.h = Number(hueSlider.value) || 0;
      drawSpectrum();
      syncUI();
    });

    hexInput.addEventListener("input", () => {
      const raw = hexInput.value.trim();
      const normalized = raw.startsWith("#") ? raw : `#${raw}`;
      if (/^#[0-9a-fA-F]{6}$/.test(normalized)) {
        hsv = hexToHsv(normalized);
        drawSpectrum();
        syncUI();
      }
    });

    const closeAndRevert = () => {
      window.removeEventListener("keydown", onKeyDown);
      window.APSettings.applyLook(initialSettings);
      modal.remove();
    };
    const onKeyDown = (ev) => {
      if (ev.key === "Escape") closeAndRevert();
    };
    window.addEventListener("keydown", onKeyDown);

    modal.addEventListener("click", (ev) => {
      if (ev.target === modal) closeAndRevert();
    });
    modal.querySelector("#apPickerCloseBtn").addEventListener("click", closeAndRevert);
    modal.querySelector("#apPickerCancelBtn").addEventListener("click", closeAndRevert);
    modal.querySelector("#apPickerDefaultBtn").addEventListener("click", () => {
      hsv = hexToHsv(window.APSettings.DEFAULT_ACCENT_HEX);
      drawSpectrum();
      syncUI();
    });
    modal.querySelector("#apPickerApplyBtn").addEventListener("click", () => {
      window.removeEventListener("keydown", onKeyDown);
      modal.remove();
      window.APSettings.set({ accentColor: currentHex });
      renderProfilePage();
    });
  }

  document.addEventListener("input", (e) => {
    const target = e.target;
    if (!target) return;

    if (target.id === "historySearchInput") {
      historySearchQuery = target.value;
      const history = window.APAuth.getCurrentUser()?.history || [];
      const q = historySearchQuery.trim().toLowerCase();
      const filteredHistory = history.filter((item) => {
        if (historyFilterType !== "all" && item.type !== historyFilterType) return false;
        if (q && !String(item.title || "").toLowerCase().includes(q)) return false;
        return true;
      });
      const host = $("#profileHistoryHost");
      if (host) host.innerHTML = renderHistoryCards(filteredHistory);
      return;
    }

    if (target.id === "adminUserSearchInput") {
      adminSearchQuery = target.value;
      if (cachedAdminUsers) {
        renderAdminUsersList(cachedAdminUsers);
      }
    }
  });

  document.addEventListener("ap-auth-change", () => {
    pendingPhoto = undefined;
    renderProfilePage();
  });
  document.addEventListener("ap-settings-change", () => renderProfilePage());
  document.addEventListener("ap-settings-save-error", (event) => {
    const host = $("#profileSettingsHost");
    if (!host) return;
    let status = host.querySelector(".ap-settings-sync-status");
    if (!status) {
      status = document.createElement("p");
      status.className = "ap-settings-sync-status note";
      host.append(status);
    }
    status.textContent = `Settings saved on this device; sync failed: ${event.detail?.message || "please try again"}`;
    status.setAttribute("role", "status");
  });
  window.addEventListener("ap-playback-progress-updated", renderPlaybackSessions);

  renderProfilePage();
})();
