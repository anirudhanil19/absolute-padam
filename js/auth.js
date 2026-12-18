/* Supabase-backed Auth, Profile & Viewed History Database */
(() => {
  const LOCAL_SESSION_KEY = "ap_local_session_v1";
  const playbackChannel = typeof BroadcastChannel === "function"
    ? new BroadcastChannel("ap-playback-progress")
    : null;

  function notifyPlaybackChange() {
    window.dispatchEvent(new Event("ap-playback-progress-updated"));
    playbackChannel?.postMessage({ type: "updated" });
  }

  function safeReadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeWriteJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  function getSession() {
    return safeReadJson(LOCAL_SESSION_KEY, null);
  }

  function setSession(session) {
    if (!session) {
      try { localStorage.removeItem(LOCAL_SESSION_KEY); } catch {}
    } else {
      safeWriteJson(LOCAL_SESSION_KEY, session);
    }
  }

  function sanitizeUser(u) {
    if (!u) return null;
    return {
      id: u.id,
      username: u.username,
      role: u.role || "user",
      photo: u.photo || "",
      createdAt: u.createdAt || u.created_at || "",
      history: Array.isArray(u.history) ? u.history : []
    };
  }

  function getSupabaseConfig() {
    const cfg = typeof CONFIG !== "undefined" ? CONFIG : window.CONFIG;
    const url = String(cfg?.SUPABASE?.URL || "").replace(/\/+$/, "");
    const key = String(cfg?.SUPABASE?.KEY || "").trim();
    if (!url || !key) {
      throw new Error("Supabase configuration is missing in js/config.js.");
    }
    return { url, key };
  }

  async function sbRpc(fnName, params = {}, options = {}) {
    const { url, key } = getSupabaseConfig();
    const res = await fetch(`${url}/rest/v1/rpc/${fnName}`, {
      method: "POST",
      keepalive: Boolean(options.keepalive),
      headers: {
        "Content-Type": "application/json",
        apikey: key
      },
      body: JSON.stringify(params)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.message || data?.error || "Supabase request failed.");
    }
    if (data && data.ok === false) {
      throw new Error(data.error || "Request failed.");
    }
    return data;
  }

  function getCurrentUser() {
    const session = getSession();
    if (!session?.token || !session?.user) return null;
    return sanitizeUser(session.user);
  }

  async function refreshSessionFromServer() {
    const session = getSession();
    if (!session?.token) return null;
    try {
      const data = await sbRpc("ap_get_me", { p_token: session.token });
      if (data?.user) {
        const user = sanitizeUser(data.user);
        setSession({ token: session.token, userId: user.id, username: user.username, user });
        renderNavAccount();
        document.dispatchEvent(new CustomEvent("ap-auth-change", { detail: { user } }));
        return user;
      }
    } catch {
      setSession(null);
      renderNavAccount();
      document.dispatchEvent(new CustomEvent("ap-auth-change", { detail: { user: null } }));
      return null;
    }
    return getCurrentUser();
  }

  async function signUp(username, password) {
    const uname = String(username || "").trim();
    const pass = String(password || "");
    if (uname.length < 2 || uname.length > 32) {
      throw new Error("Username must be 2–32 characters.");
    }
    if (pass.length < 4) {
      throw new Error("Password must be at least 4 characters.");
    }

    const data = await sbRpc("ap_signup", { p_username: uname, p_password: pass });
    const user = sanitizeUser(data.user);
    setSession({ token: data.token, userId: user.id, username: user.username, user });
    renderNavAccount();
    document.dispatchEvent(new CustomEvent("ap-auth-change", { detail: { user } }));
    return user;
  }

  async function signIn(username, password) {
    const uname = String(username || "").trim();
    const pass = String(password || "");
    if (!uname || !pass) throw new Error("Enter username and password.");

    const data = await sbRpc("ap_login", { p_username: uname, p_password: pass });
    const user = sanitizeUser(data.user);
    setSession({ token: data.token, userId: user.id, username: user.username, user });
    renderNavAccount();
    document.dispatchEvent(new CustomEvent("ap-auth-change", { detail: { user } }));
    return user;
  }

  async function signOut() {
    const session = getSession();
    if (session?.token) {
      try {
        await sbRpc("ap_logout", { p_token: session.token });
      } catch {}
    }
    setSession(null);
    renderNavAccount();
    document.dispatchEvent(new CustomEvent("ap-auth-change", { detail: { user: null } }));
  }

  async function updateProfile({ username, photo }) {
    const session = getSession();
    const current = getCurrentUser();
    if (!session?.token || !current) throw new Error("Please sign in first.");

    const nextName = username !== undefined ? String(username || "").trim() : current.username;
    if (nextName.length < 2 || nextName.length > 32) {
      throw new Error("Username must be 2–32 characters.");
    }
    if (current.role === "admin" && nextName.toLowerCase() !== "admin") {
      throw new Error("Admin username cannot be renamed.");
    }

    const data = await sbRpc("ap_update_profile", {
      p_token: session.token,
      p_username: username !== undefined ? nextName : null,
      p_photo: photo !== undefined ? photo : null
    });

    const updated = sanitizeUser(data.user);
    setSession({ token: session.token, userId: updated.id, username: updated.username, user: updated });
    renderNavAccount();
    document.dispatchEvent(new CustomEvent("ap-auth-change", { detail: { user: updated } }));
    return updated;
  }

  async function recordViewedTitle(entry) {
    const session = getSession();
    const current = getCurrentUser();
    if (!session?.token || !current || !entry?.id || !entry?.title) return;

    const record = {
      id: String(entry.id),
      type: entry.type === "tv" ? "tv" : "movie",
      title: String(entry.title),
      poster_path: String(entry.poster_path || ""),
      backdrop_path: String(entry.backdrop_path || ""),
      year: String(entry.year || ""),
      season: entry.type === "tv" ? Number(entry.season || 1) : null,
      episode: entry.type === "tv" ? Number(entry.episode || 1) : null,
      episodeName: entry.type === "tv" ? String(entry.episodeName || "") : "",
      server: String(entry.server || ""),
      viewedAt: new Date().toISOString()
    };

    const matchKey = `${record.type}:${record.id}:${record.season || ""}:${record.episode || ""}`;
    const nextHistory = [
      record,
      ...(current.history || []).filter(
        (h) => `${h.type}:${h.id}:${h.season || ""}:${h.episode || ""}` !== matchKey
      )
    ].slice(0, 200);
    setSession({ ...session, user: { ...current, history: nextHistory } });

    await sbRpc("ap_record_watch", {
      p_token: session.token,
      p_media_id: record.id,
      p_type: record.type,
      p_title: record.title,
      p_poster_path: record.poster_path,
      p_backdrop_path: record.backdrop_path,
      p_year: record.year,
      p_season: record.season,
      p_episode: record.episode,
      p_episode_name: record.episodeName,
      p_server: record.server
    });
  }

  function getPlaybackSessionToken() {
    const session = getSession();
    return session?.token && getCurrentUser() ? session.token : "";
  }

  async function getPlaybackProgress() {
    const token = getPlaybackSessionToken();
    if (!token) return [];
    const data = await sbRpc("ap_get_playback_progress", { p_token: token });
    return Array.isArray(data) ? data : [];
  }

  async function getUserSettings() {
    const token = getPlaybackSessionToken();
    if (!token) return null;
    const data = await sbRpc("ap_get_user_settings", { p_token: token });
    return data && typeof data === "object" && Object.keys(data).length ? data : null;
  }

  async function saveUserSettings(settings) {
    const token = getPlaybackSessionToken();
    if (!token) return null;
    return sbRpc("ap_save_user_settings", { p_token: token, p_settings: settings }, { keepalive: true });
  }

  async function savePlaybackProgress(entry, { keepalive = false } = {}) {
    const token = getPlaybackSessionToken();
    if (!token || !entry?.media_id || !entry?.title) return null;
    const result = await sbRpc("ap_upsert_playback_progress", {
      p_token: token,
      p_entry: entry
    }, { keepalive });
    notifyPlaybackChange();
    return result;
  }

  async function startViewingSession(entry) {
    const token = getPlaybackSessionToken();
    if (!token || !entry?.media_id || !entry?.title) return null;
    const data = await sbRpc("ap_start_viewing_session", {
      p_token: token,
      p_entry: entry
    });
    notifyPlaybackChange();
    return data?.id || null;
  }

  async function updateViewingSession(id, currentTimeSeconds, completionStatus = false, { keepalive = false } = {}) {
    const token = getPlaybackSessionToken();
    if (!token || !id) return null;
    return sbRpc("ap_update_viewing_session", {
      p_token: token,
      p_session_id: id,
      p_current_time_seconds: Math.max(0, Number(currentTimeSeconds) || 0),
      p_completion_status: Boolean(completionStatus)
    }, { keepalive });
  }

  async function getViewingSessions() {
    const token = getPlaybackSessionToken();
    if (!token) return [];
    const data = await sbRpc("ap_get_viewing_sessions", { p_token: token });
    return Array.isArray(data) ? data : [];
  }

  async function clearMyHistory() {
    const session = getSession();
    const current = getCurrentUser();
    if (!session?.token || !current) return;

    await sbRpc("ap_clear_history", { p_token: session.token });
    const updated = { ...current, history: [] };
    setSession({ ...session, user: updated });
    document.dispatchEvent(new CustomEvent("ap-auth-change", { detail: { user: updated } }));
  }

  async function getAdminUsers() {
    const session = getSession();
    const current = getCurrentUser();
    if (!session?.token || !current || current.role !== "admin") {
      throw new Error("Admin access required.");
    }
    const data = await sbRpc("ap_admin_list_users", { p_token: session.token });
    return Array.isArray(data.users) ? data.users.map(sanitizeUser) : [];
  }

  function resizeAvatarFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("Please choose an image file."));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const size = 256;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          const minDim = Math.min(img.width, img.height);
          const sx = (img.width - minDim) / 2;
          const sy = (img.height - minDim) / 2;
          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
          resolve(canvas.toDataURL("image/jpeg", 0.84));
        };
        img.onerror = () => reject(new Error("Could not read image."));
        img.src = String(reader.result || "");
      };
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.readAsDataURL(file);
    });
  }

  function ensureAuthModal() {
    let modal = $("#authModal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "authModal";
    modal.className = "modal auth-modal";
    modal.hidden = true;
    modal.innerHTML = `
      <div class="sheet auth-sheet" role="dialog" aria-modal="true" aria-label="Sign in to Absolute Padam">
        <button type="button" class="close" data-auth-close aria-label="Close">&times;</button>
        <div class="auth-body">
          <div class="auth-tabs" role="tablist">
            <button type="button" class="auth-tab is-active" data-auth-mode="signin">Sign In</button>
            <button type="button" class="auth-tab" data-auth-mode="signup">Create Account</button>
          </div>
          <h2 id="authModalTitle">Sign In</h2>
          <p class="auth-sub" id="authModalSub">Sync your viewed movies &amp; series across your profile.</p>
          <form id="authModalForm" class="auth-form">
            <label>
              <span>Username</span>
              <input id="authUserInput" type="text" autocomplete="username" placeholder="Enter username" required>
            </label>
            <label>
              <span>Password</span>
              <input id="authPassInput" type="password" autocomplete="current-password" placeholder="Enter password" required>
            </label>
            <p class="auth-err" id="authErr" hidden></p>
            <button type="submit" class="btn auth-submit" id="authSubmitBtn">Sign In</button>
          </form>
        </div>
      </div>`;
    document.body.append(modal);

    let mode = "signin";
    const setMode = (next) => {
      mode = next === "signup" ? "signup" : "signin";
      modal.querySelectorAll("[data-auth-mode]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.authMode === mode);
      });
      $("#authModalTitle").textContent = mode === "signup" ? "Create Account" : "Sign In";
      $("#authModalSub").textContent =
        mode === "signup"
          ? "Create a profile to track your viewed movies & series."
          : "Sign in to access your profile, photo, and watch history.";
      $("#authSubmitBtn").textContent = mode === "signup" ? "Create Account" : "Sign In";
      $("#authPassInput").setAttribute("autocomplete", mode === "signup" ? "new-password" : "current-password");
      const err = $("#authErr");
      if (err) { err.hidden = true; err.textContent = ""; }
    };

    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest("[data-auth-close]")) {
        modal.hidden = true;
        return;
      }
      const modeBtn = e.target.closest("[data-auth-mode]");
      if (modeBtn) setMode(modeBtn.dataset.authMode);
    });

    $("#authModalForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const err = $("#authErr");
      const btn = $("#authSubmitBtn");
      const username = $("#authUserInput").value.trim();
      const password = $("#authPassInput").value;
      if (err) { err.hidden = true; err.textContent = ""; }
      btn.disabled = true;
      try {
        if (mode === "signup") await signUp(username, password);
        else await signIn(username, password);
        modal.hidden = true;
        $("#authModalForm").reset();
      } catch (ex) {
        if (err) {
          err.textContent = ex?.message || "Authentication failed.";
          err.hidden = false;
        }
      } finally {
        btn.disabled = false;
      }
    });

    modal._setMode = setMode;
    return modal;
  }

  function openAuthModal(mode = "signin") {
    const modal = ensureAuthModal();
    modal._setMode(mode);
    modal.hidden = false;
    $("#authUserInput")?.focus();
  }

  function renderNavAccount() {
    const navRight = document.querySelector(".nav-right");
    if (!navRight) return;
    let host = $("#navAccountHost");
    if (!host) {
      host = document.createElement("div");
      host.id = "navAccountHost";
      host.className = "nav-account";
      navRight.append(host);
    }
    const user = getCurrentUser();
    if (!user) {
      host.innerHTML = `
        <a class="nav-settings-btn" href="profile.html#settings" title="Settings" aria-label="Settings">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
        </a>
        <button type="button" class="nav-signin-btn" id="navSignInBtn" aria-label="Sign In" title="Sign In">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          <span class="nav-signin-label">Sign In</span>
        </button>`;
      return;
    }
    const avatar = user.photo
      ? `<img class="nav-avatar-img" src="${esc(user.photo)}" alt="">`
      : `<span class="nav-avatar-fallback">${esc((user.username || "?")[0].toUpperCase())}</span>`;
    if ($("#continueWatching")) {
      host.innerHTML = `<div class="nav-profile-menu-wrap">
        <a class="nav-profile-pill" id="navProfilePill" href="profile.html" title="${esc(user.username)}" aria-label="${esc(user.username)} — Profile &amp; Watch History" aria-haspopup="true" aria-expanded="false" aria-controls="profileContinuePopover">${avatar}</a>
        <section class="profile-continue-popover" id="profileContinuePopover" aria-label="Continue Watching" hidden>
          <h2>Continue Watching</h2>
          <div id="profileContinueList"><p class="profile-continue-empty">Loading your titles…</p></div>
        </section>
      </div>`;
      return;
    }
    host.innerHTML = `
      <a class="nav-profile-pill" href="profile.html" title="${esc(user.username)} — Profile &amp; Watch History" aria-label="${esc(user.username)} — Profile &amp; Watch History">
        ${avatar}
      </a>`;
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("#navSignInBtn")) {
      openAuthModal("signin");
    }
  });

  renderNavAccount();
  refreshSessionFromServer();

  window.APAuth = {
    getCurrentUser,
    signIn,
    signUp,
    signOut,
    updateProfile,
    recordViewedTitle,
    getPlaybackProgress,
    getUserSettings,
    saveUserSettings,
    savePlaybackProgress,
    startViewingSession,
    updateViewingSession,
    getViewingSessions,
    clearMyHistory,
    getAdminUsers,
    openAuthModal,
    resizeAvatarFile,
    renderNavAccount
  };
})();
