import { NextResponse } from "next/server";
import { rateLimit, getIp } from "@/lib/rateLimit";
import type { CartItem } from "@/types";

const MAX_ITEMS = 50;
const MAX_ITEM_PRICE = 10_000_000;
const MAX_QUANTITY = 99;

function validateItems(items: unknown): items is CartItem[] {
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_ITEMS) return false;
  return items.every(
    (item) =>
      item &&
      typeof item === "object" &&
      typeof item.productId === "string" && item.productId.length > 0 &&
      typeof item.name === "string" && item.name.length > 0 &&
      typeof item.price === "number" && item.price > 0 && item.price <= MAX_ITEM_PRICE &&
      typeof item.quantity === "number" && Number.isInteger(item.quantity) &&
        item.quantity >= 1 && item.quantity <= MAX_QUANTITY
  );
}

function validateAddress(addr: unknown): addr is Record<string, string> {
  if (!addr || typeof addr !== "object") return false;
  const a = addr as Record<string, unknown>;
  return (
    typeof a.email === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email) &&
    typeof a.fullName === "string" && (a.fullName as string).length > 0
  );
}

export async function POST(request: Request) {
  if (!rateLimit(getIp(request), 10, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  try {
    const origin =
      request.headers.get("origin") ??
      process.env.NEXT_PUBLIC_SITE_URL ??
      "http://localhost:3000";

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const { items, shippingAddress } = body as {
      items: unknown;
      shippingAddress: unknown;
    };

    if (!validateItems(items)) {
      return NextResponse.json({ error: "Invalid or empty cart." }, { status: 400 });
    }

    if (!validateAddress(shippingAddress)) {
      return NextResponse.json({ error: "Invalid shipping address." }, { status: 400 });
    }

    const addr = shippingAddress as Record<string, string>;
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = subtotal >= 50_000 ? 0 : 3_500;
    const total = subtotal + shipping;
    // Paystack requires amount in kobo (1 NGN = 100 kobo)
    const amountKobo = Math.round(total * 100);

    const paystackRes = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: addr.email,
        amount: amountKobo,
        currency: "NGN",
        callback_url: `${origin}/order-confirmation`,
        metadata: {
          full_name: addr.fullName,
          phone: addr.phone ?? "",
          shipping_address: JSON.stringify(shippingAddress),
          items_summary: JSON.stringify(
            items.map((i) => ({ id: i.productId, name: i.name, qty: i.quantity }))
          ),
          cancel_action: `${origin}/checkout`,
        },
      }),
    });

    if (!paystackRes.ok) {
      const err = await paystackRes.json().catch(() => ({}));
      console.error("[payment/initialize] Paystack error", err);
      return NextResponse.json(
        { error: "Unable to initialize payment. Please try again." },
        { status: 500 }
      );
    }

    const data = (await paystackRes.json()) as {
      status: boolean;
      data: { authorization_url: string; access_code: string; reference: string };
    };

    if (!data.status) {
      return NextResponse.json({ error: "Payment initialization failed." }, { status: 500 });
    }

    return NextResponse.json({
      url: data.data.authorization_url,
      reference: data.data.reference,
    });
  } catch (err) {
    console.error("[payment/initialize]", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json(
      { error: "Unable to process checkout. Please try again." },
      { status: 500 }
    );
  }
}
