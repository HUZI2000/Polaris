"use client";

import { useState } from "react";

export interface UserRule {
  id:          string;
  name:        string;
  type:        "max_amount" | "blocked_address" | "blocked_category" | "keyword" | "time_restriction";
  value:       string;
  enabled:     boolean;
  action:      "block" | "review";
  createdAt:   number;
}

interface Props {
  rules:       UserRule[];
  onAddRule:   (rule: Omit<UserRule, "id" | "createdAt">) => void;
  onToggle:    (id: string) => void;
  onDelete:    (id: string) => void;
}

const TYPE_LABELS: Record<UserRule["type"], string> = {
  max_amount:        "Max Amount (USD)",
  blocked_address:   "Blocked Address",
  blocked_category:  "Blocked Category",
  keyword:           "Keyword Block",
  time_restriction:  "Time Restriction",
};

const TYPE_PLACEHOLDERS: Record<UserRule["type"], string> = {
  max_amount:        "e.g. 500",
  blocked_address:   "e.g. 0xDeAdBeEf…",
  blocked_category:  "e.g. gambling",
  keyword:           "e.g. nft, casino",
  time_restriction:  "e.g. 02:00-05:00",
};

export default function RulesPanel({ rules, onAddRule, onToggle, onDelete }: Props) {
  const [open, setOpen]  = useState(false);
  const [name, setName]  = useState("");
  const [type, setType]  = useState<UserRule["type"]>("max_amount");
  const [value, setValue] = useState("");
  const [action, setAction] = useState<UserRule["action"]>("block");
  const [error, setError]   = useState("");

  const handleAdd = () => {
    if (!name.trim() || !value.trim()) {
      setError("Name and value are required");
      return;
    }
    onAddRule({ name: name.trim(), type, value: value.trim(), enabled: true, action });
    setName("");
    setValue("");
    setError("");
    setOpen(false);
  };

  const inputStyle = {
    width:        "100%",
    background:   "#0d0d1a",
    border:       "1px solid #2e2e3e",
    borderRadius: "8px",
    padding:      "9px 12px",
    color:        "#e0e0f0",
    fontSize:     "13px",
    outline:      "none",
    boxSizing:    "border-box" as const,
  };

  const labelStyle = {
    fontSize:     "11px",
    color:        "#6b6b8a",
    marginBottom: "4px",
    display:      "block",
  };

  return (
    <div
      style={{
        background:   "#13131f",
        border:       "1px solid #1e1e2e",
        borderRadius: "12px",
        overflow:     "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding:      "16px 20px",
          borderBottom: "1px solid #1e1e2e",
          display:      "flex",
          justifyContent: "space-between",
          alignItems:   "center",
        }}
      >
        <div>
          <div style={{ fontSize: "15px", fontWeight: "700", color: "#e0e0f0" }}>
            ⚙️ User Rules
          </div>
          <div style={{ fontSize: "11px", color: "#6b6b8a", marginTop: "2px" }}>
            {rules.filter((r) => r.enabled).length} active · {rules.length} total
          </div>
        </div>
        <button
          onClick={() => setOpen(!open)}
          style={{
            padding:      "7px 14px",
            background:   "#4f8ef720",
            border:       "1px solid #4f8ef7",
            borderRadius: "8px",
            color:        "#4f8ef7",
            fontSize:     "12px",
            fontWeight:   "700",
            cursor:       "pointer",
          }}
        >
          {open ? "✕ Cancel" : "+ Add Rule"}
        </button>
      </div>

      {/* Add rule form */}
      {open && (
        <div
          style={{
            padding:      "16px 20px",
            borderBottom: "1px solid #1e1e2e",
            background:   "#0d0d1a",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={labelStyle}>Rule Name</label>
              <input
                style={inputStyle}
                placeholder="e.g. Block large transfers"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label style={labelStyle}>Type</label>
              <select
                style={{ ...inputStyle, cursor: "pointer" }}
                value={type}
                onChange={(e) => setType(e.target.value as UserRule["type"])}
              >
                {Object.entries(TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Value</label>
              <input
                style={inputStyle}
                placeholder={TYPE_PLACEHOLDERS[type]}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </div>
            <div>
              <label style={labelStyle}>Action</label>
              <select
                style={{ ...inputStyle, cursor: "pointer" }}
                value={action}
                onChange={(e) => setAction(e.target.value as UserRule["action"])}
              >
                <option value="block">🚫 Block</option>
                <option value="review">⚠️ Flag for Review</option>
              </select>
            </div>
          </div>
          {error && (
            <div style={{ fontSize: "12px", color: "#ef4444", marginTop: "8px" }}>{error}</div>
          )}
          <button
            onClick={handleAdd}
            style={{
              marginTop:    "12px",
              padding:      "9px 20px",
              background:   "linear-gradient(135deg, #4f8ef7, #7c3aed)",
              border:       "
cat > packages/dashboard/components/RulesPanel.tsx << 'ENDOFFILE'
"use client";

import { useState } from "react";

export interface UserRule {
  id:        string;
  name:      string;
  type:      "max_amount" | "blocked_address" | "blocked_category" | "keyword" | "time_restriction";
  value:     string;
  enabled:   boolean;
  action:    "block" | "review";
  createdAt: number;
}

interface Props {
  rules:     UserRule[];
  onAddRule: (rule: Omit<UserRule, "id" | "createdAt">) => void;
  onToggle:  (id: string) => void;
  onDelete:  (id: string) => void;
}

const TYPE_LABELS: Record<UserRule["type"], string> = {
  max_amount:       "Max Amount (USD)",
  blocked_address:  "Blocked Address",
  blocked_category: "Blocked Category",
  keyword:          "Keyword Block",
  time_restriction: "Time Restriction",
};

const TYPE_PLACEHOLDERS: Record<UserRule["type"], string> = {
  max_amount:       "e.g. 500",
  blocked_address:  "e.g. 0xDeAdBeEf…",
  blocked_category: "e.g. gambling",
  keyword:          "e.g. nft, casino",
  time_restriction: "e.g. 02:00-05:00",
};

export default function RulesPanel({ rules, onAddRule, onToggle, onDelete }: Props) {
  const [open,   setOpen]   = useState(false);
  const [name,   setName]   = useState("");
  const [type,   setType]   = useState<UserRule["type"]>("max_amount");
  const [value,  setValue]  = useState("");
  const [action, setAction] = useState<UserRule["action"]>("block");
  const [error,  setError]  = useState("");

  const handleAdd = () => {
    if (!name.trim() || !value.trim()) {
      setError("Name and value are required");
      return;
    }
    onAddRule({ name: name.trim(), type, value: value.trim(), enabled: true, action });
    setName(""); setValue(""); setError(""); setOpen(false);
  };

  const inputStyle = {
    width: "100%", background: "#0d0d1a", border: "1px solid #2e2e3e",
    borderRadius: "8px", padding: "9px 12px", color: "#e0e0f0",
    fontSize: "13px", outline: "none", boxSizing: "border-box" as const,
  };
  const labelStyle = {
    fontSize: "11px", color: "#6b6b8a", marginBottom: "4px", display: "block",
  };

  return (
    <div style={{ background: "#13131f", border: "1px solid #1e1e2e", borderRadius: "12px", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "16px 20px", borderBottom: "1px solid #1e1e2e", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: "15px", fontWeight: "700", color: "#e0e0f0" }}>⚙️ User Rules</div>
          <div style={{ fontSize: "11px", color: "#6b6b8a", marginTop: "2px" }}>
            {rules.filter((r) => r.enabled).length} active · {rules.length} total
          </div>
        </div>
        <button
          onClick={() => setOpen(!open)}
          style={{
            padding: "7px 14px", background: "#4f8ef720", border: "1px solid #4f8ef7",
            borderRadius: "8px", color: "#4f8ef7", fontSize: "12px", fontWeight: "700", cursor: "pointer",
          }}
        >
          {open ? "✕ Cancel" : "+ Add Rule"}
        </button>
      </div>

      {/* Add Rule Form */}
      {open && (
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #1e1e2e", background: "#0d0d1a" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={labelStyle}>Rule Name</label>
              <input style={inputStyle} placeholder="e.g. Block large transfers" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Type</label>
              <select style={{ ...inputStyle, cursor: "pointer" }} value={type} onChange={(e) => setType(e.target.value as UserRule["type"])}>
                {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Value</label>
              <input style={inputStyle} placeholder={TYPE_PLACEHOLDERS[type]} value={value} onChange={(e) => setValue(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Action</label>
              <select style={{ ...inputStyle, cursor: "pointer" }} value={action} onChange={(e) => setAction(e.target.value as UserRule["action"])}>
                <option value="block">🚫 Block</option>
                <option value="review">⚠️ Flag for Review</option>
              </select>
            </div>
          </div>
          {error && <div style={{ fontSize: "12px", color: "#ef4444", marginTop: "8px" }}>{error}</div>}
          <button
            onClick={handleAdd}
            style={{
              marginTop: "12px", padding: "9px 20px",
              background: "linear-gradient(135deg, #4f8ef7, #7c3aed)",
              border: "none", borderRadius: "8px", color: "#fff",
              fontWeight: "700", fontSize: "13px", cursor: "pointer",
            }}
          >
            ＋ Add Rule
          </button>
        </div>
      )}

      {/* Rules List */}
      <div style={{ padding: "8px 0" }}>
        {rules.length === 0 ? (
          <div style={{ textAlign: "center", padding: "30px", color: "#4a4a6a", fontSize: "13px" }}>
            No rules yet — add your first rule above
          </div>
        ) : (
          rules.map((rule) => (
            <div
              key={rule.id}
              style={{
                display: "flex", alignItems: "center", gap: "10px",
                padding: "10px 20px", borderBottom: "1px solid #0d0d1a",
                opacity: rule.enabled ? 1 : 0.45,
              }}
            >
              {/* Toggle */}
              <div
                onClick={() => onToggle(rule.id)}
                style={{
                  width: "32px", height: "18px", borderRadius: "9px", cursor: "pointer",
                  background: rule.enabled ? "#4f8ef7" : "#2e2e3e",
                  position: "relative", flexShrink: 0, transition: "background 0.2s",
                }}
              >
                <div style={{
                  position: "absolute", top: "2px",
                  left: rule.enabled ? "16px" : "2px",
                  width: "14px", height: "14px", borderRadius: "50%",
                  background: "#fff", transition: "left 0.2s",
                }} />
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: "13px", fontWeight: "600", color: "#e0e0f0" }}>{rule.name}</div>
                <div style={{ fontSize: "11px", color: "#6b6b8a", marginTop: "1px" }}>
                  {TYPE_LABELS[rule.type]} · <span style={{ fontFamily: "monospace" }}>{rule.value}</span>
                </div>
              </div>

              {/* Action badge */}
              <span style={{
                fontSize: "10px", padding: "2px 8px", borderRadius: "6px", fontWeight: "700",
                background: rule.action === "block" ? "#ef444415" : "#f59e0b15",
                color:      rule.action === "block" ? "#ef4444"   : "#f59e0b",
              }}>
                {rule.action === "block" ? "BLOCK" : "REVIEW"}
              </span>

              {/* Delete */}
              <button
                onClick={() => onDelete(rule.id)}
                style={{
                  background: "none", border: "none", color: "#4a4a6a",
                  cursor: "pointer", fontSize: "14px", padding: "0 4px",
                }}
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
