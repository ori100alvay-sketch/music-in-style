# The computer's separation engine

The installed app (`cloud/site/desk.js`) runs `site_job.py` on the person's own computer. It looks for this folder, with a
`.venv` and `models/sw_fp16.onnx`, at `~/MusicInStyle/stems-pro` or `~/Desktop/music-in-stil/stems-pro`.

- `.venv`: Python with `numpy` and `openvino`.
- The model is not in this repository: its weights have no stated licence. Local use only; do not ship it with the site.
- The browser and the phone use the lighter in-page model in `cloud/site/sep`.
