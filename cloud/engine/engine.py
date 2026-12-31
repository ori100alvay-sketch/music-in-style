"""Six-stem RoFormer on this computer: OpenVINO on the Intel GPU, the CPU when there is none.

The network sees 13.35 s windows; neighbouring windows overlap and are cross-faded.
"""
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
MODEL = HERE / "models" / "sw_fp16.onnx"
SR, N, HOP, SEG, T = 44100, 2048, 512, 588800, 1151
STEMS = ["bass", "drums", "other", "vocals", "guitar", "piano"]
WIN = np.hanning(N + 1)[:-1].astype(np.float32)


def stft(x):
    """x [ch, SEG] -> complex64 [ch, F, T], centred with reflection, as torch.stft."""
    p = np.pad(x, ((0, 0), (N // 2, N // 2)), mode="reflect")
    f = np.lib.stride_tricks.sliding_window_view(p, N, axis=-1)[:, ::HOP]
    return np.fft.rfft(f * WIN, axis=-1).astype(np.complex64).transpose(0, 2, 1)


_norm = None


def istft(z):
    """complex [..., F, T] -> [..., SEG]"""
    global _norm
    f = np.fft.irfft(z.swapaxes(-1, -2), n=N, axis=-1).astype(np.float32) * WIN
    total = N + HOP * (T - 1)
    out = np.zeros(f.shape[:-2] + (total,), np.float32)
    for t in range(T):
        out[..., t * HOP:t * HOP + N] += f[..., t, :]
    if _norm is None:
        w = np.zeros(total, np.float32)
        for t in range(T):
            w[t * HOP:t * HOP + N] += WIN * WIN
        _norm = np.maximum(w, 1e-8)
    return (out / _norm)[..., N // 2:N // 2 + SEG]


class Engine:
    def __init__(self, device="AUTO", precision=None):
        import openvino as ov
        core = ov.Core()
        if device == "AUTO":
            device = "GPU" if "GPU" in core.available_devices else "CPU"
        cache = HERE / "models" / "cache"
        cache.mkdir(parents=True, exist_ok=True)
        cfg = {"PERFORMANCE_HINT": "LATENCY", "CACHE_DIR": str(cache)}
        if precision:
            cfg["INFERENCE_PRECISION_HINT"] = precision
        self.device = device
        self.name = core.get_property(device, "FULL_DEVICE_NAME")
        self.model = core.compile_model(str(MODEL), device, cfg)
        self.req = self.model.create_infer_request()

    def window(self, x):
        """[2, SEG] -> [6, 2, SEG]"""
        z = stft(x)
        r = self.req.infer({"spec_real": z.real[None], "spec_imag": z.imag[None]})
        re, im = (np.asarray(r[o], np.float32)[0] for o in self.model.outputs)
        return istft(re + 1j * im)
