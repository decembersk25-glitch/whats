import { useState } from "react";
import { addLead } from "../firebase/leads";
import { sendCourseInterestMessage } from "../firebase/wati";

export default function SendMessage({ onSent }) {
  const [phone, setPhone]   = useState("");
  const [name, setName]     = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");

  const handleSend = async () => {
    setError("");
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    setLoading(true);
    try {
      // 1. Write lead to Firestore (status = "pending")
      const leadId = await addLead(`+91${digits}`, name.trim());
      // 2. Tell backend to send the WhatsApp button message via WATI
      await sendCourseInterestMessage(digits, leadId);
      setPhone("");
      setName("");
      if (onSent) onSent(`Message sent to +91${digits}`);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>Send WhatsApp Invite</h2>
      <p style={styles.sub}>
        Client receives a <strong>YES / NO</strong> button message on WhatsApp.
      </p>

      {/* Name */}
      <label style={styles.label}>Client name (optional)</label>
      <input
        style={styles.input}
        placeholder="e.g. Ramesh Kumar"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      {/* Phone */}
      <label style={styles.label}>WhatsApp number *</label>
      <div style={styles.phoneRow}>
        <span style={styles.prefix}>+91</span>
        <input
          style={{ ...styles.input, flex: 1, marginBottom: 0 }}
          placeholder="9876543210"
          maxLength={10}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
      </div>

      {error && <p style={styles.error}>{error}</p>}

      <button
        style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
        onClick={handleSend}
        disabled={loading}
      >
        {loading ? "Sending…" : "Send WhatsApp Message"}
      </button>

      {/* Preview */}
      <div style={styles.preview}>
        <p style={styles.previewLabel}>Message preview</p>
        <div style={styles.bubble}>
          <p style={styles.bubbleText}>
            👋 Hello! Are you interested in joining our{" "}
            <strong>Python Course</strong>?
          </p>
          <p style={{ ...styles.bubbleText, color: "#6B7280", marginTop: 4 }}>
            Tap a button to respond:
          </p>
          <div style={styles.btnRow}>
            <span style={styles.waBtn}>✅ YES</span>
            <span style={styles.waBtn}>❌ NO</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: 14,
    padding: 24,
  },
  title:  { fontSize: 16, fontWeight: 700, margin: "0 0 4px" },
  sub:    { fontSize: 13, color: "#6B7280", margin: "0 0 20px" },
  label:  { display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 },
  input: {
    display: "block",
    width: "100%",
    border: "1px solid #D1D5DB",
    borderRadius: 8,
    padding: "9px 12px",
    fontSize: 14,
    marginBottom: 14,
    outline: "none",
    boxSizing: "border-box",
    color: "#111827",
  },
  phoneRow:  { display: "flex", alignItems: "center", gap: 8, marginBottom: 14 },
  prefix:    { fontSize: 14, color: "#6B7280", whiteSpace: "nowrap" },
  error:     { fontSize: 12, color: "#EF4444", margin: "0 0 10px" },
  btn: {
    width: "100%",
    background: "#10B981",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "11px 0",
    fontWeight: 700,
    fontSize: 14,
    cursor: "pointer",
    marginTop: 4,
  },
  preview:      { marginTop: 24 },
  previewLabel: { fontSize: 11, fontWeight: 600, color: "#9CA3AF", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" },
  bubble: {
    background: "#F3F4F6",
    borderRadius: "12px 12px 12px 2px",
    padding: "12px 14px",
  },
  bubbleText: { fontSize: 13, margin: 0, color: "#111827", lineHeight: 1.5 },
  btnRow:    { display: "flex", gap: 8, marginTop: 12 },
  waBtn: {
    flex: 1,
    textAlign: "center",
    padding: "7px 0",
    border: "1px solid #10B981",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    color: "#059669",
    background: "#ECFDF5",
  },
};