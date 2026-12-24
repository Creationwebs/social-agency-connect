import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { saveConnectedAccount } from "@/lib/accounts";
import {
  GOOGLE_SCOPES,
  googleGet,
  googleRedirectUri,
  type GoogleProduct,
} from "@/lib/google";

type TokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  scope: string;
};

// Google regresa aquí con un código: se cambia por tokens y se guardan
// los canales de YouTube o las ubicaciones de Business Profile del cliente.
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const params = request.nextUrl.searchParams;

  let saved: { state?: string; clientId?: string; product?: GoogleProduct } = {};
  try {
    saved = JSON.parse(request.cookies.get("google_oauth")?.value ?? "{}");
  } catch {}
  const { clientId, product } = saved;

  const done = (query: string) => {
    const res = NextResponse.redirect(`${origin}/conexiones?${query}`);
    res.cookies.delete({ name: "google_oauth", path: "/api/connect/google" });
    return res;
  };

  if (params.get("error")) return done("error=google_cancelado");
  const code = params.get("code");
  if (!code || !saved.state || params.get("state") !== saved.state || !clientId || !product) {
    return done("error=google_estado");
  }

  const supabase = await createClient();
  const { data: client } = await supabase
    .from("clients")
    .select("id, agency_id")
    .eq("id", clientId)
    .maybeSingle();
  if (!client) return done("error=cliente");

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: googleRedirectUri(origin),
        grant_type: "authorization_code",
      }),
    });
    const token = (await tokenRes.json()) as TokenResponse & { error?: string };
    if (!tokenRes.ok || !token.access_token) {
      throw new Error(token.error ?? `token ${tokenRes.status}`);
    }
    const expiresAt = new Date(Date.now() + token.expires_in * 1000).toISOString();
    const base = {
      agencyId: client.agency_id,
      clientId: client.id,
      accessToken: token.access_token,
      refreshToken: token.refresh_token ?? null,
      expiresAt,
      scopes: GOOGLE_SCOPES[product],
    };

    let count = 0;
    if (product === "youtube") {
      const channels = await googleGet<{
        items?: { id: string; snippet: { title: string } }[];
      }>(
        "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
        token.access_token,
      );
      for (const ch of channels.items ?? []) {
        await saveConnectedAccount(supabase, {
          ...base,
          platform: "youtube",
          externalId: ch.id,
          displayName: ch.snippet.title,
        });
        count++;
      }
      if (count === 0) return done(`error=youtube_sin_canal&cliente=${client.id}`);
    } else {
      try {
        const accounts = await googleGet<{
          accounts?: { name: string; accountName: string }[];
        }>(
          "https://mybusinessaccountmanagement.googleapis.com/v1/accounts",
          token.access_token,
        );
        for (const acc of accounts.accounts ?? []) {
          const locations = await googleGet<{
            locations?: { name: string; title: string }[];
          }>(
            `https://mybusinessbusinessinformation.googleapis.com/v1/${acc.name}/locations?readMask=name,title&pageSize=100`,
            token.access_token,
          );
          for (const loc of locations.locations ?? []) {
            await saveConnectedAccount(supabase, {
              ...base,
              platform: "google_business",
              // accounts/123/locations/456: se guarda la ruta completa para publicar después
              externalId: `${acc.name}/${loc.name}`,
              displayName: loc.title,
            });
            count++;
          }
        }
      } catch (e) {
        const status = (e as Error & { status?: number }).status;
        // 403/429 con cuota 0: Google aún no aprueba el acceso a la API
        if (status === 403 || status === 429) return done("error=gbp_pendiente");
        throw e;
      }
      if (count === 0) return done(`error=gbp_sin_perfil&cliente=${client.id}`);
    }

    return done(`ok=${product}&cliente=${client.id}&n=${count}`);
  } catch (e) {
    console.error("google callback:", e instanceof Error ? e.message : e);
    return done("error=google_error");
  }
}
