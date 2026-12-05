"""Split a voice file at silences and transcribe each piece with Whisper (sherpa-onnx).
usage: python3 transcribe.py <wav16k> <lang> <out.json> [model_dir]"""
import sys, json, subprocess, re, glob, os
import numpy as np, soundfile as sf, sherpa_onnx
wav, lang, out = sys.argv[1], sys.argv[2], sys.argv[3]
mdir = sys.argv[4] if len(sys.argv) > 4 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "models", "sherpa-onnx-whisper-small")
enc = sorted(glob.glob(f"{mdir}/*encoder.int8.onnx") or glob.glob(f"{mdir}/*encoder.onnx"))[0]
dec = sorted(glob.glob(f"{mdir}/*decoder.int8.onnx") or glob.glob(f"{mdir}/*decoder.onnx"))[0]
tok = glob.glob(f"{mdir}/*tokens.txt")[0]
try:
    from num2words import num2words
except Exception:
    num2words = None
def spell(text):
    """Whisper writes numbers as digits; the script has words. Spell them out so align.py matches."""
    if not num2words: return text
    l = "ru" if lang == "ru" else "en"
    text = re.sub(r"(\d+)-(летний|летняя|й|я|е|го|му)", lambda m: num2words(int(m.group(1)), lang=l) + m.group(2), text)
    return re.sub(r"\d+", lambda m: num2words(int(m.group(0)), lang=l), text)
rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=enc, decoder=dec, tokens=tok, language=lang, task="transcribe", num_threads=2)
audio, sr = sf.read(wav, dtype="float32")
dur = len(audio) / sr
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", wav, "-af", "silencedetect=noise=-38dB:d=0.25", "-f", "null", "-"], capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", log)]
# speech segments = gaps between silences
segs, t = [], 0.0
for s, e in zip(starts, ends):
    if s - t > 0.15: segs.append([t, s])
    t = e
if dur - t > 0.15: segs.append([t, dur])
res = []
for a, b in segs:
    pad = 0.12
    x = audio[int(max(0, a - pad) * sr): int(min(dur, b + pad) * sr)]
    st = rec.create_stream(); st.accept_waveform(sr, x); rec.decode_stream(st)
    res.append({"start": round(a, 3), "end": round(b, 3), "text": spell(st.result.text.strip())})
    print(f"{a:7.2f}-{b:7.2f} {st.result.text.strip()}", flush=True)
json.dump({"duration": dur, "segments": res}, open(out, "w"), ensure_ascii=False, indent=1)
