// ─────────────────────────────────────────────────────────────────────────────
// All WATI calls go through your own Express backend (/api/send-message)
// so your WATI token is never exposed in the React bundle.
// ─────────────────────────────────────────────────────────────────────────────

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:3001";

/**
 * Calls POST /api/send-message on the Express backend.
 * The backend then forwards the request to WATI with the secret token.
 *
 * @param {string} phone  - E.g. "9876543210"  (digits only, no +)
 * @param {string} leadId - Firestore document ID embedded in button payload
 */
export const sendCourseInterestMessage = async (phone, leadId) => {
  const res = await fetch(`${BACKEND_URL}/api/send-message`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, leadId }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to send WhatsApp message");
  }

  return res.json();
};