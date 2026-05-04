require("dotenv").config();

const required = ["WATI_API_URL", "WATI_API_TOKEN", "PORT"];

for (const key of required) {
  if (!process.env[key]) {
    console.error(`[config] Missing required env variable: ${key}`);
    process.exit(1);
  }
}

module.exports = {
  PORT: process.env.PORT || 3001,

  // e.g. https://live-mt-server.wati.io/12345
  WATI_API_URL: process.env.WATI_API_URL,

  // 🔥 MUST BE RAW TOKEN (NO "Bearer ")
  WATI_API_TOKEN: process.env.WATI_API_TOKEN,

  NODE_ENV: process.env.NODE_ENV || "development",
};