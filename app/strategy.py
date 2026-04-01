import os
import json
import time
import random
import requests
from google import genai

GEMINI_MODEL_NAME = "gemini-2.0-flash"


def fallback_decide(signal: dict):
    if signal["change_1h_pct"] <= -1.0 and signal["volatility"] < 0.8:
        return {
            "action": "BUY",
            "symbol": signal["symbol"],
            "size_usd": 25,
            "confidence": 0.55,
            "reasoning": "[FALLBACK] short-term dip with acceptable volatility",
            "source": "fallback_rules"
        }

    if signal["change_1h_pct"] >= 1.5:
        return {
            "action": "SELL",
            "symbol": signal["symbol"],
            "size_usd": 25,
            "confidence": 0.55,
            "reasoning": "[FALLBACK] momentum exit trigger",
            "source": "fallback_rules"
        }

    return {
        "action": "HOLD",
        "symbol": signal["symbol"],
        "size_usd": 0,
        "confidence": 0.50,
        "reasoning": "[FALLBACK] no strong edge",
        "source": "fallback_rules"
    }


def _build_prompt(signal: dict) -> str:
    return f"""
You are a conservative AI trading agent.

Analyze this market snapshot and return ONLY valid JSON.

Market data:
- symbol: {signal["symbol"]}
- price: {signal["price"]}
- change_1h_pct: {signal["change_1h_pct"]}
- volatility: {signal["volatility"]}

Rules:
- Prefer HOLD when uncertain.
- BUY only if dip looks attractive and volatility is not extreme.
- SELL only if momentum suggests reducing exposure.
- Max size_usd is 25.

Return JSON with:
action, symbol, size_usd, confidence, reasoning
"""


def _safe_parse_json(text: str) -> dict:
    text = (text or "").strip()
    start = text.find("{")
    end = text.rfind("}") + 1
    if start == -1 or end <= start:
        raise ValueError("No JSON object found in model output.")
    return json.loads(text[start:end])


def call_gemini_with_retry(prompt: str, max_retries=3):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("Missing GEMINI_API_KEY")

    client = genai.Client(api_key=api_key)
    last_error = None

    for attempt in range(max_retries + 1):
        try:
            response = client.models.generate_content(
                model=GEMINI_MODEL_NAME,
                contents=prompt
            )
            return response.text or ""

        except Exception as e:
            last_error = e
            message = str(e)
            retryable = any(code in message for code in ["429", "500", "503", "504"])
            if not retryable or attempt == max_retries:
                raise

            wait_time = min((2 ** attempt) + random.uniform(0, 1), 10)
            print(f"[WARN] Gemini retry {attempt + 1}/{max_retries} in {wait_time:.1f}s: {message}")
            time.sleep(wait_time)

    raise last_error


def call_groq_with_retry(prompt: str, max_retries=3):
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError("Missing GROQ_API_KEY")

    model = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": model,
        "temperature": 0.2,
        "messages": [{"role": "user", "content": prompt}]
    }

    last_error = None
    for attempt in range(max_retries + 1):
        try:
            resp = requests.post(url, headers=headers, json=payload, timeout=20)
            if resp.status_code >= 400:
                raise ValueError(f"Groq HTTP {resp.status_code}: {resp.text[:300]}")
            data = resp.json()
            return data["choices"][0]["message"]["content"]

        except Exception as e:
            last_error = e
            message = str(e)
            retryable = any(code in message for code in ["429", "500", "502", "503", "504"])
            if not retryable or attempt == max_retries:
                raise

            wait_time = min((2 ** attempt) + random.uniform(0, 1), 10)
            print(f"[WARN] Groq retry {attempt + 1}/{max_retries} in {wait_time:.1f}s: {message}")
            time.sleep(wait_time)

    raise last_error


def decide(signal: dict):
    provider = os.getenv("AI_PROVIDER", "gemini").strip().lower()
    prompt = _build_prompt(signal)

    try:
        if provider == "groq":
            text = call_groq_with_retry(prompt)
            source = "groq_free_tier"
        elif provider == "gemini":
            text = call_gemini_with_retry(prompt)
            source = "gemini_free_tier"
        else:
            raise ValueError(f"Unsupported AI_PROVIDER: {provider}")

        parsed = _safe_parse_json(text)

        return {
            "action": parsed.get("action", "HOLD"),
            "symbol": parsed.get("symbol", signal["symbol"]),
            "size_usd": min(max(int(parsed.get("size_usd", 0)), 0), 25),
            "confidence": float(parsed.get("confidence", 0.5)),
            "reasoning": parsed.get("reasoning", "No reasoning returned."),
            "source": source
        }

    except Exception as e:
        print(f"[ERROR] Exception during decision making: {e}")
        fallback = fallback_decide(signal)
        fallback["reasoning"] += f" | AI fallback triggered: {e}"
        return fallback