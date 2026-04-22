"use client";

import { useState, useEffect } from "react";
import TransactionCard, { Transaction } from "./TransactionCard";

interface Props {
  transactions: Transaction[];
  onApprove:    (id: string) => void;
  onBlock:      (id: string) => void;
}

type Filter = "all" | "pending_review" | "approved" | "blocked";

export default function TransactionFeed({ transactions, onApprove, onBlock }: Props) {
  const [filter,   setFilter]   = useState<Filter>("all");
  const [search,   setSearch]   = useState("");
  const [minRisk,  setMinRisk]  = useState(0);
  const [liveMode, setLiveMode] = useState(true);

  const filtered = transactions
    .filter((tx) => {
      if (filter !== "all" && !tx.status.startsWith(filter.replace("_review", ""))) {
        if (filter === "pending_review" && tx.status !== "pending_review") return false;
        if (filter === "approved" && tx.status !== "approved" && tx.status !== "auto_approved") return false;
        if (filter === "blocked" && tx.status !== "blocked" && tx.status !== "auto_blocked") return false;
      }
      if (tx.riskScore < minRisk) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          tx.id.toLowerCase().includes(q) ||
          tx.recipient.toLowerCase().includes(q) ||
          tx.agentId.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => b.timestamp - a.timestamp);

  const tabStyle = (active: boolean, color?: string) => ({
    padding:      "6px 14px",
    borderRadius: "8px",
    border:       "none",
    background:   active ? (color ?? "#4f8ef7") + "25" : "transparent",
    color:        active ? (color ?? "#4f8ef7") : "#6b6b8a",
    fontSize:     "12px",
    fontWeight:   "600" as const,
    cursor:       "pointer",
    borderBottom: active ? `2px solid ${color ?? "#4f8ef7"}` : "2px solid transparent",
  });

  return (
    <div>
      {/* Toolbar */}
      <div
        style={{
          display:        "flex",
          alignItems:     "center",
          gap:            "8px",
          marginBottom:   "16px",
          flexWrap:       "wrap" as const,
        }}
      >
        {/* Filter tabs */}
        <div style={{ display: "flex", gap: "4px", background: "#0d0d1a", borderRadius: "10px", padding: "4px" }}>
          <button onClick={() => setFilter("all")}            style={tabStyle(filter === "all")}>All</button>
          <button onClick={() => setFilter("pending_review")} style={tabStyle(filter === "pending_review", "#f59e0b")}>Pending</button>
          <button onClick={() => setFilter("approved")}       style={tabStyle(filter === "approved",       "#10b981")}>Approved</button>
          <button onClick={() => setFilter("blocked")}        style={tabStyle(filter === "blocked",        "#ef4444")}>Blocked</button>
        </div>

        {/* Search */}
        <input
          placeholder="Search tx / address / agent…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex:         1,
            minWidth:     "160px",
            background:   "#0d0d1a",
            border:       "1px solid #1e1e2e",
            borderRadius: "8px",
            padding:      "7px 12px",
            color:        "#e0e0f0",
            fontSize:     "12px",
            outline:      "none",
          }}
        />

        {/* Min risk */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span style={{ fontSize: "11px", color: "#6b6b8a" }}>Min risk:</span>
          <input
            type="range"
            min={0}
            max={100}
            value={minRisk}
            onChange={(e) => setMinRisk(Number(e.target.value))}
            style={{ width: "80px", accentColor: "#4f8ef7" }}
          />
          <span style={{ fontSize: "11px", color: "#4f8ef7", fontFamily: "monospace" }}>{minRisk}</span>
        </div>

        {/* Live badge */}
        <div
          onClick={() => setLiveMode(!liveMode)}
          style={{
            display:      "flex",
            alignItems:   "center",
            gap:          "5px",
            padding:      "6px 12px",
            background:   liveMode ? "#10b98115" : "#1e1e2e",
            border:       `1px solid ${liveMode ? "#10b981" : "#2e2e3e"}`,
            borderRadius: "8px",
            cursor:       "pointer",
          }}
        >
          <span
            style={{
              width:        "6px",
              height:       "6px",
              borderRadius: "50%",
              background:   liveMode ? "#10b981" : "#4a4a6a",
              animation:    liveMode ? "pulse 1.5s infinite" : "none",
            }}
          />
          <span style={{ fontSize: "11px", color: liveMode ? "#10b981" : "#6b6b8a" }}>
            {liveMode ? "LIVE" : "PAUSED"}
          </span>
        </div>

        <span style={{ fontSize: "11px", color: "#4a4a6a", marginLeft: "auto" }}>
          {filtered.length} transaction{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Feed */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {filtered.length === 0 ? (
          <div
            style={{
              textAlign:    "center",
              padding:      "60px 20px",
              color:        "#4a4a6a",
              background:   "#13131f",
              borderRadius: "12px",
              border:       "1px dashed #1e1e2e",
            }}
          >
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>◎</div>
            <div style={{ fontSize: "14px" }}>No transactions match your filters</div>
          </div>
        ) : (
          filtered.map((tx) => (
            <TransactionCard
              key={tx.id}
              tx={tx}
              onApprove={onApprove}
              onBlock={onBlock}
            />
          ))
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}
