def approve(decision: dict, signal: dict):
    if signal["volatility"] > 0.8:
      return False
    if decision["size_usd"] > 100:
      return False
    return True