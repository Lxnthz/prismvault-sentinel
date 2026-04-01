import os
import subprocess

def execute_trade(decision: dict):
  if os.getenv("MODE", "paper") == "paper":
    return {
      "status": "paper_executed",
      "action": decision["action"],
      "size_usd": decision["size_usd"]
    }
  
  cmd = [ "wsl", "-d", "Ubuntu-22.04", "bash", "-lc", f"kraken-cli order {decision['action'].lower()}" ]
  
  result = subprocess.run(cmd, capture_output=True, text=True)
  
  return {
    "status": "live_attempted",
    "stdout": result.stdout,
    "stderr": result.stderr,
    "returncode": result.returncode
  }