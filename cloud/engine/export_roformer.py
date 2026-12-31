"""python export_roformer.py weights.ckpt out.onnx [frames]
A band-split RoFormer with one output (voice, or everything else) -> ONNX, half precision weights: the spectrum goes in, the spectrum
of the part comes out, exactly the interface of the six-instrument network in engine.py. Needs torch, numpy, onnx. No weights are kept here."""
import sys

import numpy as np
import onnx
import torch
import torch.nn.functional as F
from onnx import TensorProto as TP, helper, numpy_helper as nh

BANDS = [2] * 24 + [4] * 12 + [12] * 8 + [24] * 8 + [48] * 8 + [128, 129]
HEADS = 8


class Net(torch.nn.Module):
    def __init__(self, sd):
        super().__init__()
        self.k = {k.replace(".", "_"): 0 for k in sd}
        for k, v in sd.items():
            self.register_buffer(k.replace(".", "_"), v.float())
        self.depth = 1 + max(int(k.split(".")[1]) for k in sd if k.startswith("layers."))

    def w(self, k):
        return getattr(self, k.replace(".", "_"))

    def norm(self, x, k):
        # divided by the largest value first: in half precision the squares of a quiet or a loud moment do not fit
        g = self.w(k)
        x = x / x.abs().amax(-1, keepdim=True).clamp(min=1e-6)
        return x / torch.sqrt((x * x).sum(-1, keepdim=True)).clamp(min=1e-3) * (g * g.shape[0] ** .5)

    def lin(self, x, k, bias=True):
        return F.linear(x, self.w(k + ".weight"), self.w(k + ".bias") if bias else None)

    def block(self, x, p):  # [b, n, d]
        b, n, d = x.shape
        a = p + ".layers.0.0."
        y = self.norm(x, a + "norm.gamma")
        q, k, v = self.lin(y, a + "to_qkv", False).reshape(b, n, 3, HEADS, -1).permute(2, 0, 3, 1, 4).unbind(0)
        t = torch.arange(n, dtype=torch.float32)[:, None] * self.w(a + "rotary_embed.freqs")[None]
        c, s = t.cos(), t.sin()

        def turn(z):
            z = z.reshape(b, HEADS, n, -1, 2)
            u, w = z[..., 0], z[..., 1]
            return torch.stack([u * c - w * s, w * c + u * s], -1).reshape(b, HEADS, n, -1)
        q, k = turn(q), turn(k)
        o = torch.softmax((q @ k.transpose(-1, -2)) * q.shape[-1] ** -.5, -1) @ v
        o = o * torch.sigmoid(self.lin(y, a + "to_gates")).transpose(1, 2)[..., None]
        x = x + self.lin(o.transpose(1, 2).reshape(b, n, -1), a + "to_out.0", False)
        f = p + ".layers.0.1.net."
        x = x + self.lin(F.gelu(self.lin(self.norm(x, f + "0.gamma"), f + "1")), f + "4")
        return self.norm(x, p + ".norm.gamma") if p.replace(".", "_") + "_norm_gamma" in self.k else x

    def forward(self, re, im):  # [1, 2, F, T]
        T = re.shape[-1]
        z = torch.stack([re, im], -1).permute(0, 3, 2, 1, 4).reshape(T, -1)  # frequency, side, re/im
        o, x = 0, []
        for i, n in enumerate(BANDS):
            x.append(self.lin(self.norm(z[:, o:o + n * 4], f"band_split.to_features.{i}.0.gamma"), f"band_split.to_features.{i}.1"))
            o += n * 4
        x = torch.stack(x, 0)  # [bands, T, d]
        for i in range(self.depth):
            x = self.block(x, f"layers.{i}.0").transpose(0, 1)
            x = self.block(x, f"layers.{i}.1").transpose(0, 1)
        if "final_norm_gamma" in self.k:
            x = self.norm(x, "final_norm.gamma")
        m = []
        for i, n in enumerate(BANDS):
            p = f"mask_estimators.0.to_freqs.{i}.0."
            a, b = self.lin(torch.tanh(self.lin(x[i], p + "0")), p + "2").chunk(2, -1)
            m.append(a * torch.sigmoid(b))
        m = torch.cat(m, -1).reshape(1, T, -1, 2, 2).permute(0, 3, 2, 1, 4)
        a, b = m[..., 0], m[..., 1]
        return (re * a - im * b)[:, None], (re * b + im * a)[:, None]


def main():
    sd = torch.load(sys.argv[1], map_location="cpu", weights_only=True)
    sd = sd.get("state_dict", sd)
    T = int(sys.argv[3]) if len(sys.argv) > 3 else 1151
    net = Net(sd).eval()
    x = torch.randn(1, 2, 1025, 32), torch.randn(1, 2, 1025, 32)
    with torch.no_grad():
        want = [y.numpy() for y in net(*x)]
        X = torch.randn(1, 2, 1025, T), torch.randn(1, 2, 1025, T)
        torch.onnx.export(net, X, sys.argv[2], input_names=["spec_real", "spec_imag"], output_names=["out_real", "out_imag"],
                          opset_version=17, do_constant_folding=True, dynamo=False)
    del net
    o = onnx.load(sys.argv[2])
    g, pre = o.graph, []
    for t in g.initializer:
        if t.data_type == TP.FLOAT and np.prod(t.dims) > 512:
            n = t.name
            t.CopyFrom(nh.from_array(nh.to_array(t).astype(np.float16), n + "_h"))
            pre.append(helper.make_node("Cast", [n + "_h"], [n], to=TP.FLOAT))
    nodes = list(g.node)
    del g.node[:]
    g.node.extend(pre + nodes)
    onnx.save(o, sys.argv[2])
    return want


if __name__ == "__main__":
    main()
    print("ready", sys.argv[2])
