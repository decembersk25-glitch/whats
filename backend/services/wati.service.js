const { WATI_API_URL, WATI_API_TOKEN } = require("../config/env");

const sendButtonMessage = async (phone, leadId) => {
  try {
    const cleanPhone = phone.replace(/\D/g, "");
    const fullPhone = cleanPhone.startsWith("91")
      ? cleanPhone
      : `91${cleanPhone}`;

    console.log("📤 Sending WATI message:", {
      phone,
      cleanPhone,
      fullPhone,
      leadId,
    });

    const payload = {
      template_name: "python_course_interest",
      broadcast_name: `lead_${leadId}`,
      parameters: [], // keep this (your template has no dynamic params)
    };

    console.log("📦 Payload:", payload);

    const response = await fetch(
      `${WATI_API_URL}/api/v1/sendTemplateMessage?whatsappNumber=${fullPhone}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // 🔥 FIXED
          Authorization: `Bearer ${WATI_API_TOKEN}`,
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error(`[WATI ERROR ${response.status}]`, data);
      throw new Error(
        data.message ||
        data.errors?.join(", ") ||
        `WATI error ${response.status}`
      );
    }

    console.log("✅ WATI message sent successfully:", data);

    return data;

  } catch (error) {
    console.error("❌ sendButtonMessage failed:", error.message);
    throw error;
  }
};

module.exports = { sendButtonMessage };