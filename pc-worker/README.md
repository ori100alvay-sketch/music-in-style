# Music in Style: separation worker for a computer at home

A computer at home separates the songs, with the strongest free models: BS-RoFormer for the vocals, then Demucs
htdemucs_ft (drums, bass) and htdemucs_6s (guitar, piano) on the song without the vocals. "other" is what is left,
so the six stems add up to the song.

The worker calls the Music in Style server (`server/`, with `STEMS_PROVIDER=pull`) and asks for the next song.
Nothing needs to reach the computer from outside: no open port, no tunnel. The server only accepts songs while the
worker has been seen in the last minute, so when the computer is off the website separates in the phone instead.

## Run

    pip install audio-separator==0.49.2 imageio-ffmpeg requests
    set MIS_WORKER_TOKEN=the same value as DEMUCS_WORKER_TOKEN on the server
    python worker.py --server https://YOUR-SERVER.onrender.com

A computer with an NVIDIA graphics card separates a 4-minute song in a few minutes (install the CUDA build of PyTorch
first). On the processor alone it takes much longer, around an hour for a 4-minute song.
The models (about 1 GB) download on the first song into `models/` next to the script.

## Licences

The model weights come from their authors (BS-RoFormer by viperx, via the UVR model repository; Demucs by Meta) and
have no written licence for commercial use: check before charging for the separation.
