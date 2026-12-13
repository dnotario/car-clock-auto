# CarClock Auto

A minimal standalone Android app that speaks the **Android Auto Projection (AAP)** protocol directly—reusing [prototux/AARE](https://github.com/prototux/AARE)'s `:aap` protocol module and `:headunit` desktop simulator—to render a custom Jetpack Compose **Clock UI** on your car's screen when parked.

## Architecture

- **`:aap`** *(reused from AARE, pure Kotlin/JVM)*: AAP framing, TLS 1.2 (phone as server), service discovery, protobuf definitions (from `aasdk`), and video/input/sensor channels.
- **`:headunit`** *(reused from AARE)*: Desktop head unit simulator (`./headunit.sh`) so you can test video streaming, touch input, day/night mode, and parked/driving transitions on your laptop.
- **`:app`** *(minimal custom app, `com.carclock.auto`)*:
  - `transport/`: USB AOA (`UsbAccessoryTransport`, `UsbAccessoryActivity`) + ADB/LAN server (`HeadUnitServer`).
  - `video/`: Hardware H.264 `VideoEncoder` + private `VirtualDisplay` (`ProjectionDisplay`).
  - `car/`: `CarClockSession` wiring `:aap` channels to video, touch (`TouchMapper`), layout insets (`ProjectionLayout`), and car sensors (`DRIVING_STATUS`, `NIGHT_MODE`, speed, gear).
  - `ui/`: `ClockCarScreen` (Digital & Analog faces, 12h/24h, Seconds toggle, Day/Night theme, automatically paused while driving), `MainActivity`, and `CarPreviewActivity`.

## Build & Run

```bash
# Run AAP protocol + app unit tests
./gradlew :aap:test :app:testDebugUnitTest

# Build the Android debug APK
./gradlew :app:assembleDebug

# Install on a connected Android phone
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

## Testing Without a Car

1. **On your phone:** Open **CarClock Auto** and tap **Preview Car Clock UI on Phone** to interact with the UI and toggle simulated Parked/Driving and Day/Night states.
2. **Over real AAP on your laptop:** Connect your phone with USB debugging enabled and run:
   ```bash
   ./headunit.sh
   ```
   - Click inside the window to test touch input (switch Digital/Analog, 12h/24h, Seconds).
   - Press **`P`** to toggle **Parked / Driving** (verifying the parked-only gate).
   - Press **`N`** to toggle **Night / Day** mode.

## Connecting to a Real Car (USB)

1. Plug your phone into the car's Android Auto USB port and select **CarClock Auto** when prompted for the USB accessory (you may need to disable or decline the official Android Auto app so it doesn't grab the USB link first).
2. **TLS Certificates:** Open-source head units (OpenAuto, Crankshaft, `./headunit.sh`) accept the auto-generated self-signed certificate. Most factory head units require a Google-issued certificate; you can import a PEM certificate chain + PKCS#8 key in the phone app's **TLS Certificate** card.

## License

GPL-3.0-or-later (see `LICENSE` and `NOTICE.md`).
