#!/bin/sh
# Desktop head unit emulator for testing CarClock Auto over real Android Auto Protocol (AAP)
# without a car.
#
# Usage:
#   ./headunit.sh
#   ./headunit.sh --res 1280x720
#   ./headunit.sh --res 1920x1080
#
# Controls in the head unit window:
#   Mouse   touch screen
#   P       toggle Parked / Driving (tests the parked-only gate!)
#   N       toggle Night / Day mode
#   H       Home (long-press exits to car)
#   Esc     Back
set -e
cd "$(dirname "$0")"
ROOT=$(pwd)

command -v adb >/dev/null || { echo "adb not found (install Android SDK platform-tools)" >&2; exit 1; }
command -v ffmpeg >/dev/null || { echo "ffmpeg not found (needed to decode the H.264 video stream)" >&2; exit 1; }

SERIAL=${ANDROID_SERIAL:-$(adb devices | awk 'NR>1 && $2=="device" {print $1; exit}')}
[ -n "$SERIAL" ] || { echo "No Android phone or emulator found via adb." >&2; exit 1; }
export ANDROID_SERIAL=$SERIAL
echo "Phone: $SERIAL"

if ! adb shell pm path com.carclock.auto >/dev/null 2>&1; then
    echo "CarClock Auto is not installed on $SERIAL." >&2
    echo "Build & install first: ./gradlew :app:assembleDebug && adb install -r app/build/outputs/apk/debug/app-debug.apk" >&2
    exit 1
fi

adb forward tcp:5277 localabstract:carclock_hu >/dev/null
# Debug builds automatically start the head-unit server when passed --ez hu_server true.
adb shell am start -n com.carclock.auto/.ui.MainActivity --ez hu_server true >/dev/null 2>&1 || true

listening() { adb shell cat /proc/net/unix 2>/dev/null | grep -q '@carclock_hu'; }
i=0
while ! listening && [ $i -lt 10 ]; do sleep 1; i=$((i + 1)); done
if ! listening; then
    echo "Waiting for @carclock_hu... Open CarClock Auto on your phone and toggle 'Listen for head units' on." >&2
fi

BIN="$ROOT/headunit/build/install/aare-headunit/bin/aare-headunit"
if [ ! -x "$BIN" ]; then
    echo "Building desktop head unit…"
    "$ROOT/gradlew" :headunit:installDist --console=plain -q
fi
exec "$BIN" --adb-target localabstract:carclock_hu --serial "$SERIAL" "$@"
