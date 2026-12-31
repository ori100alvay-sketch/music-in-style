"""Is the engine on this computer whole, and how fast is it? Prints one line of JSON after "R "."""
import json
import time
from pathlib import Path

import numpy as np

H = Path(__file__).resolve().parent
r = {}
try:
    import openvino as ov

    import chords
    import engine as E
    import library  # noqa: F401  (all that it needs is here)
    import sheet  # noqa: F401
    c = ov.Core()
    r["devices"] = [str(c.get_property(d, "FULL_DEVICE_NAME")) for d in c.available_devices]
    e = E.Engine()
    r["on"] = e.name
    x = (np.random.default_rng(0).standard_normal((2, E.SEG)) * .05).astype(np.float32)
    e.window(x)
    t = time.time()
    y = e.window(x)
    r["window"] = round(time.time() - t, 1)
    # a song of 4 minutes: how many minutes for the first separation
    r["song"] = round(240 / (E.SEG / E.SR * .85) * r["window"] / 60)
    r["finite"] = bool(np.isfinite(y).all())
    r["second"] = E.Polish.ready()
    if r["second"]:  # does each voice network answer with numbers?
        r["second"] = all(bool(np.isfinite(E.Engine(model=H / "models" / f, hop=h).window(x)).all()) for f, h in E.VOICES)
    r["words"] = (H / "models" / "words" / "model.bin").exists()
    r["chords"] = (H / "models" / "chords.onnx").exists() and chords.SR == 22050
    r["ok"] = r["finite"] and r["chords"]
except Exception as x:
    r["ok"], r["why"] = False, f"{type(x).__name__}: {x}"[:300]
print("R " + json.dumps(r, ensure_ascii=False), flush=True)
