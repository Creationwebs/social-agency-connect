import { randomBytes } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { GOOGLE_SCOPES, googleRedirectUri, type GoogleProduct } from "@/lib/google";

// Inicia la conexión con Google: ?client=<id>&product=youtube|gbp
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const clientId = request.nextUrl.searchParams.get("client");
  const product = request.nextUrl.searchParams.get("product") as GoogleProduct | null;
  const googleClientId = process.env.GOOGLE_CLIENT_ID;

  if (!clientId || !product || !(product in GOOGLE_SCOPES)) {
    return NextResponse.redirect(`${origin}/conexiones?error=cliente`);
  }
  if (!googleClientId) {
    return NextResponse.redirect(`${origin}/conexiones?error=google_config`);
  }

  const supabase = await createClient();
  const { data: client } = await supabase
    .from("clients")
    .select("id")
    .eq("id", clientId)
    .maybeSingle();
  if (!client) return NextResponse.redirect(`${origin}/conexiones?error=cliente`);

  const state = randomBytes(24).toString("base64url");
  const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  auth.searchParams.set("client_id", googleClientId);
  auth.searchParams.set("redirect_uri", googleRedirectUri(origin));
  auth.searchParams.set("response_type", "code");
  auth.searchParams.set("scope", GOOGLE_SCOPES[product].join(" "));
  auth.searchParams.set("access_type", "offline");
  auth.searchParams.set("prompt", "consent select_account");
  auth.searchParams.set("include_granted_scopes", "true");
  auth.searchParams.set("state", state);

  const response = NextResponse.redirect(auth);
  response.cookies.set(
    "google_oauth",
    JSON.stringify({ state, clientId, product }),
    { httpOnly: true, secure: true, sameSite: "lax", path: "/api/connect/google", maxAge: 600 },
  );
  return response;
}
