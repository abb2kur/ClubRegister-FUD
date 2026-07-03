# Getting ClubConnect onto Android — without a subscription

Two paths, both free forever. Do Path A first — it takes 10 minutes and
might be all you need. Path B gives you a real installable APK.

---

## Path A — Progressive Web App (PWA)

**What it is:** the site itself becomes installable. No wrapper, no build
step, no app store, no subscription of any kind.

This is already wired into the project (`public/manifest.json`,
`public/sw.js`, `components/RegisterSW.js`). Once it's deployed:

1. Open the site in Chrome on any Android phone (including the itel A70)
2. Tap the **⋮** menu → **Add to Home screen** (or Chrome may prompt
   automatically after a couple of visits)
3. It installs with its own icon, opens full-screen with no browser
   address bar, and caches the app shell for basic offline resilience

This alone covers "feels like an app" for most users, at zero cost,
forever — no yearly renewal, no rebuild step when you change the code
(it just updates the next time they open it).

**Limits to know:** no Play Store listing, and deeper native features
(biometrics, background services) aren't available — you don't need
those for this app, but worth knowing for future projects.

---

## Path B — Capacitor (free, open source, builds in Android Studio)

**What it is:** the same open-source engine used by thousands of published
apps to wrap a web app in a real native Android shell. Unlike median.co,
it's an MIT-licensed npm package you run yourself — nothing to renew,
ever. You already have the right tool for this: Android Studio.

### Steps

1. **The static export is already configured** (`output: "export"` in
   `next.config.js` — this was added when the project switched to
   Cloudflare Pages, so this step is done). Just run:
   ```bash
   npm run build
   ```
   This produces a static `out/` folder — the same one Cloudflare Pages
   uses to host the site.

2. **Add Capacitor** (from the project folder, in VS Code's terminal):
   ```bash
   npm install @capacitor/core @capacitor/android
   npm install -D @capacitor/cli
   npx cap init "ClubConnect" "ng.edu.fud.clubconnect" --web-dir=out
   npx cap add android
   ```

3. **Build the web app and sync it into the Android project:**
   ```bash
   npm run build
   npx cap sync
   ```

4. **Open in Android Studio:**
   ```bash
   npx cap open android
   ```
   This launches Android Studio with a real native project already
   configured — from here it's the same **Build → Generate Signed Bundle
   / APK** flow you already use for HalalScreenMonitor and the Grains.com
   agent app.

5. **Test on the itel A70** the same way you already do — enable USB
   debugging, `Run` from Android Studio, or sideload the built APK
   directly.

### Why this instead of median.co

| | median.co | Capacitor |
|---|---|---|
| Cost | $179–$399+/year to keep publishing | Free forever (open source) |
| Where it builds | Their cloud platform | Your own Android Studio, like your other apps |
| Play Store publishing | Included in paid tiers | You publish yourself (one-time $25 Google Play registration, not a subscription) |
| Lock-in | Tied to their platform | You own the generated Android project outright |

### A note on your 4GB RAM machine

Android Studio is heavier than VS Code. Since you already build
HalalScreenMonitor and the Grains.com agent app on this machine, you know
your working limits — the same constraints apply here (close other
programs during Gradle builds, expect it to be slow rather than
impossible). If it becomes a bottleneck, Path A costs nothing and needs
no Android Studio at all.
