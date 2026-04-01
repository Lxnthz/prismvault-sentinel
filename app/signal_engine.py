import os

def get_signal():
    return {
      "symbol": os.getenv("SYMBOL", "BTCUSD"),
      "price": 65000,
      "change_1h_pct": -1.2,
      "volatility": 0.35
    }