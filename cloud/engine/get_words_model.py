"""Hebrew speech recognition (ivrit.ai, Apache 2.0, 1.6 GB), once, into models/words. Goes on from where it stopped."""
from pathlib import Path

from huggingface_hub import snapshot_download

for i in range(20):
    try:
        print(snapshot_download("ivrit-ai/whisper-large-v3-turbo-ct2", revision="72ad623a37947395efcc3933132353790e5a12f5",
                                local_dir=str(Path(__file__).parent / "models" / "words"),
                                allow_patterns=["*.json", "model.bin"]), "ready", flush=True)
        break
    except Exception as e:
        print("again:", type(e).__name__, e, flush=True)
