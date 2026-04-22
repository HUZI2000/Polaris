# 🌟 Polaris

> The trust layer for autonomous AI agent transactions

[![Built on Base](https://img.shields.io/badge/Built%20on-Base-0052FF)](https://base.org)
[![x402](https://img.shields.io/badge/Powered%20by-x402-black)](https://x402.org)
[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## What is Polaris?

Polaris is compliance middleware that sits between AI agents 
and the x402 protocol, ensuring every autonomous transaction 
is screened, logged, and user-approved before execution on Base.

**Think: Stripe Radar × AI compliance × blockchain audit trail**

## The Problem

AI agents can now spend money autonomously via x402 on Base.
But there are zero guardrails. An agent can purchase illegal 
goods, fall for fraud, or transact with sanctioned entities —
with no oversight and no audit trail.

## The Solution
AI Agent
↓
[Polaris Middleware]
• Illegal goods detection
• Fraud pattern analysis
• Sanctions screening
• User rules enforcement
↓
User Approval (always required)
↓
[PolarisLog.sol — Base]
↓
x402 Executes## Features

- 🔍 **4-Layer Compliance Engine** — Illegal detection, 
  fraud patterns, sanctions, user rules
- 🛡️ **Always-Blocking** — Nothing executes without 
  user approval
- 📊 **Real-time Dashboard** — Approve/block with one click
- ⛓️ **On-chain Audit Log** — Immutable trail on Base
- 🔔 **Triple Notifications** — Email, Push, On-chain
- ⚙️ **Custom Rules** — Spending limits, blocked categories,
  merchant whitelists
## Features

- 🔍 **4-Layer Compliance Engine** — Illegal detection, 
  fraud patterns, sanctions, user rules
- 🛡️ **Always-Blocking** — Nothing executes without 
  user approval
- 📊 **Real-time Dashboard** — Approve/block with one click
- ⛓️ **On-chain Audit Log** — Immutable trail on Base
- 🔔 **Triple Notifications** — Email, Push, On-chain
- ⚙️ **Custom Rules** — Spending limits, blocked categories,
  merchant whitelists

## Architecture

polaris/
├── packages/
│ ├── middleware/ # Core compliance engine
│ │ ├── compliance/ # Illegal, fraud, sanctions, rules
│ │ ├── notifications/ # Email, push, on-chain
│ │ └── interceptor.ts # x402 transaction interceptor
│ ├── contracts/ # Solidity — Base
│ │ └── PolarisLog.sol # Immutable audit log
│ └── dashboard/ # Next.js real-time UI
│ ├── TransactionFeed
│ ├── RulesPanel
│ └── StatsBar
## Tech Stack

| Layer | Tech |
|-------|------|
| Middleware | Node.js / TypeScript |
| Compliance AI | Claude API |
| Dashboard | Next.js + Tailwind |
| Smart Contract | Solidity + Base |
| x402 | Coinbase x402 SDK |
| Notifications | Resend + Web Push |
| Database | PostgreSQL + Redis |

## Roadmap

- [x] Core middleware architecture
- [x] 4-layer compliance engine
- [x] PolarisLog.sol smart contract
- [x] Dashboard UI
- [x] Notification system
- [ ] x402 mainnet integration
- [ ] SDK v1 release
- [ ] Validator network

## Built With

- [x402](https://x402.org) — AI agent payment protocol
- [Base](https://base.org) — L2 blockchain
- [Claude API](https://anthropic.com) — AI compliance engine

---

*Polaris — Don't let your agent spend without a Polaris.*
