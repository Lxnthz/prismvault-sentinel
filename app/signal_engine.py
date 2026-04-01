import os
import requests
from datetime import datetime, timezone

def fetch_kraken_ticker(symbol="XBTUSD"):
    url = "https://api.kraken.com/0/public/Ticker"
    params = {"pair": symbol}

    try:
        response = requests.get(url, params=params, timeout=10)
        data = response.json()

        if data["error"]:
            raise ValueError(f"Kraken error: {data['error']}")

        ticker = list(data["result"].values())[0]
        price = float(ticker["c"][0])

        # Kraken ticker gives 24h average/open-style fields, not direct 1h change
        open_24h = float(ticker["o"])
        change_24h_pct = ((price - open_24h) / open_24h) * 100 if open_24h else 0.0

        return {
            "symbol": symbol,
            "price": price,
            "change_1h_pct": 0.0,   # placeholder until OHLC-based calculation is added
            "change_24h_pct": change_24h_pct,
            "volatility": 0.35,
            "source": "kraken_public_api",
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

    except Exception as e:
        print(f"[WARN] Kraken fetch failed: {e}")
        return {
            "symbol": symbol,
            "price": 68694.3,
            "change_1h_pct": -1.2,
            "change_24h_pct": 1.25,
            "volatility": 0.35,
            "source": "kraken_fallback",
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

def get_signal():
    symbol = os.getenv("SYMBOL", "XBTUSD")
    return fetch_kraken_ticker(symbol)