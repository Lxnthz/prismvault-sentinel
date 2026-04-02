import json
import os
import threading
from pathlib import Path

from flask import Flask, jsonify, send_from_directory

ROOT = Path(__file__).resolve().parent.parent
ARTIFACTS_DIR = ROOT / "artifacts"
STATIC_HISTORY_FILE = ROOT / "config" / "demo_history.json"
FRONTEND_DIST = ROOT / "dist"

app = Flask(__name__, static_folder=str(FRONTEND_DIST), static_url_path="")
run_lock = threading.Lock()


def _read_json_file(path: Path):
    try:
        if not path.exists():
            return None
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return None


def _load_live_history(limit: int = 50):
    ARTIFACTS_DIR.mkdir(exist_ok=True)
    files = sorted(ARTIFACTS_DIR.glob("*.json"), reverse=True)[:limit]
    rows = []

    for file_path in files:
        payload = _read_json_file(file_path)
        if payload is not None:
            rows.append(payload)

    return rows


def _load_static_history():
    payload = _read_json_file(STATIC_HISTORY_FILE)
    if isinstance(payload, list):
        return payload
    return []


@app.get("/")
def home():
    index_file = FRONTEND_DIST / "index.html"
    if index_file.exists():
        return send_from_directory(FRONTEND_DIST, "index.html")
    return jsonify({"error": "frontend_not_built"}), 404


@app.get("/health")
def health():
    return jsonify({"ok": True})


@app.get("/api/history")
def history():
    mode = os.getenv("DASHBOARD_MODE", "live").strip().lower()
    rows = _load_static_history() if mode == "static" else _load_live_history()
    return jsonify(rows)


@app.get("/api/latest")
def latest():
    mode = os.getenv("DASHBOARD_MODE", "live").strip().lower()
    rows = _load_static_history() if mode == "static" else _load_live_history(limit=1)
    return jsonify(rows[0] if rows else {})


@app.post("/api/run")
def run_manual():
    if not run_lock.acquire(blocking=False):
        return jsonify({"status": "busy"}), 409

    try:
        from main import run_once

        run_once()
        return jsonify({"status": "ok"})
    finally:
        run_lock.release()


if __name__ == "__main__":
    port = int(os.getenv("PORT", "8000"))
    app.run(host="0.0.0.0", port=port)