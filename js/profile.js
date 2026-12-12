/* Profile, Viewed Movie Database & Admin Users Inspector */
(() => {
  let pendingPhoto = undefined;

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

  async function renderAdminSection() {
    const adminHost = $("#adminUsersHost");
    if (!adminHost) return;
    try {
      const users = await window.APAuth.getAdminUsers();
      adminHost.innerHTML = `
        <div class="admin-users-list">
          ${users
            .map((u) => {
              const avatar = u.photo
                ? `<img class="admin-user-avatar" src="${esc(u.photo)}" alt="">`
                : `<span class="admin-user-avatar fallback">${esc((u.username || "?")[0].toUpperCase())}</span>`;
              const count = Array.isArray(u.history) ? u.history.length : 0;
              return `
                <div class="admin-user-block">
                  <div class="admin-user-head">
                    <div class="admin-user-id">
                      ${avatar}
                      <div>
                        <strong>${esc(u.username)}</strong>
                        <span class="meta-pill">${esc(u.role || "user")}</span>
                      </div>
                    </div>
                    <span class="note">${count} viewed title${count === 1 ? "" : "s"}</span>
                  </div>
                  ${renderHistoryCards(u.history || [])}
                </div>`;
            })
            .join("")}
        </div>`;
    } catch (err) {
      adminHost.innerHTML = `<p class="auth-err">${esc(err?.message || "Failed to load users.")}</p>`;
    }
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
        </section>`;
      return;
    }

    const avatarPreview = (pendingPhoto !== undefined ? pendingPhoto : user.photo)
      ? `<img class="profile-avatar-lg" id="profileAvatarPreview" src="${esc(pendingPhoto !== undefined ? pendingPhoto : user.photo)}" alt="${esc(user.username)}">`
      : `<div class="profile-avatar-lg fallback" id="profileAvatarPreview">${esc((user.username || "?")[0].toUpperCase())}</div>`;

    const history = Array.isArray(user.history) ? user.history : [];

    root.innerHTML = `
      <section class="profile-card">
        <div class="profile-header">
          <div class="profile-identity">
            ${avatarPreview}
            <div>
              <div class="profile-name-row">
                <h1>${esc(user.username)}</h1>
                <span class="meta-pill ${user.role === "admin" ? "score" : ""}">${esc(user.role === "admin" ? "Admin" : "Member")}</span>
              </div>
              <p class="note">${history.length} viewed title${history.length === 1 ? "" : "s"} stored in your database</p>
            </div>
          </div>
          <button type="button" class="btn-ghost" id="profileSignOutBtn">Sign Out</button>
        </div>

        <form id="profileEditForm" class="profile-edit-form">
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

      <section class="profile-card">
        <div class="profile-section-head">
          <div>
            <h2>Viewed Movie &amp; Series Database</h2>
            <p class="note">Automatically recorded when you watch titles while signed in.</p>
          </div>
          ${history.length ? `<button type="button" class="btn-ghost" id="clearHistoryBtn">Clear History</button>` : ""}
        </div>
        ${renderHistoryCards(history)}
      </section>

      ${user.role === "admin"
        ? `
          <section class="profile-card admin-panel">
            <div class="profile-section-head">
              <div>
                <h2>Admin Console — All Users &amp; Viewed Databases</h2>
                <p class="note">Inspect every registered account and their watched movie/series history.</p>
              </div>
              <button type="button" class="btn-ghost" id="refreshAdminBtn">Refresh</button>
            </div>
            <div id="adminUsersHost"><p class="note">Loading users…</p></div>
          </section>`
        : ""}`;

    if (user.role === "admin") {
      renderAdminSection();
    }
  }

  document.addEventListener("change", async (e) => {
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
      renderAdminSection();
    }
  });

  document.addEventListener("ap-auth-change", () => {
    pendingPhoto = undefined;
    renderProfilePage();
  });

  renderProfilePage();
})();
