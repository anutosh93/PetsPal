#!/bin/sh
# Builds the PetPals prototype app and opens it in the iOS Simulator.
#   ./run-simulator.sh                     first available iPhone
#   ./run-simulator.sh "iPhone 16 Pro"     a named simulator
#   ./run-simulator.sh --fresh             delete the app first, so the next launch is a new install
# Needs a Mac with Xcode installed (xcode-select pointing at it).
set -eu
cd "$(dirname "$0")"

BUNDLE_ID="com.petpals.prototype"
FRESH=0
NAME=""
for arg in "$@"; do
  case "$arg" in
    --fresh) FRESH=1 ;;
    *) NAME="$arg" ;;
  esac
done

udid_of() { sed -E 's/.*\(([0-9A-F-]{36})\).*/\1/'; }
if [ -n "$NAME" ]; then
  UDID=$(xcrun simctl list devices available | grep -F "    $NAME (" | head -n 1 | udid_of)
else
  UDID=$(xcrun simctl list devices available | grep -E '^ +iPhone.*\(Booted\)' | head -n 1 | udid_of)
  [ -n "$UDID" ] || UDID=$(xcrun simctl list devices available | grep -E '^ +iPhone' | head -n 1 | udid_of)
fi
if [ -z "${UDID:-}" ]; then
  echo "No matching iPhone simulator. Add one in Xcode › Settings › Components (or Platforms)." >&2
  exit 1
fi
echo "Simulator: $(xcrun simctl list devices | grep -F "$UDID" | sed -E 's/^ +//')"

xcrun simctl boot "$UDID" 2>/dev/null || true
open -a Simulator --args -CurrentDeviceUDID "$UDID"

xcodebuild -project PetPals.xcodeproj -scheme PetPals -configuration Debug \
  -destination "id=$UDID" -derivedDataPath build/DerivedData -quiet build

APP="build/DerivedData/Build/Products/Debug-iphonesimulator/PetPals.app"
[ "$FRESH" = 1 ] && xcrun simctl uninstall "$UDID" "$BUNDLE_ID" 2>/dev/null || true
xcrun simctl install "$UDID" "$APP"
xcrun simctl launch "$UDID" "$BUNDLE_ID" >/dev/null
echo "PetPals is running. Shake (⌃⌘Z) for test tools; sign-in code is 1234."
