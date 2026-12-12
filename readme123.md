# Build Absolute Padam as a Windows app (.exe)

This project is currently a static HTML/CSS/JavaScript website, so Electron can package it as a Windows desktop app without changing its frontend framework. These steps use PowerShell in the project folder.

## 1. Install the prerequisites

- Install a current Node.js LTS release and Git.
- Open PowerShell in the project folder (`D:\stream\absolute-padam`).
- This repository has no `package.json` yet, so create one and install the app builder:

```powershell
npm init -y
npm install --save-dev electron electron-builder
```

## 2. Add the Electron entry point

Create `electron-main.cjs` in the project root:

```js
const { app, BrowserWindow, shell } = require("electron");
const path = require("node:path");

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 360,
    minHeight: 560,
    backgroundColor: "#000000",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  window.loadFile(path.join(__dirname, "index.html"));
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://") || url.startsWith("http://")) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
```

Set the `main` field and scripts in `package.json`, and add the packaging configuration. Keep the existing fields created by `npm init`:

```json
{
  "main": "electron-main.cjs",
  "scripts": {
    "start": "electron .",
    "dist:win": "electron-builder --win nsis"
  },
  "build": {
    "appId": "com.absolutepadam.desktop",
    "productName": "Absolute Padam",
    "files": [
      "electron-main.cjs",
      "index.html",
      "watch.html",
      "css/**/*",
      "js/**/*",
      "assets/**/*",
      "package.json"
    ],
    "win": {
      "target": "nsis",
      "icon": "build/icon.ico"
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true
    }
  }
}
```

Merge these fields into the `package.json` created above; do not replace the `devDependencies` that `npm install` added. Create `build\icon.ico` from a logo you have permission to use, or remove the `win.icon` line until an icon is available.

## 3. Add the opening wolf-logo zoom

The site already uses `assets/wolf-logo.png` in its navigation, but it does not currently have an opening splash screen. Add the following element immediately after the opening `<body>` tag in `index.html` (and in `watch.html` too if that page can be opened directly):

```html
<div class="app-splash" id="appSplash" aria-hidden="true">
  <img src="assets/wolf-logo.png" alt="">
</div>
```

Add these styles to `css/style.css`:

```css
.app-splash {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: grid;
  place-items: center;
  background: #000;
  opacity: 1;
  transition: opacity 450ms ease;
}

.app-splash img {
  width: min(58vw, 260px);
  height: auto;
  animation: wolfLogoZoom 1.35s cubic-bezier(.16, 1, .3, 1) both;
}

.app-splash.is-done {
  opacity: 0;
  pointer-events: none;
}

@keyframes wolfLogoZoom {
  from { opacity: 0; transform: scale(.35); }
  to { opacity: 1; transform: scale(1); }
}

@media (prefers-reduced-motion: reduce) {
  .app-splash img { animation-duration: 1ms; }
  .app-splash { transition-duration: 1ms; }
}
```

Before the existing scripts at the end of `<body>`, add:

```html
<script>
  window.setTimeout(() => {
    const splash = document.getElementById("appSplash");
    if (!splash) return;
    splash.classList.add("is-done");
    window.setTimeout(() => splash.remove(), 500);
  }, 1400);
</script>
```

This shows the wolf image zooming in, then fades the overlay away. Since Electron loads the same local `index.html`, the splash runs on each app launch.

## 4. Run and package

Start the app locally first:

```powershell
npm start
```

When it works, build the Windows installer:

```powershell
npm run dist:win
```

The installer `.exe` will be created under `dist\`. Test the installer on a Windows machine, including search, external links, and the opening animation. For a trusted public release, sign the installer with a code-signing certificate; unsigned installers may show Windows security warnings.

## Important release notes

- The app still needs an internet connection for TMDB data, fonts, ads, and other remote services. Test it with the network policies and services you plan to support.
- Values shipped in `js/config.js` are visible to users. Do not put private credentials there; use a backend service for secrets and rotate any credentials that should not have been public.
- Keep TMDB/JustWatch attribution and comply with the terms of every API, ad provider, and linked streaming service. Only link to content you are authorized to distribute or promote.
