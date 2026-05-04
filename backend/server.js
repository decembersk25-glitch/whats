const express = require("express");
const cors = require("cors");

const { PORT } = require("./config/env");

const webhookRoute = require("./routes/webhook.route");
const healthRoute = require("./routes/health.route");
const { errorHandler } = require("./middleware/errorHandler");
const { sendMessage } = require("./controllers/wati.controller");

const app = express();

// ── Global middleware ─────────────────────────────────────────
const allowedOrigins = [
  "http://localhost:3000",
  "https://whatsapp-d1b5f.web.app",        // ✅ your Firebase URL
  "https://whatsapp-d1b5f.firebaseapp.com", // ✅ alternate Firebase URL
  process.env.FRONTEND_URL,                 // ✅ from env var
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (Postman, curl, webhooks)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS blocked: ${origin}`));
  },
  methods: ["GET", "POST"],
}));

app.use(express.json());

// ── Routes ───────────────────────────────────────────────────
app.use("/", healthRoute);
app.use("/webhook", webhookRoute);
app.post("/api/send-message", sendMessage);

// ── Error handler ────────────────────────────────────────────
app.use(errorHandler);

// ── Start server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
  console.log(`   POST /webhook/wati      ← WATI webhook`);
  console.log(`   POST /api/send-message  ← React frontend`);
  console.log(`   GET  /health            ← uptime check`);
  console.log(`   Allowed origins:`, allowedOrigins);
});