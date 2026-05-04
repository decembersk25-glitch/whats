const express = require("express");
const router  = express.Router();

const { handleWebhook } = require("../controllers/webhook.controller");
const { validateWebhook } = require("../middleware/validateWebhook");

router.post("/wati", validateWebhook, handleWebhook);

module.exports = router;