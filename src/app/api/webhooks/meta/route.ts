import { createHmac, timingSafeEqual } from "crypto";
import { connection, type NextRequest } from "next/server";

// Webhooks de Meta (páginas de Facebook e Instagram).
// GET: Meta verifica la URL con hub.verify_token y espera hub.challenge en texto plano.
export async function GET(request: NextRequest) {
  await connection();
  const params = request.nextUrl.searchParams;
  const mode = params.get("hub.mode");
  const token = params.get("hub.verify_token");
  const challenge = params.get("hub.challenge");
  const expected = process.env.META_WEBHOOK_VERIFY_TOKEN;

  if (mode === "subscribe" && expected && token === expected && challenge) {
    return new Response(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  }
  return new Response("Forbidden", { status: 403 });
}

// POST: eventos reales (comentarios, mensajes). Se valida la firma con el App Secret.
export async function POST(request: NextRequest) {
  const raw = await request.text();
  const secret = process.env.META_APP_SECRET;
  const signature = request.headers.get("x-hub-signature-256") ?? "";

  if (secret) {
    const digest =
      "sha256=" + createHmac("sha256", secret).update(raw).digest("hex");
    const a = Buffer.from(digest);
    const b = Buffer.from(signature);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return new Response("Invalid signature", { status: 401 });
    }
  }

  let body: unknown = null;
  try {
    body = JSON.parse(raw);
  } catch {}
  // Por ahora solo se registran; la bandeja de mensajes y comentarios viene después.
  console.log("META WEBHOOK:", JSON.stringify(body));
  return new Response("EVENT_RECEIVED", { status: 200 });
}
