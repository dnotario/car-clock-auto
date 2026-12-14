# CarClock Auto

A standalone Android app that speaks the **Android Auto Projection (AAP)** protocol directly—reusing [prototux/AARE](https://github.com/prototux/AARE)'s `:aap` protocol module and `:headunit` desktop simulator—to render **Drive3D Three.js 3D Navigation** (default tab, stays live while driving), Parked Clock, Web Apps / PWAs, Media Hub + Spotify, and Gemini Nano voice messaging on your car's screen.

## Architecture

- **`nav-web/`** *(Single source of truth for Drive3D 3D Maps)*: Standalone Vite + Three.js web app (OpenFreeMap vector tiles, OSRM routing, Nominatim search, Esri aerial hybrid, 4-tier zoom-out LOD). Runs independently in any browser / GitHub Pages **and** is automatically bundled into the Android APK during Gradle builds.
- **`:aap`** *(reused from AARE, pure Kotlin/JVM)*: AAP framing, TLS 1.2 (phone as server), service discovery, protobuf definitions (from `aasdk`), and video/input/sensor channels.
- **`:headunit`** *(reused from AARE)*: Desktop head unit simulator (`./headunit.sh`) so you can test video streaming, touch input, day/night mode, and parked/driving transitions on your laptop.
- **`:app`** *(Android app, `com.carclock.auto`)*:
  - `nav/`: `CarNavAssets` (virtual `https://nav.carclock.local/` host + live dev URL overrides), `CarLocationProvider` (Android GPS → `window.NavBridge.setGps`), `CarNavHub` (voice/companion destination dispatch).
  - `transport/`: USB AOA (`UsbAccessoryTransport`, `UsbAccessoryActivity`) + ADB/LAN server (`HeadUnitServer`).
  - `video/`: Hardware H.264 `VideoEncoder` + private `VirtualDisplay` (`ProjectionDisplay`).
  - `car/`: `CarClockSession` wiring `:aap` channels to video, touch (`TouchMapper`), layout insets (`ProjectionLayout`), and car sensors (`DRIVING_STATUS`, `NIGHT_MODE`, speed, gear).
  - `ui/`: `ClockCarScreen` (Nav default tab, Clock, Web Apps, Media, Messages), `NavigationPage`, `MainActivity`, and `CarPreviewActivity`.

## Fast Iteration Workflow (Standalone Web + Android APK)

`nav-web/` is the **single source of truth**. You can iterate at three speeds without manually copying files:

### 1. Instant Browser Iteration (Vite HMR — milliseconds)
```bash
cd nav-web
npm install        # first time only
npm run dev        # live HMR at http://localhost:5173
```

### 2. Live Reload Inside Phone / Car App (No APK Rebuild!)
Test your live `nav-web/` edits directly inside CarClock Auto with real Android GPS + Car Mic Gemini Nano voice search:
- **Option A — Local Vite over USB (`adb reverse`):**
  ```bash
  adb reverse tcp:5173 tcp:5173
  cd nav-web && npm run dev
  ```
  Then in the phone app's **3D Navigation → Drive3D Web Source**, tap **Vite Dev** (`http://127.0.0.1:5173/`). Chrome DevTools (`chrome://inspect`) is automatically enabled.
- **Option B — Publish to GitHub Pages (`gh-pages`):**
  ```bash
  ./scripts/deploy-pages.sh          # or: npm --prefix nav-web run deploy:pages
  ```
  Then tap **GH Pages** in the phone app to load `https://dnotario.github.io/my-auto/` live with zero rebuilds.

### 3. Self-Contained Offline APK Build (Auto-Bundles `nav-web/`)
Every Android Gradle build automatically runs incremental `buildNavWeb` + `sync*NavWebAssets` whenever `nav-web/` changes (and skips them as `UP-TO-DATE` when unchanged):

```bash
# Run AAP protocol + app unit tests
./gradlew :aap:test :app:testDebugUnitTest

# Build Android debug or release APK (automatically builds & bundles nav-web/!)
./gradlew :app:assembleDebug
./gradlew :app:assembleRelease

# Optional: reuse an existing nav-web/dist/ without running npm
./gradlew :app:assembleDebug -PskipNavWebBuild=true

# Install on a connected Android phone
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Tap **Bundled** in the phone app to switch back to the offline APK-bundled assets (`https://nav.carclock.local/`).

## Testing Without a Car

1. **On your phone:** Open **CarClock Auto** and tap **Open Car UI / 3D Navigation Preview** to interact with the UI and toggle simulated Parked/Driving and Day/Night states.
2. **Over real AAP on your laptop:** Connect your phone with USB debugging enabled and run:
   ```bash
   ./headunit.sh
   ```
   - Click inside the window to test touch input.
   - Press **`P`** to toggle **Parked / Driving**.
   - Press **`N`** to toggle **Night / Day** mode.

## Connecting to a Real Car (USB)

1. Plug your phone into the car's Android Auto USB port and select **CarClock Auto** when prompted for the USB accessory (you may need to disable or decline the official Android Auto app so it doesn't grab the USB link first).
2. **TLS Certificates:** Open-source head units (OpenAuto, Crankshaft, `./headunit.sh`) accept the auto-generated self-signed certificate. Most factory head units require a Google-issued certificate; you can import a PEM certificate chain + PKCS#8 key in the phone app's **TLS Certificate** card.

## License

GPL-3.0-or-later (see `LICENSE` and `NOTICE.md`).
