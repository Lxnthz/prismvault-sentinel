def decide(signal: dict):
    if signal["change_1h_pct"] <= -1.0:
      return {"action": "BUY", "reason": "dip_entry", "size_usd": 100}
    if signal["change_1h_pct"] >= 1.5:
      return {"action": "SELL", "reason": "take_profit", "size_usd": 100}
    return {"action": "HOLD", "reason": "no_edge", "size_usd": 0}