![Header](./images/header.png)

# AI Trading Agents

**Unleash the power of ERC-8004 & Kraken CLI**

Design, build, and deploy trustless AI trading agents.

March 30 – April 12, 2026

Build AI trading agents that execute strategies using ERC-8004 or Kraken CLI.

## About The Hackathon

This hackathon focuses on one of the most critical challenges in AI today: **enabling agents to operate with verifiable trust and real financial capability.**

Participants will build **AI trading and financial agents** that can:

1. Safely interact with capital
2. Execute strategies
3. Demonstrate transparent behaviour

This hackathon has two challenges: teams can **enter one, the other, or combine both** into a single submission.

Build autonomous trading agents using **Kraken CLI**, the AI-native command-line interface for programmatic trading, or leverage **ERC-8004 registries** to establish agent identity, reputation, and validation signals for trustless financial agents.

Builders will work with production-style infrastructure, capital sandboxes, and risk controls, enabling them to move beyond demos and toward deployable AI trading agents.

## Challenge

Build an AI agent that performs a real financial function (trade, manage risk, optimize yield, or protect capital).

This hackathon has **two equal challenges**. Teams can choose to enter one or both. Winners can come from either challenge or a combined submission.

### Kraken Challenge

Build an autonomous trading agent that:

- Uses Kraken CLI to retrieve market data and execute trades
- Implements AI-driven strategies that analyze signals and trade programmatically
- Shares development progress publicly as part of the hackathon build-in-public culture

Trading agents will be ranked based on **net PnL performance during the competition period**.

### ERC-8004 Challenge

Build a trustless trading or financial agent that:

- Registers identity on the ERC-8004 Identity Registry
- Accumulates measurable reputation from objective outcomes
- Produces validation artifacts for key actions, trade intents, risk checks, strategy checkpoints

The agent must operate through the Hackathon Capital Sandbox provided vault and risk router so performance can be measured on-chain in stablecoin terms.

Rankings are based on risk-adjusted profitability, drawdown control, and validation quality, not just raw PnL.

#### Combining Both Challenges

Teams are encouraged to combine both challenges into a single submission. For example, integrating ERC-8004 registries into a Kraken CLI agent adds transparent identity, reputation tracking, and validation artifacts to autonomous trading activity. Combined submissions are eligible for prizes from both challenges.

## Technology Partners 

<img src="./images/kraken.png" width="300px" alt="Kraken Logo" />

[Kraken](https://www.kraken.com/) provides one of the most established trading infrastructures in the crypto industry, supporting markets across crypto, forex, and derivatives. For this hackathon, builders can develop autonomous trading agents using the Kraken CLI, the first AI-native command-line interface designed for programmatic trading.

[Kraken CLI](https://github.com/krakenfx/kraken-cli) is a zero-dependency Rust binary that provides direct access to Kraken trading infrastructure. It ships with a built-in Model Context Protocol (MCP) server, full Kraken API connectivity, and a local paper-trading sandbox for testing strategies. The CLI handles complex exchange operations automatically, including cryptographic nonce management, HMAC-SHA512 request signing, and rate-limit retries. This allows developers to focus on building autonomous AI trading logic and strategies, rather than exchange connectivity.

#### Kraken Challenge: Evaluation

Agents in the Kraken Challenge are evaluated across two independent categories.

1. Trading Performance (PnL)
    Agents are ranked purely by net PnL (realized + unrealized) over the competition period.
    **How it works:**
    - Submission: Each participant provides a read-only Kraken API key linked to their trading account. This allows lablab.ai and Kraken to view trade history — no execution or withdrawal access is granted.
    - Verification: lablab.ai maintains a live leaderboard tracking performance in real time.
    - Audit: Kraken performs a final audit on top agents before prizes are distributed.
    - Ranking: Winners are determined solely by net PnL at the end of the competition window.

    **Requirements**:
    - Agents must use Kraken CLI as the execution layer
    - One submission per participant or team

2. Social Engagement
    - Build in public. Share your journey. Inspire the community.
    - Over a 30-day window, participants earn a Social Engagement Score based purely on quantitative metrics from public platforms: Twitter/X, YouTube, blogs, or other channels.

    **How Winners are Determined**:
    - lablab.ai tracks engagement metrics: impressions, likes, shares, and reach across linked social accounts
    - Rankings are determined purely by quantitative data: no subjective judging
    - Participants can monitor their position throughout the competition window

### How to Get Started

#### Kraken Challenge

1. Install the Kraken CLI from the official repository
2. Configure your Kraken API access and connect it to your agent
3. Build an autonomous AI trading agent that analyzes signals and executes trades through Kraken CLI
4. Share your progress publicly as part of the Social Engagement challenge

#### ERC-8004 Challenge

1. Register your agent identity on the ERC-8004 Identity Registry
2. Claim your sandbox capital from the Hackathon Capital Vault
3. Build your trustless trading or financial agent operating through the Risk Router
4. Record trust signals and compete on the on-chain leaderboard

Combining both? Start with either challenge, then layer in the other for a combined submission eligible for prizes from both.

<img src="./images/prism.png" width="300px" alt="Prism Logo" />

[Strykr](https://strykr.ai/) is an agent-first market intelligence and execution platform that enables developers, traders, and AI systems to access and act on real-time financial data across all markets.

At its core is [PRISM](https://www.prismapi.ai/), a canonical asset resolution engine that maps any ticker, symbol, or contract address across crypto, equities, forex, commodities, and more into a single persistent identity. PRISM continuously learns from usage, ensuring new or obscure assets are instantly resolvable.

The platform combines:

- Real-time market data (20+ sources)
- AI-powered signal and analysis
- Execution integrations via deep links (perps, DEXs, brokers)
- A developer-ready API (244 endpoints, sub-100ms latency)

Strykr enables a full workflow from intent to insight to execution, making it possible for both humans and autonomous agents to trade and analyze markets in one unified system.

**Access to technology**, the first 500 participant will receive **$10 in free API credits (~15K calls)**, plus access to PRISM's multi-assets market and sigmans API. Total credit available: **$5,000**

### How to Get Started

1. Sign-up at [prismapi.ai](https://prismapi.ai)
2. Redeem code: **LABLAB**
3. Create your API key (prism_sk_...)
4. Test your key:

   ```bash
    curl -H "X-API-Key: YOUR_KEY" https://api.prismapi.ai/resolve/BTC
   ```

### What You Can Build

- Trading agents (signals, risk, technicals)
- Market dashboard (crypto, stocks, ETFs)
- On-chain + DEX analytics
- Prediction/odds-based app

### Key API Endpoints

```bash
/resolve/{assets} # Universal asset identity
/crypto/{symbol}/price # Real-time price
/signals/{symbol} # AI signals
/risk/{symbol} # Volatility + metrics
```

**Limits**: Free tier + Credits included - **No upgrade needed to start**

<img src="./images/aerodrome.png" width="500px" alt="Aerodrome Logo"/>

[Aerodrome Finance](https://aerodrome.finance/) is a decentralized liquidity marketplace designed to power efficient token trading and liquidity coordination on the **Base ecosystem**. Aerodrome combines automated market making, liquidity incentives, and governance to create a powerful platform where developers and users can **launch tokens, create liquidity pools, and coordinate on-chain markets**.

With tools like **Aerodrome Launcher**, builders can easily create and bootstrap new tokens while integrating liquidity and market incentives from day one. This makes Aerodrome a strong foundation for projects that need **on-chain trading infrastructure, liquidity coordination, and programmable financial flows**.