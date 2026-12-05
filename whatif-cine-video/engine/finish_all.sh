#!/bin/sh
# Render + sound + mux for Dear Claude episodes 3-10, then copy to Desktop.
cd "/c/Users/Asus ROG/.claude/skills/whatif-cine-video/engine" || exit 1
export CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
export CONCURRENCY=2
DESK="/c/Users/Asus ROG/Desktop/DearClaude_Episodes"
mkdir -p "$DESK"
# dir -> desktop name
set -- \
  "dear-growth:03_audience" \
  "dear-api:04_slow_app" \
  "dear-ci:05_build_failing" \
  "dear-web:06_bundle_size" \
  "dear-aws:07_aws_bill" \
  "dear-deploy:08_works_on_my_machine" \
  "dear-node:09_regex_redos" \
  "dear-skills:10_everyone_has_a_skill"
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
echo "ALL EPISODES FINISHED"
