const validateWebhook = (req, res, next) => {
  // ── Basic payload check ───────────────────────────────────────────────────
  if (!req.body || typeof req.body !== "object") {
    console.warn("[validateWebhook] ❌ Invalid payload:", req.body);
    return res.status(400).json({ message: "Invalid payload" });
  }

  // 🔥 ADD THIS DEBUG (VERY IMPORTANT)
  console.log("🟡 Webhook received in middleware:");
  console.log(JSON.stringify(req.body, null, 2));

  next();
};

module.exports = { validateWebhook };