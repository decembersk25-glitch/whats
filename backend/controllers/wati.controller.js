const { sendButtonMessage } = require("../services/wati.service");

/**
 * sendMessage
 * ───────────
 * Called by the React frontend (POST /api/send-message).
 * Receives the phone number and Firestore leadId, then calls WATI
 * to send the interactive YES/NO button message to the client.
 */
const sendMessage = async (req, res) => {
  const { phone, leadId } = req.body;

  if (!phone || !leadId) {
    return res.status(400).json({ message: "phone and leadId are required" });
  }

  try {
    const result = await sendButtonMessage(phone, leadId);
    console.log(`[wati] Message sent to ${phone}, lead: ${leadId}`);
    return res.status(200).json({ ok: true, result });
  } catch (err) {
    console.error("[wati] Send error:", err.message);
    return res.status(500).json({ ok: false, message: err.message });
  }
};

module.exports = { sendMessage };