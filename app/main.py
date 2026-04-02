import os
import time
from pathlib import Path
from dotenv import load_dotenv

from signal_engine import get_signal
from strategy import decide
from risk_guard import approve
from executor import execute_trade
from attestor import write_artifact

env_path = Path(__file__).parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

print("[INFO] ENV PATH:", env_path)
print("[INFO] AI_PROVIDER:", os.getenv("AI_PROVIDER", "gemini"))
print("[INFO] MODE:", os.getenv("MODE", "paper"))
print("[INFO] APP_MODE:", os.getenv("APP_MODE", "once"))

def run_once():
  signal = get_signal()
  print("[INFO] SIGNAL:", signal)
  
  decision = decide(signal)
  print("[INFO] DECISION:", decision)
  
  approved = approve(decision, signal)
  print("[INFO] APPROVED:", approved)
  
  if approved and decision["action"] != "HOLD":
    result = execute_trade(decision)
    print("[INFO] EXECUTION RESULT:", result)
  else:
    result = {"status": "skipped", "reason": "risk_rejected_or_hold"}
  
  print("[INFO] RESULT:", result)
  write_artifact(signal, decision, result)

def run_loop():
  interval_sec = int(os.getenv("LOOP_INTERVAL_SEC", "60"))
  while True:
    try:
      run_once()
    except Exception as e:
      print(f"[ERROR] loop iteration failed: {e}")
    time.sleep(interval_sec)
    
if __name__ == "__main__":
  app_mode = os.getenv("APP_MODE", "once").lower()
  if app_mode == "loop":
    run_loop()
  else:
    run_once()