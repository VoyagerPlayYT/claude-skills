#!/bin/sh
# one-time: local speech recognition (Whisper small, ONNX) — no paid services. Run from the engine folder.
set -e
pip install --break-system-packages -q sherpa-onnx soundfile numpy scipy pillow 2>/dev/null || pip install -q sherpa-onnx soundfile numpy scipy pillow
mkdir -p models && cd models
if [ ! -d sherpa-onnx-whisper-small ]; then
  curl -sSL -o w.tar.bz2 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2
  tar xjf w.tar.bz2 && rm w.tar.bz2
fi
echo "whisper ready: $(ls sherpa-onnx-whisper-small | grep -c onnx) onnx files"
