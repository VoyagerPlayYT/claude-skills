#!/bin/sh
# Render + sound + mux for Dear Claude episodes 11-15 (wave 2), then copy to Desktop.
cd "/c/Users/Asus ROG/.claude/skills/whatif-cine-video/engine" || exit 1
export CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
export CONCURRENCY=2
DESK="/c/Users/Asus ROG/Desktop/DearClaude_Episodes"
mkdir -p "$DESK"
set -- \
  "dear-secrets:11_stolen_api_keys" \
  "dear-git:12_deleted_team_work" \
  "dear-forgot:13_cant_code_without_ai" \
  "dear-leak:14_crashes_every_night" \
  "dear-tests:15_every_deploy_breaks"
for pair in "$@"; do
  dir="${pair%%:*}"; name="${pair##*:}"
  P="projects/$dir"
  echo "=== $dir ==="
  [ -f "$P/ep.json" ] || { echo "SKIP $dir (no ep.json)"; continue; }
  cp projects/dear-slop/sound.py "$P/sound.py"
  node render_ep.mjs video "$P" || { echo "RENDER FAIL $dir"; continue; }
  python "$P/sound.py" || echo "sound warn $dir"
  sh tools/mix.sh "$P" || echo "mix warn $dir"
  ffmpeg -hide_banner -loglevel error -y -i "$P/video.mp4" -i "$P/audio/mix.wav" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$P/FINAL.mp4" || { echo "MUX FAIL $dir"; continue; }
  cp "$P/FINAL.mp4" "$DESK/$name.mp4"
  echo "DONE $name"
done
echo "WAVE 2 FINISHED"
