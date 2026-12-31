# The computer's separation engine

The installed app (`cloud/site/desk.js`) runs `site_job.py` on the person's own computer. It looks for this folder, with a
`.venv` and `models/sw_fp16.onnx`, at `~/MusicInStyle/stems-pro` or `~/Desktop/music-in-stil/stems-pro`.

- `.venv`: Python with `numpy` and `openvino`.
- The model is not in this repository: its weights have no stated licence. Local use only; do not ship it with the site.
- The browser and the phone use the lighter in-page model in `cloud/site/sep`.

- `library.py`: prepares every song of the songs folder (`~/Desktop/Music in Style Songs`, and the older `~/MusicInStyle/songs`) while the app is open: instruments, chords (`chords.py`), words
  (`get_words_model.py` fetches the speech model once) and the page (`sheet.py`). More packages: `soundfile soxr imageio-ffmpeg librosa onnxruntime faster-whisper`.
- Second pass (`engine.Polish`): when no song waits, the voice is made again as the mean of three networks, and what is left goes to the instruments that
  sound at that moment. Measured on 6 studio songs: voice +0.8 dB, the song without the voice +0.8 dB, better in every song. It needs `models/voice.onnx`
  (BS-Roformer-Resurrection) and `models/ep.onnx` (ep317, 1336 frames), made with `export_roformer.py`. Their weights have no stated licence, so they are not kept here.
- A new Windows computer: `irm <raw address of install.ps1> | iex` in PowerShell. Everything goes into `MusicInStyle\stems-pro`, the files are checked by
  fingerprint, and `check.py` measures the speed at the end. Tried in full on the laptop, in a separate folder.
- Tried on 6 studio songs and left out: listening twice with the same network (+0.1 dB at most, twice the time), MVSep Mega cut to 4 s windows (worse),
  a second four-part network (worse, also as a small part of the mean).
- Guitar and keys, measured on 12 real multitrack songs (musetric/multitracks-dev, CC BY): guitar 8.9 dB, piano 6.1 dB with the six-instrument network.
  A network made only for guitar and piano was worse (7.4 and 3.1 dB), and did not help as a part of the mean. An organ goes to "other", not to the piano.
