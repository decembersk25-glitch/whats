const express = require("express");
const router  = express.Router();

// ─────────────────────────────────────────────────────────────────────────────
// GET /health
//
// Used by Railway / Render / any deployment platform to verify the server
// is running. Also useful to check manually after deploying.
// ─────────────────────────────────────────────────────────────────────────────
router.get("/health", (req, res) => {
  res.status(200).json({
    status:  "ok",
    uptime:  `${Math.floor(process.uptime())}s`,
    time:    new Date().toISOString(),
  });
});

// Also respond at root so a browser visit works
router.get("/", (req, res) => {
  res.send("Python Course Backend is running ✅");
});

module.exports = router;