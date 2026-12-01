#!/usr/bin/env bash
# Runs inside the Android emulator job: install the APK, start the app, wait for it to draw, save a screenshot.
# Usage: scripts/android-screenshot.sh <apk> <out.png>
set -euo pipefail
apk=$1
out=$2
adb install -r "$apk"
adb shell monkey -p ide.sudocode.dev -c android.intent.category.LAUNCHER 1
# The web view needs a few seconds to load the bundled web app and draw the editor.
sleep 20
# Fail if the app crashed (it would not be the foreground process).
adb shell pidof ide.sudocode.dev >/dev/null
mkdir -p "$(dirname "$out")"
adb exec-out screencap -p >"$out"
test -s "$out"
