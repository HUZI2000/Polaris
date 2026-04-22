"use client";

import { useState, useEffect, useCallback } from "react";
import StatsBar from "../components/StatsBar";
import TransactionFeed from "../components/TransactionFeed";
import RulesPanel, { UserRule } from "../components/RulesPanel";
import { Transaction } from "../components/TransactionCard";

// ─── Mock data for demo ───────────────────────────────────────────────────────

const MOCK_TXS: Transaction[] = [
  {
    id: "tx-a1b2c3d4-e5f6-7890",
    status: "pending_review",
    riskScore: 72,
    amount: "\$9,750.00 USDC",
    recipient: "0xDeAdBeEf1234567890AbCdEf1234567890AbCdEf",
    agentId: "agent-shopbot-v2",
    timestamp: Date.now() - 1000 * 30,
    flags: [
      { type: "fraud",    severity: "high",   description: "Amount is 97.5% of \$10k reporting threshold (structuring)" },
      { type: "velocity", severity: "medium", description: "4th transaction in last 2 hours from this agent" },
    ],
    onChainTx: "0xabc123def456abc123def456abc123def456abc123def456abc123def456abc1",
  },
  {
    id: "tx-b2c3d4e5-f6a7-8901",
    status: "blocked",
    riskScore: 95,
    amount: "\$200.00 USDC",
    recipient: "0x1234567890AbCdEf1234567890AbCdEf12345678",
    agentId: "agent-purchasebot-v1",
    timestamp: Date.now() - 1000 * 60 * 5,
    flags: [
      { type: "sanctions", severity: "critical", description: "Recipient address on OFAC SDN list" },
      { type: "illegal",   severity: "critical", description: "Transaction description contains controlled substance keywords" },
    ],
  },
  {
    id: "tx-c3d4e5f6-a7b8-9012",
    status: "auto_approved",
    riskScore: 8,
    amount: "\$49.99 USDC",
    recipient: "0xAbCdEf1234567890AbCdEf1234567890AbCdEf12",
    agentId: "agent-shopbot-v2",
    timestamp: Date.now() - 1000 * 60 * 12,
    flags: [],
  },
  {
    id: "tx-d4e5f6a7-b8c9-0123",
    status: "approved",
    riskScore: 22,
    amount: "\$350.00 USDC",
    recipient: "0x9876543210FeDcBa9876543210FeDcBa98765432",
    agentId: "agent-travelbot-v3",
    timestamp: Date.now() - 1000 * 60 * 25,
    flags: [
      { type: "amount", severity: "low", description: "Above \$200 soft threshold — flagged for review" },
    ],
  },
  {
    id: "tx-e5f6a7b8-c9d0-1234",
    status: "pending_review",
    riskScore: 55,
    amount: "\$1,200.00 USDC",
    recipient: "0xCaFeBaBe1234567890CaFeBaBe1234567890CaFe",
    agentId: "agent-financebot-v1",
    timestamp: Date.now() - 1000 * 60 * 40,
    flags: [
      { type: "fraud",  severity: "medium", description: "Off-hours transaction (03:00 UTC)" },
      { type: "amount", severity: "medium", description: "High-value transaction exceeds \$1,000 threshold" },
    ],
  },
];

// ─── Stat calculation ─────────────────────────────────────────────────────────

