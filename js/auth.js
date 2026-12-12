/* Hybrid Local (localStorage) + Server (/api) Auth, Profile & Viewed History Database */
(() => {
  const LOCAL_USERS_KEY = "ap_local_users_v1";
  const LOCAL_SESSION_KEY = "ap_local_session_v1";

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

  function ensureLocalUsers() {
    let users = safeReadJson(LOCAL_USERS_KEY, []);
    if (!Array.isArray(users)) users = [];
    if (!users.some((u) => String(u.username || "").toLowerCase() === "admin")) {
      users.unshift({
        id: "admin-1",
        username: "admin",
        password: "admin123",
        role: "admin",
        photo: "",
        createdAt: new Date().toISOString(),
        history: []
      });
      safeWriteJson(LOCAL_USERS_KEY, users);
    }
    return users;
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

  function sanitizeLocalUser(u) {
    if (!u) return null;
    return {
      id: u.id,
      username: u.username,
      role: u.role || "user",
      photo: u.photo || "",
      createdAt: u.createdAt,
      history: Array.isArray(u.history) ? u.history : []
    };
  }

  function syncLocalUser(userObj, passwordIfKnown) {
    if (!userObj || !userObj.username) return;
    const users = ensureLocalUsers();
    const idx = users.findIndex(
      (u) => u.id === userObj.id || u.username.toLowerCase() === userObj.username.toLowerCase()
    );
    const mergedHistory = mergeHistories(
      idx >= 0 ? users[idx].history : [],
      userObj.history || []
    );
    const record = {
      id: userObj.id || (idx >= 0 ? users[idx].id : "u-" + Date.now()),
      username: userObj.username,
      password: passwordIfKnown || (idx >= 0 ? users[idx].password : ""),
      role: userObj.role || (idx >= 0 ? users[idx].role : "user"),
      photo: userObj.photo !== undefined ? userObj.photo : (idx >= 0 ? users[idx].photo : ""),
      createdAt: userObj.createdAt || (idx >= 0 ? users[idx].createdAt : new Date().toISOString()),
      history: mergedHistory
    };
    if (idx >= 0) users[idx] = record;
    else users.push(record);
    safeWriteJson(LOCAL_USERS_KEY, users);
  }

  function mergeHistories(a = [], b = []) {
    const map = new Map();
    for (const item of [...b, ...a]) {
      if (!item || !item.id) continue;
      const key = `${item.type || "movie"}:${item.id}:${item.season || ""}:${item.episode || ""}`;
      if (!map.has(key)) map.set(key, item);
    }
    return Array.from(map.values())
      .sort((x, y) => String(y.viewedAt || "").localeCompare(String(x.viewedAt || "")))
      .slice(0, 200);
  }

  async function apiFetch(path, options = {}) {
    const session = getSession();
    const headers = Object.assign(
      { "Content-Type": "application/json" },
      session?.token ? { Authorization: `Bearer ${session.token}` } : {},
      options.headers || {}
    );
    const res = await fetch(path, Object.assign({}, options, { headers }));
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  }

  function getCurrentUser() {
    const session = getSession();
    if (!session) return null;
    const users = ensureLocalUsers();
    const found = users.find(
      (u) => u.id === session.userId || u.username.toLowerCase() === String(session.username || "").toLowerCase()
    );
    return found ? sanitizeLocalUser(found) : (session.user || null);
  }

  async function refreshSessionFromServer() {
    const session = getSession();
    if (!session?.token) return getCurrentUser();
    try {
      const res = await apiFetch("/api/auth/me", { method: "GET" });
      if (res.ok && res.data?.user) {
        syncLocalUser(res.data.user);
        setSession({ ...session, userId: res.data.user.id, username: res.data.user.username, user: res.data.user });
        renderNavAccount();
        return res.data.user;
      }
    } catch {}
    return getCurrentUser();
  }

  async function signUp(username, password) {
    const uname = String(username || "").trim();
    const pass = String(password || "");
    if (uname.length < 2) throw new Error("Username must be at least 2 characters.");
    if (pass.length < 4) throw new Error("Password must be at least 4 characters.");

    let serverUser = null;
    let token = "";
    try {
      const res = await apiFetch("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({ username: uname, password: pass })
      });
      if (res.ok && res.data?.user) {
        serverUser = res.data.user;
        token = res.data.token || "";
      } else if (res.status >= 400 && res.status < 500) {
        throw new Error(res.data?.error || "Could not create account.");
      }
    } catch (err) {
      if (err?.message && /already exists|characters/i.test(err.message)) throw err;
    }

    const users = ensureLocalUsers();
    if (!serverUser && users.some((u) => u.username.toLowerCase() === uname.toLowerCase())) {
      throw new Error("Username already exists.");
    }

    const finalUser = serverUser || {
      id: "u-" + Date.now(),
      username: uname,
      role: "user",
      photo: "",
      createdAt: new Date().toISOString(),
      history: []
    };
    syncLocalUser(finalUser, pass);
    setSession({ token, userId: finalUser.id, username: finalUser.username, user: sanitizeLocalUser(finalUser) });
    renderNavAccount();
    document.dispatchEvent(new CustomEvent("ap-auth-change", { detail: { user: sanitizeLocalUser(finalUser) } }));
    return sanitizeLocalUser(finalUser);
  }

  async function signIn(username, password) {
    const uname = String(username || "").trim();
    const pass = String(password || "");
    if (!uname || !pass) throw new Error("Enter username and password.");

    let serverUser = null;
    let token = "";
    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: uname, password: pass })
      });
      if (res.ok && res.data?.user) {
        serverUser = res.data.user;
        token = res.data.token || "";
      } else if (res.status === 401) {
        throw new Error(res.data?.error || "Invalid username or password.");
      }
    } catch (err) {
      if (err?.message && /invalid/i.test(err.message)) throw err;
    }

    let finalUser = serverUser;
    if (!finalUser) {
      const users = ensureLocalUsers();
      const localMatch = users.find(
        (u) => u.username.toLowerCase() === uname.toLowerCase() && u.password === pass
      );
      if (!localMatch) throw new Error("Invalid username or password.");
      finalUser = sanitizeLocalUser(localMatch);
    } else {
      syncLocalUser(finalUser, pass);
    }

    setSession({ token, userId: finalUser.id, username: finalUser.username, user: finalUser });
    renderNavAccount();
    document.dispatchEvent(new CustomEvent("ap-auth-change", { detail: { user: finalUser } }));
    return finalUser;
  }

  async function signOut() {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {}
    setSession(null);
    renderNavAccount();
    document.dispatchEvent(new CustomEvent("ap-auth-change", { detail: { user: null } }));
  }

  async function updateProfile({ username, photo }) {
    const current = getCurrentUser();
    if (!current) throw new Error("Please sign in first.");
    const nextName = username !== undefined ? String(username || "").trim() : current.username;
    if (nextName.length < 2 || nextName.length > 32) {
      throw new Error("Username must be 2–32 characters.");
    }
    if (current.role === "admin" && nextName.toLowerCase() !== "admin") {
      throw new Error("Admin username cannot be renamed.");
    }

    const users = ensureLocalUsers();
    if (
      nextName.toLowerCase() !== current.username.toLowerCase() &&
      users.some((u) => u.id !== current.id && u.username.toLowerCase() === nextName.toLowerCase())
    ) {
      throw new Error("Username is already taken.");
    }

    let updated = null;
    try {
      const res = await apiFetch("/api/profile", {
        method: "PUT",
        body: JSON.stringify({ username: nextName, photo })
      });
      if (res.ok && res.data?.user) {
        updated = res.data.user;
      } else if (res.status >= 400 && res.status < 500 && res.status !== 401) {
        throw new Error(res.data?.error || "Profile update failed.");
      }
    } catch (err) {
      if (err?.message && /taken|renamed|characters/i.test(err.message)) throw err;
    }

    const idx = users.findIndex((u) => u.id === current.id || u.username.toLowerCase() === current.username.toLowerCase());
    if (idx >= 0) {
      users[idx].username = updated ? updated.username : nextName;
      if (photo !== undefined) users[idx].photo = updated ? updated.photo : photo;
      safeWriteJson(LOCAL_USERS_KEY, users);
      updated = sanitizeLocalUser(users[idx]);
    }
    const session = getSession();
    if (session && updated) {
      setSession({ ...session, username: updated.username, user: updated });
    }
    renderNavAccount();
    document.dispatchEvent(new CustomEvent("ap-auth-change", { detail: { user: updated } }));
    return updated;
  }

  async function recordViewedTitle(entry) {
    const current = getCurrentUser();
    if (!current || !entry?.id || !entry?.title) return;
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

    const users = ensureLocalUsers();
    const idx = users.findIndex((u) => u.id === current.id || u.username.toLowerCase() === current.username.toLowerCase());
    if (idx >= 0) {
      const matchKey = `${record.type}:${record.id}:${record.season || ""}:${record.episode || ""}`;
      users[idx].history = [
        record,
        ...(users[idx].history || []).filter(
          (h) => `${h.type}:${h.id}:${h.season || ""}:${h.episode || ""}` !== matchKey
        )
      ].slice(0, 200);
      safeWriteJson(LOCAL_USERS_KEY, users);
    }

    try {
      await apiFetch("/api/history", {
        method: "POST",
        body: JSON.stringify(record)
      });
    } catch {}
  }

  async function clearMyHistory() {
    const current = getCurrentUser();
    if (!current) return;
    const users = ensureLocalUsers();
    const idx = users.findIndex((u) => u.id === current.id || u.username.toLowerCase() === current.username.toLowerCase());
    if (idx >= 0) {
      users[idx].history = [];
      safeWriteJson(LOCAL_USERS_KEY, users);
    }
    try {
      await apiFetch("/api/history", { method: "DELETE" });
    } catch {}
  }

  async function getAdminUsers() {
    const current = getCurrentUser();
    if (!current || current.role !== "admin") throw new Error("Admin access required.");
    const localUsers = ensureLocalUsers().map(sanitizeLocalUser);
    try {
      const res = await apiFetch("/api/admin/users", { method: "GET" });
      if (res.ok && Array.isArray(res.data?.users)) {
        const merged = new Map();
        for (const u of localUsers) merged.set(u.username.toLowerCase(), u);
        for (const su of res.data.users) {
          const prev = merged.get(su.username.toLowerCase());
          merged.set(su.username.toLowerCase(), {
            ...su,
            history: mergeHistories(prev?.history || [], su.history || [])
          });
        }
        return Array.from(merged.values());
      }
    } catch {}
    return localUsers;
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
      host.innerHTML = `<button type="button" class="nav-signin-btn" id="navSignInBtn">Sign In</button>`;
      return;
    }
    const avatar = user.photo
      ? `<img class="nav-avatar-img" src="${esc(user.photo)}" alt="">`
      : `<span class="nav-avatar-fallback">${esc((user.username || "?")[0].toUpperCase())}</span>`;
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

  ensureLocalUsers();
  renderNavAccount();
  refreshSessionFromServer();

  window.APAuth = {
    getCurrentUser,
    signIn,
    signUp,
    signOut,
    updateProfile,
    recordViewedTitle,
    clearMyHistory,
    getAdminUsers,
    openAuthModal,
    resizeAvatarFile,
    renderNavAccount
  };
})();
