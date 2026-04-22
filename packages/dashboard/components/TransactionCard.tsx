"use client";

import { useState } from "react";

export interface Transaction {
  id:          string;
  status:      "pending_review" | "approved" | "blocked" | "auto_approved" | "auto_blocked";
  riskScore:   number;
  flags:       { type: string; severity: string; description: string }[];
  amount:      string;
  recipient:   string;
  agentId:     string;
  timestamp:   number;
  onChainTx?:  string;
}

interface Props {
  tx:        Transaction;
  onApprove: (id: string) => void;
  onBlock:   (id: string) => void;
}

const STATUS_CONFIG = {
  pending_review: { color: "#f59e0b", bg: "#f59e0b15", label: "Pending Review", dot: "●" },
  approved:       { color: "#10b981", bg: "#10b98115", label: "Approved",       dot: "●" },
  auto_approved:  { color: "#10b981", bg: "#10b98115", label: "Auto-Approved",  dot: "●" },
  blocked:        { color: "#ef4444", bg: "#ef444415", label: "Blocked",        dot: "●" },
  auto_blocked:   { color: "#ef4444", bg: "#ef444415", label: "Auto-Blocked",   dot: "●" },
} as const;

const SEVERITY_COLOR = {
  critical: "#ef4444",
  high:     "#f97316",
  medium:   "#f59e0b",
  low:      "#6b6b8a",
} as const;

function RiskMeter({ score }: { score: number }) {
  const color =
    score >= 70 ? "#ef4444" :
    score >= 40 ? "#f59e0b" :
    "#10b981";

  return (
    <div style={{ marginTop: "8px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
        <span style={{ fontSize: "11px", color: "#6b6b8a" }}>Risk Score</span>
        <span style={{ fontSize: "11px", fontWeight: "700", color, fontFamily: "monospace" }}>
          {score}/100
        </span>
      </div>
      <div style={{ background: "#1e1e2e", borderRadius: "4px", height: "4px", overflow: "hidden" }}>
        <div
          style={{
            width:        `${score}%`,
            height:       "100%",
            background:   color,
            borderRadius: "4px",
            transition:   "width 0.5s ease",
          }}
        />
      </div>
    </div>
  );
}

export default function TransactionCard({ tx, onApprove, onBlock }: Props) {
  const [expanded, setExpanded] = useState(false);
  const cfg = STATUS_CONFIG[tx.status];
  const isPending = tx.status === "pending_review";
  const shortId = tx.id.slice(0, 8) + "…";
  const shortRecipient = tx.recipient.slice(0, 6) + "…" + tx.recipient.slice(-4);
  const timeStr = new Date(tx.timestamp).toLocaleTimeString();

  return (
    <div
      style={{
        background:   "#13131f",
        border:       `1px solid ${isPending ? "#f59e0b40" : "#1e1e2e"}`,
        borderRadius: "12px",
        overflow:     "hidden",
        transition:   "border-color 0.2s",
      }}
    >
      {/* Header row */}
      <div
        onClick={() => setExpanded(!expanded)}
        style={{
          padding:    "14px 16px",
          cursor:     "pointer",
          display:    "grid",
          gridTemplateColumns: "auto 1fr auto auto",
          gap:        "12px",
          alignItems: "center",
        }}
      >
        {/* Status dot */}
        <span style={{ color: cfg.color, fontSize: "10px" }}>{cfg.dot}</span>

        {/* Main info */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span
              style={{
                fontSize:   "13px",
                fontWeight: "600",
                color:      "#e0e0f0",
                fontFamily: "monospace",
              }}
            >
              {shortId}
            </span>
            <span
              style={{
                fontSize:     "11px",
                padding:      "2px 8px",
                borderRadius: "10px",
                background:   cfg.bg,
                color:        cfg.color,
                fontWeight:   "600",
              }}
            >
              {cfg.label}
            </span>
            {tx.flags.length > 0 && (
              <span
                style={{
                  fontSize:     "11px",
                  padding:      "2px 8px",
                  borderRadius: "10px",
                  background:   "#ef444415",
                  color:        "#ef4444",
                }}
              >
                {tx.flags.length} flag{tx.flags.length > 1 ? "s" : ""}
              </span>
            )}
          </div>
          <div style={{ fontSize: "11px", color: "#6b6b8a", marginTop: "2px" }}>
            {shortRecipient} · {tx.amount} · Agent {tx.agentId.slice(0, 8)} · {timeStr}
          </div>
        </div>

        {/* Risk score */}
        <span
          style={{
            fontSize:   "14px",
            fontWeight: "700",
            color:      tx.riskScore >= 70 ? "#ef4444" : tx.riskScore >= 40 ? "#f59e0b" : "#10b981",
            fontFamily: "monospace",
          }}
        >
          {tx.riskScore}
        </span>

        {/* Chevron */}
        <span style={{ color: "#4a4a6a", fontSize: "12px" }}>
          {expanded ? "▲" : "▼"}
        </span>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div style={{ padding: "0 16px 16px", borderTop: "1px solid #1e1e2e" }}>
          <RiskMeter score={tx.riskScore} />

          {tx.flags.length > 0 && (
            <div style={{ marginTop: "12px" }}>
              <div style={{ fontSize: "11px", color: "#6b6b8a", marginBottom: "6px" }}>
                COMPLIANCE FLAGS
              </div>
              {tx.flags.map((f, i) => (
                <div
                  key={i}
                  style={{
                    display:      "flex",
                    alignItems:   "flex-start",
                    gap:          "8px",
                    padding:      "8px 10px",
                    background:   "#0d0d1a",
                    borderRadius: "8px",
                    marginBottom: "4px",
                    borderLeft:   `3px solid ${SEVERITY_COLOR[f.severity as keyof typeof SEVERITY_COLOR] ?? "#6b6b8a"}`,
                  }}
                >
                  <span style={{ fontSize: "11px", color: "#6b6b8a", minWidth: "70px" }}>
                    {f.type}
                  </span>
                  <span style={{ fontSize: "11px", color: "#a0a0c0" }}>{f.description}</span>
                </div>
              ))}
            </div>
          )}

          {tx.onChainTx && (
            <div style={{ marginTop: "10px", fontSize: "11px", color: "#6b6b8a" }}>
              ⛓ On-chain:&nbsp;
              <a
                href={`https://basescan.org/tx/${tx.onChainTx}`}
                target="_blank"
                rel="noreferrer"
                style={{ color: "#4f8ef7" }}
              >
                {tx.onChainTx.slice(0, 12)}…
              </a>
            </div>
          )}

          {isPending && (
            <div style={{ display: "flex", gap: "8px", marginTop: "14px" }}>
              <button
                onClick={() => onApprove(tx.id)}
                style={{
                  flex:         1,
                  padding:      "10px",
                  background:   "#10b98120",
                  border:       "1px solid #10b981",
                  borderRadius: "8px",
                  color:        "#10b981",
                  fontWeight:   "700",
                  fontSize:     "13px",
                  cursor:       "pointer",
                }}
              >
                ✅ Approve
              </button>
              <button
                onClick={() => onBlock(tx.id)}
                style={{
                  flex:         1,
                  padding:      "10px",
                  background:   "#ef444420",
                  border:       "1px solid #ef4444",
                  borderRadius: "8px",
                  color:        "#ef4444",
                  fontWeight:   "700",
                  fontSize:     "13px",
                  cursor:       "pointer",
                }}
              >
                🚫 Block
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
