# Deploy Absolute Padam to GitHub & GitHub Pages

This guide walks through pushing this project folder (`d:\stream\absolute-padam`) to a GitHub repository and hosting it publicly on GitHub Pages at a URL like `https://iam-alenjoseph.github.io/streamix1/`.

---

## 1. Create a Public GitHub Repository

1. Sign in to [GitHub](https://github.com) and click **New repository** (`+` menu at top right).
2. Enter a repository name (for example `streamix1` or `absolute-padam`).
   > Your live URL will match `https://<your-username>.github.io/<repo-name>/` (e.g. `https://iam-alenjoseph.github.io/streamix1/`).
3. Set visibility to **Public** (free GitHub Pages hosting requires a public repository).
4. Leave **Add a README**, **.gitignore**, and **License** unchecked (this folder already contains your files).
5. Click **Create repository**.

---

## 2. Push This Folder to GitHub

Open a terminal (PowerShell or VS Code Terminal) inside `d:\stream\absolute-padam` and run:

```powershell
git init
git add .
git commit -m "Initial commit: Absolute Padam"
git branch -M main
git remote add origin https://github.com/anirudhanil19/absolute-padam.git
git push -u origin main
```

Example using `iam-alenjoseph` and `streamix1`:

```powershell
git remote add origin https://github.com/iam-alenjoseph/streamix1.git
git push -u origin main
```

If Git asks you to sign in, complete the browser/Git Credential Manager prompt.

---

## 3. Enable GitHub Pages (Public Server)

1. Open your repository page on GitHub.
2. Go to **Settings** > **Pages** (in the left sidebar under **Code and automation**).
3. Under **Build and deployment**:
   - **Source:** Select **Deploy from a branch**.
   - **Branch:** Select `main` and `/ (root)`.
4. Click **Save**.
5. Wait 1–2 minutes and refresh the **Pages** settings page (or check the **Actions** tab for the `pages build and deployment` workflow).
6. Your site will be live at:

```text
https://<your-username>.github.io/<repo-name>/
```

For example: `https://iam-alenjoseph.github.io/streamix1/`

---

## 4. Push Updates Later

Whenever you edit files locally (`index.html`, `css/style.css`, `js/app.js`, `js/config.js`), push changes with:

```powershell
git add .
git commit -m "Update site"
git push
```

GitHub Pages automatically rebuilds and updates the live site within ~1 minute.

---

## 5. Deployment Notes

- **Relative paths & `.nojekyll`:** All paths (`css/style.css`, `js/config.js`, `js/app.js`, `assets/wolf-logo.png`) are relative and `.nojekyll` is already included, so hosting under a repository subpath like `/streamix1/` works without a build step.
- **NexStream API domain lock:** In `js/config.js`, `NEXTSTREAM.API_KEY` (`nx_...`) may be domain-locked on the CodeSpecters NexStream dashboard. Make sure your GitHub Pages domain (`<your-username>.github.io`) is authorized if playback fails on the live URL, and remember to renew keys before their 30-day expiry.
- **Public client-side keys:** Because GitHub Pages serves static files from a public repo, keys in `js/config.js` (`TMDB_KEY` and `NEXTSTREAM.API_KEY`) are visible to visitors.
- **Custom local server:** While developing locally, you can run `python -m http.server 8080` (for `http://localhost:8080/`) or VS Code's **Live Server** extension.
