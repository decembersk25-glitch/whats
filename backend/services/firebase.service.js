const admin = require("firebase-admin");
const path  = require("path");

if (!admin.apps.length) {
  const serviceAccount = require(path.join(__dirname, "../serviceAccountKey.json"));
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();
const COLLECTION = "course_leads";

/**
 * Update a lead document's status after the client responds on WhatsApp.
 * Uses "yes" / "no" to match the React frontend's STATUS map.
 */
const updateLeadStatus = async (leadId, response) => {
  const ref = db.collection(COLLECTION).doc(leadId);
  await ref.update({
    status:      response === "yes" ? "yes" : "no",  // ✅ fixed: was "interested"/"declined"
    respondedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
};

/**
 * Find the most recent lead by phone number.
 * Searches both "pending" and "awaiting" to handle any existing docs.
 * Falls back to most recent by sentAt if status filter misses.
 */
const findLeadByPhone = async (waId) => {
  const last10 = waId.slice(-10);
  const formats = [`+91${last10}`, `91${last10}`, last10, `+${waId}`, waId];

  for (const phone of formats) {
    // ✅ fixed: also check "awaiting" in case status was saved differently
    for (const status of ["pending", "awaiting"]) {
      const snap = await db.collection(COLLECTION)
        .where("phone", "==", phone)
        .where("status", "==", status)
        .limit(1)
        .get();
      if (!snap.empty) return snap.docs[0];
    }
  }

  // ✅ fallback: find by phone only, get most recent
  for (const phone of formats) {
    const snap = await db.collection(COLLECTION)
      .where("phone", "==", phone)
      .orderBy("sentAt", "desc")
      .limit(1)
      .get();
    if (!snap.empty) return snap.docs[0];
  }

  return null;
};

module.exports = { db, updateLeadStatus, findLeadByPhone };