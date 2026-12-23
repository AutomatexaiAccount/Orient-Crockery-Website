// WhatsApp template sender for Orient_Crockeries (wa20.nuke.co.in)
// Fail-safe: never throws or breaks checkout / order status updates.

const DEFAULT_API_URL = "https://wa20.nuke.co.in/v5/api/index.php/addbroadcast";

export function normalizeIndianPhone(phone) {
  if (!phone) return "";
  const digits = String(phone).replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length > 10) return digits.slice(-12);
  return digits;
}

export async function sendWhatsAppTemplate({
  phone,
  templateId,
  broadcastName = "orient_order_update",
  attributes = [],
}) {
  try {
    const token = process.env.WHATSAPP_API_TOKEN;
    const apiUrl = process.env.WHATSAPP_API_URL || DEFAULT_API_URL;
    const contacts = normalizeIndianPhone(phone);

    if (!token) {
      console.warn("WhatsApp skipped: WHATSAPP_API_TOKEN is not configured.");
      return { success: false, skipped: true, reason: "Missing WHATSAPP_API_TOKEN" };
    }
    if (!contacts || contacts.length < 10) {
      console.warn("WhatsApp skipped: invalid phone number", phone);
      return { success: false, skipped: true, reason: "Invalid phone number" };
    }
    if (!templateId) {
      return { success: false, skipped: true, reason: "Missing templateId" };
    }

    const body = {
      message: "No use",
      brodcast_service: "whatsapp_credits",
      broadcast_name: broadcastName,
      template_id: templateId,
      contacts,
      uploaded_image1: String(attributes[0] ?? "Customer"),
    };

    attributes.forEach((val, idx) => {
      if (idx > 0) {
        body[`attribute${idx + 1}`] = String(val ?? "");
      }
    });

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    if (!response.ok) {
      console.error("WhatsApp API error:", response.status, data);
      return { success: false, status: response.status, data };
    }

    return { success: true, status: response.status, data };
  } catch (error) {
    console.error("WhatsApp send failed:", error?.message || error);
    return { success: false, error: error?.message || "Unknown error" };
  }
}

export async function sendOrderReceivedWA({ phone, customerName, orderId, orderDate, orderTotal }) {
  return sendWhatsAppTemplate({
    phone,
    templateId: "orderreceived",
    broadcastName: `order_received_${orderId}`,
    attributes: [customerName || "Customer", orderId || "", orderDate || "", orderTotal || ""],
  });
}

export async function sendOrderPackedWA({ phone, customerName, orderId }) {
  return sendWhatsAppTemplate({
    phone,
    templateId: "orderpacked",
    broadcastName: `order_packed_${orderId}`,
    attributes: [customerName || "Customer", orderId || ""],
  });
}

export async function sendOutForDeliveryWA({ phone, customerName, orderId, expectedDelivery, trackingRef }) {
  return sendWhatsAppTemplate({
    phone,
    templateId: "outfordelivery",
    broadcastName: `out_for_delivery_${orderId}`,
    attributes: [
      customerName || "Customer",
      orderId || "",
      expectedDelivery || "Soon",
      trackingRef || orderId || "",
    ],
  });
}

export async function sendOrderDeliveredWA({ phone, customerName, orderId, feedbackLink }) {
  return sendWhatsAppTemplate({
    phone,
    templateId: "orderdeliveredmsg",
    broadcastName: `order_delivered_${orderId}`,
    attributes: [
      customerName || "Customer",
      orderId || "",
      feedbackLink || "https://orientcrockeries.com",
    ],
  });
}
