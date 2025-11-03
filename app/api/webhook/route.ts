import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === "token_test_webhook") {
    console.log("✅ Webhook terverifikasi!");
    return new NextResponse(challenge || "", { status: 200 });
  } else {
    return new NextResponse("Forbidden", { status: 403 });
  }
}


export async function POST(req: NextRequest) {
  try {
    // Ambil body JSON
    const payload = await req.json();

    console.log("📩 Payload diterima:", JSON.stringify(payload, null, 2));

    // Balas ke Meta
    return new NextResponse("EVENT_RECEIVED", { status: 200 });
  } catch (err) {
    console.error("❌ Error menerima payload:", err);
    return new NextResponse("Bad Request", { status: 400 });
  }
} 