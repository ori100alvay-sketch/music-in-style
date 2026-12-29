"""Contract tests for the Demucs worker. No model and no torch: the separation steps are replaced."""
import io
import os
import shutil
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch

os.environ["MIS_NO_MODEL"] = "1"
from fastapi.testclient import TestClient  # noqa: E402

import app  # noqa: E402

client = TestClient(app.app)
SIX = ["drums", "bass", "other", "vocals", "guitar", "piano"]


class FakeModel:
    sources = SIX


def which_all(name):
    return "/usr/bin/" + name


class WorkerTests(unittest.TestCase):
    def setUp(self):
        app.STATE.update(model=None, loading=False, error=None, smoke=False, busy=False)

    def test_health_before_the_model_is_loaded(self):
        with patch.object(shutil, "which", side_effect=which_all):
            body = client.get("/health").json()
        self.assertFalse(body["readyForSeparation"])
        self.assertEqual(body["model"], app.MODEL_NAME)
        self.assertIsNone(body["stems"])

    def test_health_lists_six_stems_when_ready(self):
        app.STATE.update(model=FakeModel(), smoke=True)
        with patch.object(shutil, "which", side_effect=which_all):
            body = client.get("/health").json()
        self.assertTrue(body["ok"])
        self.assertTrue(body["readyForSeparation"])
        self.assertEqual(body["stems"], SIX)
        self.assertEqual(body["smokeTest"]["stemCount"], 6)

    def test_token_is_required(self):
        with patch.object(app, "WORKER_TOKEN", ""):
            self.assertEqual(client.post("/separate", files={"audio": ("a.mp3", b"x")}).status_code, 503)
        with patch.object(app, "WORKER_TOKEN", "secret"):
            self.assertEqual(client.post("/separate", files={"audio": ("a.mp3", b"x")}).status_code, 401)
            self.assertEqual(client.post("/separate", headers={"X-Worker-Token": "nope"}, files={"audio": ("a.mp3", b"x")}).status_code, 401)

    def test_model_not_loaded_and_bad_type(self):
        with patch.object(app, "WORKER_TOKEN", "secret"), patch.object(shutil, "which", side_effect=which_all):
            self.assertEqual(client.post("/separate", headers={"X-Worker-Token": "secret"}, files={"audio": ("a.mp3", b"x")}).status_code, 503)
            app.STATE.update(model=FakeModel(), smoke=True)
            self.assertEqual(client.post("/separate", headers={"X-Worker-Token": "secret"}, files={"audio": ("a.exe", b"x")}).status_code, 415)

    def test_success_returns_six_m4a_files(self):
        app.STATE.update(model=FakeModel(), smoke=True)

        def fake_decode(src, raw):
            Path(raw).write_bytes(b"\0" * (app.SR * 2 * 4 * 3))  # three seconds

        def fake_separate(model, raw, out_dir):
            for k in model.sources:
                (Path(out_dir) / f"{k}.wav").write_bytes(b"RIFF")
            return list(model.sources)

        def fake_encode(wav, m4a):
            Path(m4a).write_bytes(b"m4a" * 500)

        with patch.object(app, "WORKER_TOKEN", "secret"), patch.object(shutil, "which", side_effect=which_all), \
                patch.object(app, "decode", fake_decode), patch.object(app, "separate_file", fake_separate), \
                patch.object(app, "encode", fake_encode):
            r = client.post("/separate", headers={"X-Worker-Token": "secret"}, files={"audio": ("song.mov", b"video bytes")})
        self.assertEqual(r.status_code, 200)
        names = sorted(zipfile.ZipFile(io.BytesIO(r.content)).namelist())
        self.assertEqual(names, sorted(f"{k}.m4a" for k in SIX))
        self.assertFalse(app.STATE["busy"])

    def test_too_long_is_refused(self):
        app.STATE.update(model=FakeModel(), smoke=True)

        def long_decode(src, raw):
            with open(raw, "wb") as f:
                f.truncate(app.SR * 2 * 4 * (app.MAX_SECONDS + 5))

        with patch.object(app, "WORKER_TOKEN", "secret"), patch.object(shutil, "which", side_effect=which_all), \
                patch.object(app, "decode", long_decode):
            r = client.post("/separate", headers={"X-Worker-Token": "secret"}, files={"audio": ("song.mp3", b"x")})
        self.assertEqual(r.status_code, 413)


if __name__ == "__main__":
    unittest.main()
