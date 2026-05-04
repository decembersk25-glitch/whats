import {
  collection,
  addDoc,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "./config";

const COLLECTION = "course_leads";

// ─── Add a new lead when a WhatsApp message is sent ───────────────────────────
export const addLead = async (phone, name = "") => {
  const docRef = await addDoc(collection(db, COLLECTION), {
    phone,
    name,
    status: "pending",       // "pending" | "yes" | "no"
    messageSent: true,
    sentAt: serverTimestamp(),
    respondedAt: null,
  });
  return docRef.id;
};

// ─── Real-time listener — triggers callback on every Firestore change ─────────
export const subscribeLeads = (callback) => {
  const q = query(collection(db, COLLECTION), orderBy("sentAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const leads = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(leads);
  });
};

// ─── Delete a lead document from Firestore ────────────────────────────────────
export const deleteLead = async (leadId) => {
  await deleteDoc(doc(db, COLLECTION, leadId));
};

// ─── Update a lead's response (called from backend webhook → Firestore) ───────
export const updateLeadResponse = async (leadId, response) => {
  const ref = doc(db, COLLECTION, leadId);
  await updateDoc(ref, {
    status: response,          // "yes" or "no"
    respondedAt: serverTimestamp(),
  });
};