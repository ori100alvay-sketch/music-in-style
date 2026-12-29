FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    TMPDIR=/tmp \
    TORCH_HOME=/models \
    DEMUCS_MODEL=htdemucs_6s

RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg libsndfile1 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY demucs-worker/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt
# Download the model weights while building, so the service starts without waiting for them.
RUN python -c "from demucs.pretrained import get_model; get_model('htdemucs_6s')"
COPY demucs-worker/app.py ./app.py

ENV PORT=8001
EXPOSE 8001
CMD ["sh", "-c", "uvicorn app:app --host 0.0.0.0 --port ${PORT:-8001} --workers 1"]
