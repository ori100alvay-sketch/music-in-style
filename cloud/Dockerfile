# The two browser engines (note detection, and decoding of unusual files). Too big for git, so they are taken from npm here
FROM node:22-slim AS web
WORKDIR /w
RUN npm pack onnxruntime-web@1.23.0 @ffmpeg/core@0.12.10 >/dev/null \
 && mkdir ort ff && tar xzf onnxruntime-web-1.23.0.tgz -C ort && tar xzf ffmpeg-core-0.12.10.tgz -C ff \
 && cp ort/package/dist/ort-wasm-simd-threaded.jsep.wasm ort.wasm \
 && cp ff/package/dist/umd/ffmpeg-core.wasm ffc.wasm

FROM python:3.11-slim
ENV PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1 TORCH_HOME=/models
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg libsndfile1 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
# The model is part of the image, so a sleeping server wakes up without downloading it
RUN python -c "from demucs.pretrained import get_model; get_model('htdemucs_6s')"
COPY main.py .
COPY site ./site
COPY --from=web /w/ort.wasm /w/ffc.wasm ./site/sep/
CMD ["sh","-c","exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-8080} --workers 1"]
