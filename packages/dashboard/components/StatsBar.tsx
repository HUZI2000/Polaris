"use client";

interface Stats {
  total:    number;
  approved: number;
  blocked:  number;
  pending:  number;
  avgRisk:  number;
}

export default function StatsBar({ stats }: { stats: Stats }) {
  const approvalRate = stats.total > 0
    ? Math.round((stats.approved / stats.total) * 100)
    : 0;

  const tiles = [
    {
      label: "Total Intercepted",
      value: stats.total.toLocaleString(),
      color: "#4f8ef7",
      icon:  "⬡",
    },
    {
      label: "Approved",
      value: stats.approved.toLocaleString(),
      color: "#10b981",
      icon:  "✓",
    },
    {
      label: "Blocked",
      value: stats.blocked.toLocaleString(),
      color: "#ef4444",
      icon:  "✕",
    },
    {
      label: "Pending Review",
      value: stats.pending.toLocaleString(),
      color: "#f59e0b",
      icon:  "◎",
    },
    {
      label: "Avg Risk Score",
      value: `${stats.avgRisk}/100`,
      color: stats.avgRisk > 60 ? "#ef4444" : stats.avgRisk > 30 ? "#f59e0b" : "#10b981",
      icon:  "◈",
    },
    {
      label: "Approval Rate",
      value: `${approvalRate}%`,
      color: approvalRate > 80 ? "#10b981" : "#f59e0b",
      icon:  "◉",
    },
  ];

  return (
    <div
      style={{
        display:             "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        gap:                 "12px",
        marginBottom:        "24px",
      }}
    >
      {tiles.map((t) => (
        <div
          key={t.label}
          style={{
            background:   "#13131f",
            border:       `1px solid ${t.color}30`,
            borderRadius: "12px",
            padding:      "16px 20px",
            position:     "relative",
            overflow:     "hidden",
          }}
        >
          {/* Glow accent */}
          <div
            style={{
              position:     "absolute",
              top:          0,
              left:         0,
              right:        0,
              height:       "2px",
              background:   `linear-gradient(90deg, transparent, ${t.color}, transparent)`,
            }}
          />
          <div
            style={{
              fontSize:   "22px",
              marginBottom: "4px",
              color:      t.color,
            }}
          >
            {t.icon}
          </div>
          <div
            style={{
              fontSize:   "26px",
              fontWeight: "700",
              color:      t.color,
              fontFamily: "var(--font-mono, monospace)",
            }}
          >
            {t.value}
          </div>
          <div
            style={{
              fontSize: "12px",
              color:    "#6b6b8a",
              marginTop: "4px",
            }}
          >
            {t.label}
          </div>
        </div>
      ))}
    </div>
  );
}
