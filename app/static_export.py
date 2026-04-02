import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
ARTIFACTS_DIR = ROOT / "artifacts"
CONFIG_DIR = ROOT / "config"
OUTPUT_FILE = CONFIG_DIR / "demo_history.json"
PUBLIC_OUTPUT_FILE = ROOT / "public" / "demo_history.json"


def build_static_demo_history(limit: int = 50):
    ARTIFACTS_DIR.mkdir(exist_ok=True)
    CONFIG_DIR.mkdir(exist_ok=True)

    files = sorted(ARTIFACTS_DIR.glob("*.json"), reverse=True)[:limit]
    rows = []

    for file_path in files:
        try:
            rows.append(json.loads(file_path.read_text(encoding="utf-8")))
        except Exception:
            continue

    OUTPUT_FILE.write_text(json.dumps(rows, indent=2), encoding="utf-8")
    PUBLIC_OUTPUT_FILE.parent.mkdir(exist_ok=True)
    PUBLIC_OUTPUT_FILE.write_text(json.dumps(rows, indent=2), encoding="utf-8")
    print(f"[INFO] wrote {len(rows)} rows to {OUTPUT_FILE}")


if __name__ == "__main__":
    build_static_demo_history()