# Music in Style: iPhone and Android app

This folder holds the source of the Music in Style phone app. It is a
[Capacitor](https://capacitorjs.com/) shell around the Music in Style web app.

**Why Capacitor:** the whole app (chords, lyrics, the playback band, the
mixer, offline use and the Hebrew/English interface) already works as one web
app, so Capacitor ships that same code to the App Store and Google Play with
real native projects, instead of rewriting everything in Swift and Kotlin.

## What is here

| Path | What it is |
| --- | --- |
| `web-src/` | A snapshot of the web app (the site as it was on 29 Dec 2026). |
| `native/` | `native.js` and `native.css`, added only inside the app: screen stays on while the app is open, dark status bar, safe areas. |
| `scripts/sync-web.mjs` | Copies `web-src/` into `www/` and adds the native layer. |
| `ios/` | The Xcode project. `AppDelegate.swift` sets the audio session to playback, so the band plays even when the iPhone silent switch is on. |
| `android/` | The Android Studio project. |
| `assets/` | The black and gold icon (`icon-1024.png`) and the script that draws it. |
| `test/` | Tests for the shell (`npm test`). |

App id: `com.musicinstyle.app`. Name on the phone: **Music in Style**.

## Build

Needs Node 22 or newer.

```
npm ci
npm test
npm run sync          # copies the web app and updates ios/ and android/
npx cap open android  # opens Android Studio
npx cap open ios      # opens Xcode, needs a Mac
```

To refresh the web app from a newer copy of the site:
`node scripts/sync-web.mjs /path/to/site && npx cap sync`.

## Not in the app yet

- **Instrument separation:** its models are about 115 MB, so they are not
  bundled. In the app the separation button reports that it can't start.
  The next step is to download the models on demand.
- **Cloud sync and the shared song community** use services that exist only on
  the claude.ai page. In the app they switch off on their own and everything is
  saved on the phone. They need the project's own backend (Supabase, see the
  main README).
- **Playing in the background with the screen locked** is not turned on yet.

## Steps that cost money or need the owner

- **App Store:** an Apple Developer Program membership (USD 99 a year), and a
  Mac with Xcode or a paid cloud Mac build service.
- **Google Play:** a developer account (USD 25, one time).
- **Store listing:** privacy policy, screenshots, and age rating.

None of these were started.
