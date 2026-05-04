import { useState, useEffect } from "react";
import { subscribeLeads } from "../firebase/leads";
import SendMessage from "./SendMessage";
import LeadsTable from "./LeadsTable";

const FILTERS = [
  { key: "all",     label: "All",       icon: "📤" },
  { key: "pending", label: "Pending",   icon: "⏳" },
  { key: "yes",     label: "Interested",icon: "✅" },
  { key: "no",      label: "Declined",  icon: "❌" },
];

export default function Dashboard() {
  const [leads,  setLeads]  = useState([]);
  const [filter, setFilter] = useState("all");
  const [toast,  setToast]  = useState(null);

  // Real-time Firestore listener
  useEffect(() => {
    const unsub = subscribeLeads(setLeads);
    return unsub; // cleanup on unmount
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Count per status for stat cards
  const count = (key) =>
    key === "all" ? leads.length : leads.filter((l) => l.status === key).length;

  return (
    <div style={styles.page}>
      {/* ── Toast ── */}
      {toast && (
        <div style={{ ...styles.toast, background: toast.type === "error" ? "#EF4444" : "#10B981" }}>
          {toast.msg}
        </div>
      )}

      <div style={styles.container}>
        {/* ── Header ── */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}> Python Course Outreach</h1>
            <p style={styles.subtitle}>WhatsApp Lead Management · WATI Integration</p>
          </div>
          <span style={styles.live}><span style={styles.dot} />Live</span>
        </div>

        {/* ── Stat cards (also act as filters) ── */}
        <div style={styles.statsRow}>
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                ...styles.statCard,
                ...(filter === f.key ? styles.statCardActive : {}),
              }}
            >
              <span style={styles.statIcon}>{f.icon}</span>
              <span style={styles.statCount}>{count(f.key)}</span>
              <span style={styles.statLabel}>{f.label}</span>
            </button>
          ))}
        </div>

        {/* ── Main grid: send panel + table ── */}
        <div style={styles.grid}>
          {/* Left: send message */}
          <SendMessage
            onSent={(msg) => showToast(msg)}
            onError={(msg) => showToast(msg, "error")}
          />

          {/* Right: leads table */}
          <div style={styles.tableCard}>
            <div style={styles.tableHeader}>
              <h2 style={styles.tableTitle}>
                {FILTERS.find((f) => f.key === filter)?.label ?? "All"} Leads
              </h2>
              <span style={styles.badge}>{count(filter)}</span>
            </div>
            <LeadsTable leads={leads} filter={filter} />
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#F9FAFB",
    fontFamily: "'Segoe UI', sans-serif",
    color: "#111827",
  },
  container: { maxWidth: 1280, margin: "0 auto", padding: "32px 24px" },

  /* header */
  header:   { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 },
  title:    { fontSize: 22, fontWeight: 700, margin: "0 0 4px" },
  subtitle: { fontSize: 13, color: "#6B7280", margin: 0 },
  live: {
    display: "flex", alignItems: "center", gap: 7,
    padding: "6px 14px", borderRadius: 20,
    background: "#ECFDF5", color: "#059669",
    fontSize: 13, fontWeight: 600,
    border: "1px solid #6EE7B7",
  },
  dot: {
    display: "inline-block", width: 8, height: 8,
    borderRadius: "50%", background: "#10B981",
  },

  /* stat cards */
  statsRow: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 },
  statCard: {
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: 12,
    padding: "18px 16px",
    display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
    cursor: "pointer", transition: "all 0.15s",
    color: "inherit",
  },
  statCardActive: { border: "1px solid #10B981", background: "#ECFDF5" },
  statIcon:  { fontSize: 20 },
  statCount: { fontSize: 26, fontWeight: 700, lineHeight: 1.1 },
  statLabel: { fontSize: 12, color: "#6B7280" },

  /* grid */
  grid: { display: "grid", gridTemplateColumns: "340px 1fr", gap: 24, alignItems: "start" },

  /* table panel */
  tableCard: {
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: 14,
    overflow: "hidden",
  },
  tableHeader: {
    display: "flex", alignItems: "center", gap: 10,
    padding: "18px 20px",
    borderBottom: "1px solid #F3F4F6",
  },
  tableTitle: { fontSize: 15, fontWeight: 700, margin: 0 },
  badge: {
    background: "#ECFDF5", color: "#059669",
    border: "1px solid #6EE7B7",
    borderRadius: 20, padding: "2px 10px",
    fontSize: 12, fontWeight: 700,
  },

  /* toast */
  toast: {
    position: "fixed", top: 20, right: 20,
    padding: "12px 20px", borderRadius: 10,
    color: "#fff", fontWeight: 600, fontSize: 14,
    zIndex: 9999, boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
  },
};