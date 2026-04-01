import os
import subprocess

def execute_trade(decision: dict):
  mode = os.getenv("MODE", "paper").strip().lower()
  
  if mode == "paper":
    return {
      "status": "paper_executed",
      "action": decision["action"],
      "size_usd": decision["size_usd"],
    }
  
  action = decision["action"].lower()
  
  if os.name != "nt":
    cmd = ["kraken", "order", action]
  else:
    distro = os.getenv("WSL_DISTRO", "Ubuntu-24.04")
    cmd = ["wsl", "-d", distro, "bash", "-lc", f"kraken order {action}"]
  
  result = subprocess.run(cmd, capture_output=True, text=True)
  
  return {
    "status": "live_attempted",
    "stdout": result.stdout,
    "stderr": result.stderr,
    "returncode": result.returncode,
  }