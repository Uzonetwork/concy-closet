import { NextResponse } from "next/server";

// Validates that the reference looks like a real Paystack reference before hitting their API
const REFERENCE_RE = /^[a-zA-Z0-9_-]{6,100}$/;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const reference = searchParams.get("reference");

  if (!reference || !REFERENCE_RE.test(reference)) {
    return NextResponse.json({ error: "Invalid reference." }, { status: 400 });
  }

  try {
    const paystackRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    if (!paystackRes.ok) {
      return NextResponse.json({ error: "Verification failed." }, { status: 502 });
    }

    const data = (await paystackRes.json()) as {
      status: boolean;
      data: {
        status: string;
        reference: string;
        amount: number;
        currency: string;
        customer: { email: string };
      };
    };

    if (!data.status) {
      return NextResponse.json({ error: "Payment not found." }, { status: 404 });
    }

    return NextResponse.json({
      status: data.data.status,
      reference: data.data.reference,
      amount: data.data.amount,
    });
  } catch (err) {
    console.error("[payment/verify]", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json({ error: "Verification error." }, { status: 500 });
  }
}
