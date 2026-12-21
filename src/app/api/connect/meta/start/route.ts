import { randomBytes } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { GRAPH_VERSION, META_SCOPES, metaRedirectUri } from "@/lib/meta";

// Inicia la conexión de Facebook e Instagram para un cliente.
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const clientId = request.nextUrl.searchParams.get("client");
  const appId = process.env.META_APP_ID;
  if (!clientId || !appId) {
    return NextResponse.redirect(`${origin}/conexiones?error=meta_config`);
  }

  // RLS: solo devuelve el cliente si el usuario es miembro de su agencia
  const supabase = await createClient();
  const { data: client } = await supabase
    .from("clients")
    .select("id")
    .eq("id", clientId)
    .maybeSingle();
  if (!client) {
    return NextResponse.redirect(`${origin}/conexiones?error=cliente`);
  }

  const state = randomBytes(24).toString("base64url");
  const dialog = new URL(`https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth`);
  dialog.searchParams.set("client_id", appId);
  dialog.searchParams.set("redirect_uri", metaRedirectUri(origin));
  dialog.searchParams.set("state", state);
  dialog.searchParams.set("response_type", "code");
  // Facebook Login for Business usa una configuración (config_id);
  // si no hay, se piden los permisos directamente.
  const configId = process.env.META_LOGIN_CONFIG_ID;
  if (configId) dialog.searchParams.set("config_id", configId);
  else dialog.searchParams.set("scope", META_SCOPES.join(","));

  const response = NextResponse.redirect(dialog);
  response.cookies.set("meta_oauth", JSON.stringify({ state, clientId }), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/api/connect/meta",
    maxAge: 600,
  });
  return response;
}
