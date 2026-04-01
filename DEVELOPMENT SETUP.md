# DEVELOPMENT SETUP - PrismVault Sentinel

**Autonomous AI Trading Agent for Lablab.ai AI Trading Agents Hackathon**  
*Kraken CLI + ERC-8004 Combined Submission*  
*Started: April 1, 2026*

***

## Project Overview

**PrismVault Sentinel** is an autonomous trading agent combining:
- **Kraken Challenge**: Kraken CLI execution layer with paper trading
- **ERC-8004 Challenge**: Agent identity + validation artifacts
- **Combined submission**: Highest PnL + risk-adjusted metrics + trust signals

**Tech Stack**: Windows Python + WSL Ubuntu + Kraken CLI + PRISM API

***

## Environment Setup

### 1. Windows Prerequisites
```
Windows 11 (WSL2 required)
PowerShell (Windows Terminal recommended)
VS Code + Python extension
Git
```

### 2. WSL Ubuntu Installation
```powershell
# Check existing distros
wsl -l -v

# Install Ubuntu 24.04 alongside Docker Desktop
wsl --install -d Ubuntu-24.04

# Open Ubuntu in project directory
cd E:\Codebases\Personal\PRISMvault
wsl -d Ubuntu-24.04
```

**Ubuntu first launch**: Create Linux username/password (required for `sudo`)

### 3. Navigate to Windows Project
```bash
# Inside Ubuntu WSL
cd "/mnt/e/Codebases/Personal/PRISMvault"
pwd  # Should show: /mnt/e/Codebases/Personal/PRISMvault
```

### 4. Install Kraken CLI (Ubuntu WSL)
```bash
# Update packages
sudo apt update
sudo apt install -y curl

# Install Kraken CLI (Rust binary via Cargo)
curl --proto '=https' --tlsv1.2 -LsSf https://github.com/krakenfx/kraken-cli/releases/latest/download/kraken-cli-installer.sh | sh

# Fix PATH (installed to ~/.cargo/bin)
export PATH="$HOME/.cargo/bin:$PATH"
echo 'export PATH="$HOME/.cargo/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc

# Verify installation
which kraken
kraken --version  # Shows: kraken 0.2.3
```

***

## Project Structure

```
PRISMvault/
├── .venv/                 # Windows Python venv (ignored)
├── .env                   # Secrets (ignored)
├── .env.example          # Template for contributors
├── .gitignore            # Python + project artifacts
├── app/                  # Agent modules
│   ├── main.py           # Agent loop orchestrator
│   ├── signal_engine.py  # PRISM API + market data
│   ├── strategy.py       # BUY/SELL/HOLD logic
│   ├── risk_guard.py     # Position sizing + drawdown limits
│   ├── executor.py       # WSL → Kraken CLI bridge
│   └── attestor.py       # ERC-8004 validation artifacts
├── artifacts/            # JSON trade logs (ignored)
└── DEVELOPMENT_SETUP.md  # This file
```

***

## Python Environment (Windows)

```powershell
# Create & activate venv
cd E:\Codebases\Personal\PRISMvault
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1

# Install dependencies
pip install python-dotenv requests pandas

# Set PYTHONPATH for module imports
$env:PYTHONPATH="app"
```

***

## MVP Target 1: Local Data Loop

**Objective**: End-to-end autonomous agent loop using stub data (no API keys)

### Agent Workflow
```
1. signal_engine.get_signal() → hardcoded BTCUSD data
2. strategy.decide() → BUY/SELL/HOLD based on 1h change
3. risk_guard.approve() → volatility < 0.8, size < $50
4. executor.execute_trade() → paper trade stub
5. attestor.write_artifact() → ERC-8004 JSON validation
```

### Run MVP
```powershell
python app\main.py
```

**Expected Output**:
```
{'status': 'paper_executed', 'action': 'BUY', 'size_usd': 25}
```

**Generated**: `artifacts/20260401T0930XX.json`

### Sample Artifact (ERC-8004 aligned)
```json
{
  "type": "trade-validation-artifact",
  "timestamp_utc": "20260401T093012Z",
  "signal": {"symbol": "BTCUSD", "price": 65000, "change_1h_pct": -1.25},
  "decision": {"action": "BUY", "size_usd": 25, "reason": "dip_buy_signal"},
  "result": {"status": "paper_executed", "action": "BUY"}
}
```

***

## Key Decisions Made

### ✅ Windows + WSL Hybrid
- **Windows**: Python development, VS Code, Git
- **WSL Ubuntu**: Kraken CLI execution only
- **Bridge**: `subprocess.run(["wsl", "-d", "Ubuntu-24.04", ...])`

### ✅ Paper Trading First
- Safe validation before live trading
- Matches Kraken CLI paper trading support
- Enables leaderboard testing

### ✅ ERC-8004 Alignment from Day 1
- Artifacts use `type`, `timestamp_utc` fields
- Prepares for on-chain registry integration
- Validation quality scoring ready

***

## Next Milestones

### MVP Target 2: Live Market Data
```
[X] Local stub data ✅
[ ] PRISM API integration (LABLAB code)
[ ] Kraken CLI market ticker (`kraken market ticker BTC/USD`)
[ ] Real-time EMA(12,26) + RSI(14) strategy
```

### MVP Target 3: ERC-8004 Registration
```
[ ] Agent identity JSON (name, services, supportedTrust)
[ ] On-chain deployment (Base Sepolia testnet)
[ ] Validation registry events
```

***

## Troubleshooting

### WSL Path Issues
```
# Check Windows drive mount
ls /mnt/e /mnt/host/e

# Fix PATH for Kraken CLI
export PATH="$HOME/.cargo/bin:$PATH"
```

### Python Module Import
```powershell
$env:PYTHONPATH="app"
python app\main.py
```

### PowerShell venv Activation
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\.venv\Scripts\Activate.ps1
```

***

## Hackathon Judging Alignment

| Challenge | Metric | Status |
|-----------|--------|--------|
| **Kraken** | Net PnL | Paper trading ✅ |
| **ERC-8004** | Validation quality | JSON artifacts ✅ |
| **Risk** | Drawdown control | Risk guard ✅ |
| **Social** | Public progress | GitHub + Twitter |

**Current Score**: Autonomous loop + validation artifacts = **combined submission eligible**

***

*Document updated: April 1, 2026 14:34 WIB*  
*Next update: PRISM API integration complete*