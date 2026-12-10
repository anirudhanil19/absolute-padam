# Absolute Padam

A minimal movie discovery site: trending and popular movies, search, trailers, and where-to-watch links. No login, no build step, just HTML, CSS and JavaScript. Powered by the TMDB API.

## Run it
1. Get a free TMDB key at https://www.themoviedb.org/settings/api
2. Open this folder in VS Code and paste the key into `js/config.js`
3. Right-click `index.html` and choose **Open with Live Server** (the extension is recommended automatically)

## Put it online with GitHub Pages
1. Create a new GitHub repository and push this folder to the `main` branch
2. In the repo, go to **Settings > Pages**
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then save
4. Your site goes live at `https://<your-username>.github.io/<repo-name>/` after a minute or two

## Notes
- The TMDB key sits in client-side code, so anyone can see it. TMDB keys are free and read-only, but don't reuse one you care about.
- `REGION` in `js/config.js` controls which country's streaming services are shown.
- TMDB provides movie information, posters and trailers, not video streams. Streaming links point to the legal services listed by JustWatch.
- Keep the TMDB and JustWatch credit in the footer; both require attribution.