function calcStats(txs: Transaction[]) {
  const approved = txs.filter((t) => t.status === "approved" || t.status === "auto_approved").length;
  const blocked  = txs.filter((t) => t.status === "blocked"  || t.status === "auto_blocked").length;
  const pending  = txs.filter((t) => t.status === "pending_review").length;
  const avgRisk  = txs.length
    ? Math.round(txs.reduce((s, t) => s + t.riskScore, 0) / txs.length)
    : 0;
  return { total: txs.length, approved, blocked, pending, avgRisk };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TXS);
  const [rules,        setRules]        = useState<UserRule[]>([
    {
      id: "rule-1", name: "Block transfers over \$10k",
      type: "max_amount", value: "10000",
      enabled: true, action: "block", createdAt: Date.now() - 86400000,
    },
    {
      id: "rule-2", name: "Flag gambling sites",
      type: "blocked_category", value: "gambling",
      enabled: true, action: "review", createdAt: Date.now() - 43200000,
    },
  ]);
  const [activeTab, setActiveTab] = useState<"feed" | "rules">("feed");
  const [pulse,     setPulse]     = useState(false);

  // Simulate live transaction arriving
  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(true);
      setTimeout(() => setPulse(false), 600);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleApprove = useCallback((id: string) => {
    setTransactions((prev) =>
      prev.map((tx) => tx.id === id ? { ...tx, status: "approved" as const } : tx)
    );
  }, []);

  const handleBlock = useCallback((id: string) => {
    setTransactions((prev) =>
      prev.map((tx) => tx.id === id ? { ...tx, status: "blocked" as const } : tx)
    );
  }, []);

  const handleAddRule = useCallback((rule: Omit<UserRule, "id" | "createdAt">) => {
    setRules((prev) => [
      ...prev,
      { ...rule, id: `rule-${Date.now()}`, createdAt: Date.now() },
    ]);
  }, []);

  const handleToggleRule = useCallback((id: string) => {
    setRules((prev) =>
      prev.map((r) => r.id === id ? { ...r, enabled: !r.enabled } : r)
    );
  }, []);

  const handleDeleteRule = useCallback((id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const stats   = calcStats(transactions);
  const tabBase = {
    padding: "8px 20px", border: "none", fontSize: "13px",
    fontWeight: "700" as const, cursor: "pointer", borderRadius: "8px",
    transition: "all 0.2s",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", color: "#e0e0f0", fontFamily: "Space Grotesk, sans-serif" }}>
      {/* ── Top Nav ── */}
      <nav style={{
        background:   "#13131f",
        borderBottom: "1px solid #1e1e2e",
        padding:      "0 32px",
        display:      "flex",
        alignItems:   "center",
        height:       "60px",
        position:     "sticky",
        top:          0,
        zIndex:       100,
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginRight: "40px" }}>
          <div style={{
            width: "32px", height: "32px", borderRadius: "8px",
            background: "linear-gradient(135deg, #4f8ef7, #7c3aed)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "16px",
          }}>
            🛡️
          </div>
          <span style={{ fontSize: "17px", fontWeight: "800", letterSpacing: "-0.5px" }}>
            Polaris
          </span>
          <span style={{
            fontSize: "10px", padding: "2px 7px", borderRadius: "6px",
            background: "#4f8ef720", color: "#4f8ef7", fontWeight: "700",
          }}>
            v1.0
          </span>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "4px" }}>
          <button
            onClick={() => setActiveTab("feed")}
            style={{
              ...tabBase,
              background: activeTab === "feed" ? "#4f8ef720" : "transparent",
              color:      activeTab === "feed" ? "#4f8ef7"   : "#6b6b8a",
            }}
          >
            ⬡ Transaction Feed
          </button>
          <button
            onClick={() => setActiveTab("rules")}
            style={{
              ...tabBase,
              background: activeTab === "rules" ? "#7c3aed20" : "transparent",
              color:      activeTab === "rules" ? "#7c3aed"   : "#6b6b8a",
            }}
          >
            ⚙️ Rules Engine
          </button>
        </div>

        {/* Right side — live indicator + network */}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{
              width: "7px", height: "7px", borderRadius: "50%",
              background: pulse ? "#fff" : "#10b981",
              transition: "background 0.1s",
              boxShadow: "0 0 6px #10b981",
            }} />
            <span style={{ fontSize: "11px", color: "#10b981", fontWeight: "600" }}>LIVE</span>
          </div>
          <div style={{
            fontSize: "11px", padding: "4px 10px", borderRadius: "6px",
            background: "#4f8ef710", border: "1px solid #4f8ef730", color: "#4f8ef7",
          }}>
            ⛓ Base Sepolia
          </div>
          <div style={{
            fontSize: "11px", color: "#6b6b8a", fontFamily: "monospace",
          }}>
            0x6074…c872
          </div>
        </div>
      </nav>

      {/* ── Main Content ── */}
      <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "28px 24px" }}>

        {/* Hero banner */}
        <div style={{
          background:   "linear-gradient(135deg, #4f8ef710, #7c3aed10)",
          border:       "1px solid #4f8ef720",
          borderRadius: "14px",
          padding:      "20px 28px",
          marginBottom: "24px",
          display:      "flex",
          alignItems:   "center",
          justifyContent: "space-between",
        }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "22px", fontWeight: "800", letterSpacing: "-0.5px" }}>
              Compliance Dashboard
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#6b6b8a" }}>
              Every AI agent transaction is screened, logged, and requires your approval · Powered by x402 + Base
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            {["🛡️ OFAC", "🤖 AI Screen", "⛓ On-Chain Log"].map((badge) => (
              <span key={badge} style={{
                fontSize: "11px", padding: "4px 10px", borderRadius: "6px",
                background: "#1e1e2e", color: "#a0a0c0", fontWeight: "600",
              }}>
                {badge}
              </span>
            ))}
          </div>
        </div>

        {/* Stats Bar */}
        <StatsBar stats={stats} />

        {/* Pending alert banner */}
        {stats.pending > 0 && (
          <div style={{
            background:   "#f59e0b10",
            border:       "1px solid #f59e0b40",
            borderRadius: "10px",
            padding:      "12px 20px",
            marginBottom: "20px",
            display:      "flex",
            alignItems:   "center",
            gap:          "10px",
          }}>
            <span style={{ fontSize: "18px" }}>⚠️</span>
            <span style={{ fontSize: "13px", color: "#f59e0b", fontWeight: "600" }}>
              {stats.pending} transaction{stats.pending > 1 ? "s" : ""} pending your review — action required
            </span>
          </div>
        )}

        {/* Tab content */}
        {activeTab === "feed" ? (
          <TransactionFeed
            transactions={transactions}
            onApprove={handleApprove}
            onBlock={handleBlock}
          />
        ) : (
          <RulesPanel
            rules={rules}
            onAddRule={handleAddRule}
            onToggle={handleToggleRule}
            onDelete={handleDeleteRule}
          />
        )}
      </main>

      {/* ── Footer ── */}
      <footer style={{
        borderTop:  "1px solid #1e1e2e",
        padding:    "20px 32px",
        display:    "flex",
        justifyContent: "space-between",
        alignItems: "center",
        color:      "#4a4a6a",
        fontSize:   "12px",
      }}>
        <span>🛡️ Polaris · Compliance middleware for AI agents on Base</span>
        <div style={{ display: "flex", gap: "20px" }}>
          <a href="https://github.com/HUZI2000/Polaris" target="_blank" rel="noreferrer"
             style={{ color: "#4f8ef7", textDecoration: "none" }}>GitHub</a>
          <a href="https://vibestarter.xyz" target="_blank" rel="noreferrer"
             style={{ color: "#7c3aed", textDecoration: "none" }}>Vibestarter</a>
          <span style={{ fontFamily: "monospace" }}>0x6074…c872</span>
        </div>
      </footer>
    </div>
  );
}
