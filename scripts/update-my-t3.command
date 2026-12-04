#!/bin/zsh
# Double-click to pull the latest fork, rebuild the desktop app, and reinstall it.
set -euo pipefail

app="J4 Code.app"
# The app was called this before, so quit and remove it too.
old_app="T3 Code (Jason).app"
cd "${0:A:h}/.."

git switch jason
git pull --rebase
if [[ ! -e .env ]]; then
  cp .env.example .env
fi
vp i
vp run dist:desktop:dmg
# The build rewrites generated files; left edited, they make the next run's pull refuse.
git diff --name-only -- '*.generated.*' | xargs -r git checkout --

dmg=$(ls -t release/*.dmg | head -1)
mnt=$(mktemp -d)
hdiutil attach -nobrowse -quiet -mountpoint "$mnt" "$dmg"
staged=$(mktemp -d)
trap 'hdiutil detach -quiet "$mnt"; rm -rf "$staged"' EXIT
ditto "$mnt/$app" "$staged/$app"

# Ad-hoc builds get a new identity each time, so macOS asks for the Keychain password after
# every update. A fixed local certificate keeps the identity stable across builds.
signing_identity="T3 Code Jason Local Signing"
if security find-identity -p codesigning | grep -q "\"$signing_identity\""; then
  codesign --force --deep --sign "$signing_identity" "$staged/$app"
fi

# Quit only after the build succeeds so running agents keep working until then.
for name in "${app%.app}" "${old_app%.app}"; do
  [[ -e "/Applications/$name.app" ]] || continue
  osascript -e "quit app \"$name\"" || true
  while [[ $(osascript -e "application \"$name\" is running") == true ]]; do sleep 1; done
done

rm -rf "/Applications/$app" "/Applications/$old_app"
mv "$staged/$app" "/Applications/$app"
# A new Mac starts with the settings saved by save-my-t3-settings.command. Never overwrite.
mkdir -p "$HOME/.t3-jason/userdata"
cp -n my-t3-settings/*.json "$HOME/.t3-jason/userdata/" 2>/dev/null || true
# The update skill compares this to HEAD to know whether a rebuild is needed.
git rev-parse HEAD > "$HOME/.t3-jason/installed-commit"
# Shells started inside T3 Code set this, which makes the app boot as plain Node and exit.
env -u ELECTRON_RUN_AS_NODE open "/Applications/$app"
echo "Updated to $(git log -1 --format='%h %s')"
