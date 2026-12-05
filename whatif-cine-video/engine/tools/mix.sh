#!/bin/sh
# usage: sh tools/mix.sh <projectDir>   (audio/voice.wav + music.wav + amb.wav + sfx.wav -> audio/mix.wav)
# voice on top; music and ambience duck under the voice; effects duck lightly so they stay audible; -14 LUFS
cd "$1/audio"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 music.wav)
ffmpeg -hide_banner -loglevel error -y -i voice.wav -i music.wav -i amb.wav -i sfx.wav -filter_complex "
[0:a]aresample=48000,apad=whole_dur=$DUR,highpass=f=70,asplit=3[v][sc][sc2];
[1:a]volume=-12dB[m];[2:a]volume=-15dB[a];[m][a]amix=inputs=2:normalize=0[bed];
[bed][sc]sidechaincompress=threshold=0.015:ratio=6:attack=30:release=500[bedd];
[3:a]volume=-5dB[s0];[s0][sc2]sidechaincompress=threshold=0.03:ratio=2:attack=5:release=250[s];
[v][bedd][s]amix=inputs=3:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo[out]" -map "[out]" -c:a pcm_s16le mix.wav
echo "mix.wav ready"
# second pass: loudnorm alone lands around -16..-17 LUFS on this kind of mix; correct to -14 exactly
python3 - "$PWD/mix.wav" <<'PY'
import json, subprocess, sys
p = sys.argv[1]
out = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
js = json.loads(out[out.rindex("{"): out.rindex("}") + 1]); g = -14.0 - float(js["input_i"])
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", p, "-af", f"volume={g:.2f}dB,alimiter=limit=0.89:level=false", "-c:a", "pcm_s16le", p + ".tmp.wav"], check=True)
import os; os.replace(p + ".tmp.wav", p); print(f"mix.wav at -14 LUFS (gain {g:+.1f} dB)")
PY
