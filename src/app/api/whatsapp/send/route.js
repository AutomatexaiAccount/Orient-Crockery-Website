import { NextResponse } from "next/server";
import {
  sendOrderReceivedWA,
  sendOrderPackedWA,
  sendOutForDeliveryWA,
  sendOrderDeliveredWA,
} from "@/app/utils/whatsapp";

export async function POST(request) {
  try {
    const body = await request.json();
    const { type, phone, customerName, orderId, orderDate, orderTotal, expectedDelivery, trackingRef, feedbackLink } = body || {};

    if (!type || !phone) {
      return NextResponse.json(
        { success: false, message: "type and phone are required" },
        { status: 400 }
      );
    }

    let result;
    if (type === "orderreceived") {
      result = await sendOrderReceivedWA({ phone, customerName, orderId, orderDate, orderTotal });
    } else if (type === "orderpacked") {
      result = await sendOrderPackedWA({ phone, customerName, orderId });
    } else if (type === "outfordelivery") {
      result = await sendOutForDeliveryWA({ phone, customerName, orderId, expectedDelivery, trackingRef });
    } else if (type === "orderdeliveredmsg") {
      result = await sendOrderDeliveredWA({ phone, customerName, orderId, feedbackLink });
    } else {
      return NextResponse.json(
        { success: false, message: "Unsupported template type" },
        { status: 400 }
      );
    }

    return NextResponse.json(result, { status: result.success ? 200 : 500 });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: err?.message || "Server error" },
      { status: 500 }
    );
  }
}

