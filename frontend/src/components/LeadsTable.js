import { useState } from "react";
import { deleteLead } from "../firebase/leads";

// ✅ fixed: keys must match exactly what's stored in Firestore ("pending","yes","no")
const STATUS = {
  pending: { label: "Awaiting",      color: "#F59E0B", bg: "#FFFBEB", border: "#FDE68A" },
  yes:     { label: "Interested ✅", color: "#10B981", bg: "#ECFDF5", border: "#6EE7B7" },
  no:      { label: "Declined ❌",   color: "#EF4444", bg: "#FEF2F2", border: "#FECACA" },
};

function timeAgo(ts) {
  if (!ts) return "—";
  const secs = Math.floor((Date.now() - ts.toMillis()) / 1000);
  if (secs < 60)    return `${secs}s ago`;
  if (secs < 3600)  return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
  return `${Math.floor(secs / 86400)}d ago`;
}

function DeleteButton({ leadId, name }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting,   setDeleting]   = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteLead(leadId);
    } catch (err) {
      console.error("Delete failed:", err);
      setDeleting(false);
      setConfirming(false);
    }
  };

  if (confirming) {
    return (
      <div style={styles.confirmRow}>
        <span style={styles.confirmText}>Delete?</span>
        <button onClick={handleDelete} disabled={deleting} style={styles.confirmYes}>
          {deleting ? "..." : "Yes"}
        </button>
        <button onClick={() => setConfirming(false)} style={styles.confirmNo}>
          No
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      style={styles.deleteBtn}
      title={`Delete ${name || "lead"}`}
    >
      🗑
    </button>
  );
}

export default function LeadsTable({ leads, filter }) {
  // ✅ fixed: filter "yes"/"no" keys match Firestore + STATUS map
  const rows = filter === "all"
    ? leads
    : leads.filter((l) => l.status === filter);

  if (rows.length === 0) {
    return (
      <div style={styles.empty}>
        <p style={styles.emptyIcon}>📭</p>
        <p style={styles.emptyText}>No leads yet. Send your first message!</p>
      </div>
    );
  }

  return (
    <div style={styles.tableWrap}>
      <table style={styles.table}>
        <thead>
          <tr>
            {["Name", "Phone", "Status", "Sent", "Responded", "Action"].map((h, i) => (
              <th key={i} style={{ ...styles.th, textAlign: h === "Action" ? "center" : "left" }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((lead) => {
            const s = STATUS[lead.status] || STATUS.pending; // ✅ safe fallback
            return (
              <tr
                key={lead.id}
                style={styles.tr}
                onMouseEnter={e => e.currentTarget.style.background = "#F9FAFB"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <td style={styles.td}>
                  <div style={styles.nameCell}>
                    <div style={styles.avatar}>
                      {(lead.name || "?")[0].toUpperCase()}
                    </div>
                    <span>{lead.name || "—"}</span>
                  </div>
                </td>
                <td style={styles.td}>
                  <span style={styles.mono}>{lead.phone}</span>
                </td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    color: s.color,
                    background: s.bg,
                    border: `1px solid ${s.border}`,
                  }}>
                    {s.label}
                  </span>
                </td>
                <td style={{ ...styles.td, color: "#9CA3AF", fontSize: 12 }}>
                  {timeAgo(lead.sentAt)}
                </td>
                <td style={{ ...styles.td, color: "#9CA3AF", fontSize: 12 }}>
                  {lead.respondedAt ? timeAgo(lead.respondedAt) : "—"}
                </td>
                <td style={{ ...styles.td, textAlign: "center" }}>
                  <DeleteButton leadId={lead.id} name={lead.name} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  tableWrap: { overflowX: "auto" },
  table:     { width: "100%", borderCollapse: "collapse" },
  th: {
    padding: "10px 16px",
    fontSize: 11,
    fontWeight: 600,
    color: "#9CA3AF",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    borderBottom: "1px solid #F3F4F6",
    whiteSpace: "nowrap",
  },
  tr: { borderBottom: "1px solid #F9FAFB" },
  td: { padding: "13px 16px", fontSize: 14, color: "#374151", verticalAlign: "middle" },
  nameCell: { display: "flex", alignItems: "center", gap: 10 },
  avatar: {
    width: 30, height: 30, borderRadius: "50%",
    background: "linear-gradient(135deg, #6EE7B7, #3B82F6)",
    color: "#fff", fontWeight: 700, fontSize: 12,
    display: "flex", alignItems: "center", justifyContent: "center",
    flexShrink: 0,
  },
  mono:  { fontFamily: "monospace", fontSize: 13, color: "#6B7280" },
  badge: {
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600,
  },
  deleteBtn: {
    background: "none",
    border: "1px solid #E5E7EB",
    borderRadius: 6,
    padding: "5px 9px",
    cursor: "pointer",
    fontSize: 14,
    color: "#9CA3AF",
  },
  confirmRow:  { display: "flex", alignItems: "center", gap: 4 },
  confirmText: { fontSize: 11, color: "#EF4444", fontWeight: 600, whiteSpace: "nowrap" },
  confirmYes: {
    background: "#EF4444", color: "#fff",
    border: "none", borderRadius: 5,
    padding: "3px 8px", fontSize: 11, fontWeight: 600, cursor: "pointer",
  },
  confirmNo: {
    background: "#F3F4F6", color: "#374151",
    border: "1px solid #E5E7EB", borderRadius: 5,
    padding: "3px 8px", fontSize: 11, fontWeight: 600, cursor: "pointer",
  },
  empty:     { padding: "60px 20px", textAlign: "center" },
  emptyIcon: { fontSize: 36, margin: "0 0 8px" },
  emptyText: { color: "#9CA3AF", fontSize: 14, margin: 0 },
};