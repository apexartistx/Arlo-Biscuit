# Rebuild the film

Everything needed is in `film/`, except the voice model. No `npm install`.

## You need

- Node 22 or newer, ffmpeg on the PATH, and Google Chrome or Chromium. If Chrome isn't found, set `CHROME_PATH` to it.
- For the narrator: Python with `pip install kokoro-onnx==0.4.7 soundfile` (the film was made on Python 3.14). Use a virtual environment.
- The model files `kokoro-v1.0.onnx` (about 325 MB) and `voices-v1.0.bin` (about 28 MB) from the [kokoro-onnx model release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0).

## Point to the voice

PowerShell:

```powershell
$env:ANIM_TTS = "kokoro-onnx"
$env:KOKORO_PYTHON = "C:\path\to\venv\Scripts\python.exe"
$env:KOKORO_MODEL = "C:\path\to\kokoro-v1.0.onnx"
$env:KOKORO_VOICES = "C:\path\to\voices-v1.0.bin"
```

macOS or Linux: `export` the same four names. Without them the engine uses another local voice or a silent narrator, so the film will differ.

## Build

```
cd film
node song.js                    # soundtrack -> out/music.wav (needs several GB of memory)
node engine/render.js video     # 5760 frames -> out/video.mp4 (long: tens of minutes or more)
node engine/render.js mux       # final film -> out/film.mp4
node engine/render.js verify    # sound sync check
```

Quick look without a full render: `node engine/render.js stills 10 100 190` writes frames to `out/stills/`.

## What to expect

Frames and music are deterministic. Small pixel or encoding differences can come from a different Chrome, ffmpeg or GPU, and the voice from a different Kokoro or ONNX Runtime version.

## Engine

`film/engine/` is [Claude Animation Studio](https://github.com/i-afaqrashid/claude-animation-studio) (commit `84498ea`), MIT, see `film/engine/LICENSE`. Only `audio/voice.js` is changed: it adds a `kokoro-onnx` voice and waits longer when checking for voices. Fonts keep their own licenses in `film/engine/fonts/`.
