"""Music in Style: the cleanest free separation, shared by the home-computer worker and the Colab notebook.
Vocals: BS-RoFormer (the strongest free vocal model). Then, from the song without the vocals: drums and bass with
Demucs htdemucs_ft, guitar and piano with Demucs htdemucs_6s. "other" is what is left, so all six channels add up to the song."""
import os, shutil, subprocess, tempfile
import numpy as np, soundfile as sf

STEMS = ["vocals", "drums", "bass", "guitar", "piano", "other"]


def ffmpeg():
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    import imageio_ffmpeg  # bundled ffmpeg for Windows and Mac
    return imageio_ffmpeg.get_ffmpeg_exe()


def separate(song, out_dir, models_dir="models", say=print, progress=lambda x, phase: None):
    """Separates `song` (any audio or video file) into out_dir/<stem>.mp3 and returns the six paths."""
    from audio_separator.separator import Separator
    ff = ffmpeg()
    work = tempfile.mkdtemp(prefix="mis-")
    try:
        mix_path = os.path.join(work, "mix.wav")
        subprocess.run([ff, "-loglevel", "error", "-y", "-i", song, "-ar", "44100", "-ac", "2", mix_path], check=True)
        mix, sr = sf.read(mix_path, dtype="float32")
        sep = Separator(output_dir=os.path.join(work, "out"), output_format="WAV", model_file_dir=models_dir, log_level=40)

        def run(model, src):
            sep.load_model(model_filename=model)
            got = {}
            for f in sep.separate(src):
                p = f if os.path.isabs(f) else os.path.join(work, "out", os.path.basename(f))
                k = os.path.basename(p).split("_(")[-1].split(")")[0].lower()
                got[k], _ = sf.read(p, dtype="float32")
                os.remove(p)
            return got

        say("1/3 vocals"); progress(0.05, "vocals")
        r = run("model_bs_roformer_ep_317_sdr_12.9755.ckpt", mix_path)
        n = min(len(mix), len(r["vocals"]))
        vocals = r["vocals"][:n]
        inst_path = os.path.join(work, "inst.wav")
        sf.write(inst_path, mix[:n] - vocals, sr)
        say("2/3 drums and bass"); progress(0.45, "drums")
        ft = run("htdemucs_ft.yaml", inst_path)
        say("3/3 guitar and piano"); progress(0.75, "guitar")
        s6 = run("htdemucs_6s.yaml", inst_path)
        cut = lambda a: np.pad(a[:n], ((0, max(0, n - len(a))), (0, 0)))
        st = {"vocals": vocals, "drums": cut(ft["drums"]), "bass": cut(ft["bass"]), "guitar": cut(s6["guitar"]), "piano": cut(s6["piano"])}
        st["other"] = mix[:n] - sum(st.values())
        os.makedirs(out_dir, exist_ok=True)
        paths = []
        progress(0.95, "encoding")
        for k in STEMS:
            w = os.path.join(work, k + ".wav")
            sf.write(w, st[k], sr, subtype="FLOAT")
            m = os.path.join(out_dir, k + ".mp3")
            subprocess.run([ff, "-loglevel", "error", "-y", "-i", w, "-b:a", "320k", m], check=True)
            paths.append(m)
        return paths
    finally:
        shutil.rmtree(work, ignore_errors=True)
