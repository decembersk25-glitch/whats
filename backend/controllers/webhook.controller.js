const { db } = require("../services/firebase.service");
const admin = require("firebase-admin");

const handleWebhook = async (req, res) => {
  try {
    console.log("🔥 WEBHOOK HIT:", JSON.stringify(req.body, null, 2));

    const phoneRaw =
      req.body.waId ||
      req.body.senderData?.waNumber ||
      req.body.contact?.wa_id;

    const textRaw =
      req.body.text ||
      req.body.buttonText ||
      req.body.eventData?.buttonReply?.title ||
      req.body.eventData?.buttonReply?.id ||
      req.body.eventData?.message ||
      req.body.message?.text ||
      req.body.interactive?.button_reply?.title ||
      req.body.interactive?.button_reply?.id;

    if (!phoneRaw || !textRaw) {
      console.log("⚠️ Missing phone or text", { phoneRaw, textRaw });
      return res.sendStatus(200);
    }

    const phoneDigits  = phoneRaw.replace(/\D/g, "");
    const phoneWithPlus = phoneRaw.startsWith("+") ? phoneRaw.trim() : `+${phoneDigits}`;
    const text = textRaw.toLowerCase().trim();

    console.log("📩 Parsed:", { phoneRaw, phoneDigits, phoneWithPlus, text });

    // ✅ FIXED: use "yes"/"no" to match React STATUS map
    let status = null;
    if (text.includes("yes")) status = "yes";
    if (text.includes("no"))  status = "no";

    if (!status) {
      console.log("⚠️ Ignored message (not yes/no):", text);
      return res.sendStatus(200);
    }

    const last10 = phoneDigits.slice(-10);
    const phoneFormats = [
      phoneDigits,
      phoneWithPlus,
      `+91${last10}`,
      `91${last10}`,
      last10,
    ];

    const snapshot = await db
      .collection("course_leads")
      .where("phone", "in", phoneFormats)
      .get();

    if (snapshot.empty) {
      console.log("❌ Lead not found for phones:", phoneFormats);
      return res.sendStatus(200);
    }

    const docId = snapshot.docs[0].id;

    await db.collection("course_leads").doc(docId).update({
      status,   // ✅ now "yes" or "no"
      respondedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log("✅ Updated:", { docId, phone: phoneWithPlus, status });

    res.sendStatus(200);
  } catch (err) {
    console.error("❌ Webhook error:", err);
    res.sendStatus(500);
  }
};

module.exports = { handleWebhook };