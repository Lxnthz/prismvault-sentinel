import json
from datetime import datetime, timezone
from pathlib import Path

def write_artifact(signal, decision, result):
    Path("artifacts").mkdir(exist_ok=True)
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    payload = {
      "timestamp_utc": timestamp,
      "signal": signal,
      "decision": decision,
      "result": result
    }
    with open(f"artifacts/{timestamp}.json", "w", encoding="utf-8") as f:
      json.dump(payload, f, indent=2)