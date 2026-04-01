from dotenv import load_dotenv
from signal_engine import get_signal
from strategy import decide
from risk_guard import approve
from attestor import write_artifact
from executor import execute_trade

load_dotenv()

def run():
  signal = get_signal()
  decision = decide(signal)
  allowed = approve(decision, signal)
  
  if allowed and decision["action"] != "HOLD":
    result = execute_trade(decision)
  else:
    result = {"status": "skipped", "reason": "risk_rejected_or_hold"}
  
  write_artifact(signal, decision, result)
  print(result)
    
if __name__ == "__main__":
    run()