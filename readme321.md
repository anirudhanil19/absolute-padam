# Build Absolute Padam as an Android app (.apk)

This project is a static HTML/CSS/JavaScript website. Capacitor packages it in an Android WebView and generates a native Android project. Build commands below are for PowerShell in `D:\stream\absolute-padam`.

## 1. Install the prerequisites

- Install Node.js LTS.
- Install Android Studio, including the Android SDK and platform tools.
- Install a supported JDK (JDK 17 is suitable for current Android Gradle projects).
- In PowerShell, create the Node project and install Capacitor:

```powershell
npm init -y
npm install @capacitor/core @capacitor/android
npm install --save-dev @capacitor/cli
```

## 2. Prepare the web files

Capacitor serves the contents of its configured `webDir`. Keep the originals in the project root, and copy the app's HTML, CSS, JavaScript, and image assets into a `www` folder before syncing:

```powershell
New-Item -ItemType Directory -Force www, www\css, www\js, www\assets | Out-Null
Copy-Item index.html, watch.html -Destination www
Copy-Item css\* -Destination www\css -Recurse -Force
Copy-Item js\* -Destination www\js -Recurse -Force
Copy-Item assets\* -Destination www\assets -Recurse -Force
```

Initialize Capacitor with a unique reverse-domain app ID (change it if you own a domain):

```powershell
npx cap init "Absolute Padam" "com.example.absolutepadam" --web-dir=www
npx cap add android
npx cap sync android
npx cap open android
```

If `npx cap init` prompts for values, use **Absolute Padam**, your chosen unique app ID, and `www` as the web directory. Confirm `capacitor.config.ts` or `capacitor.config.json` has the matching `appId` and `webDir: "www"` settings. Android Studio opens the generated `android` project.

Whenever you change the root website files, repeat the copy commands above, then run:

```powershell
npx cap sync android
```

## 3. Add the opening wolf-logo zoom

The existing site logo is `assets/wolf-logo.png`; the webpage does not currently show it as an opening splash. Add this element immediately after the opening `<body>` tag in the root `index.html` (and `watch.html` if it can be opened directly):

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

The image zooms in and the overlay fades out after the page opens. For a branded native launch screen during Android's initial WebView startup, also configure an Android splash screen using a licensed version of `assets/wolf-logo.png`; the CSS animation begins once the web page is visible.

## 4. Test and create the APK

In Android Studio, select an emulator or connected Android device and use **Run** to check layout, navigation, network access, and the animation. Then create a release APK:

1. Select **Build > Generate Signed Bundle / APK**.
2. Select **APK** and continue.
3. Create or choose a signing keystore. Keep the keystore and passwords private and backed up; do not commit them to Git.
4. Choose the **release** build variant and finish.

Android Studio reports the generated `.apk` path when the build completes (typically under `android\app\build\outputs\apk\release\`). A signed release APK can be installed directly or distributed through a channel that accepts APKs. Google Play generally expects an Android App Bundle (`.aab`) for new app releases; select that format if publishing there.

## Important release notes

- Ensure the app ID is unique before releasing; changing it later makes Android treat the app as a different package.
- The app requires internet access for TMDB data, fonts, ads, and other remote services. Verify all services work in Android WebView.
- Values shipped in `js/config.js` are visible to users. Do not include private credentials; use a backend for secrets and rotate any credentials that should not have been public.
- Keep TMDB/JustWatch attribution and comply with each API, ad provider, and linked streaming service's terms. Only link to content you are authorized to distribute or promote.
