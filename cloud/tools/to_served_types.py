"""Turns the exported model (h3.bin + h4.bin, made by export_model.py and open_batch.py) into the files the site loads.

Claude serves only known file types: .txt and .wasm open, .bin is refused (HTTP 415). So the model is base64 text,
in ten parts of 6,000,000 bytes. Usage: python to_served_types.py <folder with h3.bin and h4.bin> <site/sep folder>
"""
import base64, pathlib, sys
src, dst = map(pathlib.Path, sys.argv[1:3])
data = (src / 'h3.bin').read_bytes() + (src / 'h4.bin').read_bytes()
PART = 6_000_000
for i, at in enumerate(range(0, len(data), PART)):
    (dst / f'm{i}.txt').write_bytes(base64.b64encode(data[at:at + PART]))
print(len(data), 'bytes: MODEL.bytes in sep.js must say the same')
