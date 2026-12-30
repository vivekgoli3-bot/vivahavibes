export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const {
    name = "",
    phone = "",
    email = "",
    date = "",
    event = "",
    venue = "",
    message = ""
  } = req.body || {};

  if (!name || !phone || !email || !date || !event || !venue || !message) {
    return res.status(400).json({ ok: false, error: "Please complete all required fields." });
  }

  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const recipient = process.env.WHATSAPP_RECIPIENT_PHONE;
  const apiVersion = process.env.WHATSAPP_API_VERSION || "v23.0";
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME;
  const templateLanguage = process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en";

  if (!token || !phoneNumberId || !recipient) {
    return res.status(500).json({
      ok: false,
      error: "WhatsApp integration is not configured yet."
    });
  }

  const details = [
    `Name: ${name}`,
    `WhatsApp / Phone: ${phone}`,
    `Email: ${email}`,
    `Event date: ${date}`,
    `Service: ${event}`,
    `Venue / City: ${venue}`,
    `Event details: ${message}`
  ].join("\n");

  // For a new business-initiated conversation, Meta requires an approved
  // message template. Set WHATSAPP_TEMPLATE_NAME to an approved template
  // whose variables match the values below.
  const payload = templateName
    ? {
        messaging_product: "whatsapp",
        to: recipient,
        type: "template",
        template: {
          name: templateName,
          language: { code: templateLanguage },
          components: [{
            type: "body",
            parameters: [
              { type: "text", text: name },
              { type: "text", text: phone },
              { type: "text", text: email },
              { type: "text", text: date },
              { type: "text", text: event },
              { type: "text", text: venue },
              { type: "text", text: message }
            ]
          }]
        }
      }
    : {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: recipient,
        type: "text",
        text: { preview_url: false, body: `✨ NEW VIVAHA VIBES ENQUIRY\n\n${details}` }
      };

  try {
    const response = await fetch(
      `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("WhatsApp API error:", data);
      return res.status(502).json({
        ok: false,
        error: data?.error?.message || "WhatsApp could not accept the message."
      });
    }

    return res.status(200).json({
      ok: true,
      messageId: data?.messages?.[0]?.id || null
    });
  } catch (error) {
    console.error("WhatsApp request failed:", error);
    return res.status(500).json({ ok: false, error: "Unable to reach WhatsApp." });
  }
}
