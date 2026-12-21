import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { encrypt } from "@/lib/crypto";
import { graphGet, metaRedirectUri, META_SCOPES } from "@/lib/meta";

type Page = {
  id: string;
  name: string;
  access_token: string;
  instagram_business_account?: { id: string; username?: string };
};

// Meta regresa aquí con un código. Lo cambiamos por tokens, guardamos
// las páginas e Instagram del cliente y ciframos los tokens.
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const params = request.nextUrl.searchParams;
  const fail = (reason: string, clientId?: string) => {
    const res = NextResponse.redirect(
      `${origin}/conexiones?error=${reason}${clientId ? `&cliente=${clientId}` : ""}`,
    );
    res.cookies.delete({ name: "meta_oauth", path: "/api/connect/meta" });
    return res;
  };

  let saved: { state?: string; clientId?: string } = {};
  try {
    saved = JSON.parse(request.cookies.get("meta_oauth")?.value ?? "{}");
  } catch {}
  const clientId = saved.clientId;

  if (params.get("error")) return fail("meta_cancelado", clientId);
  const code = params.get("code");
  if (!code || !saved.state || params.get("state") !== saved.state || !clientId) {
    return fail("meta_estado", clientId);
  }

  const supabase = await createClient();
  const { data: client } = await supabase
    .from("clients")
    .select("id, agency_id")
    .eq("id", clientId)
    .maybeSingle();
  if (!client) return fail("cliente");

  try {
    const appId = process.env.META_APP_ID!;
    const appSecret = process.env.META_APP_SECRET!;

    const short = await graphGet<{ access_token: string }>("/oauth/access_token", {
      client_id: appId,
      client_secret: appSecret,
      redirect_uri: metaRedirectUri(origin),
      code,
    });
    const long = await graphGet<{ access_token: string }>("/oauth/access_token", {
      grant_type: "fb_exchange_token",
      client_id: appId,
      client_secret: appSecret,
      fb_exchange_token: short.access_token,
    });

    // Los tokens de página obtenidos con un token largo no expiran
    const pages = await graphGet<{ data: Page[] }>("/me/accounts", {
      access_token: long.access_token,
      fields: "id,name,access_token,instagram_business_account{id,username}",
      limit: "100",
    });
    if (pages.data.length === 0) return fail("meta_sin_paginas", clientId);

    const admin = createAdminClient();
    const scopes = META_SCOPES;

    const saveAccount = async (
      platform: "facebook" | "instagram",
      externalId: string,
      displayName: string,
      token: string,
    ) => {
      const { data: account, error } = await supabase
        .from("social_accounts")
        .upsert(
          {
            agency_id: client.agency_id,
            client_id: client.id,
            platform,
            external_id: externalId,
            display_name: displayName,
            status: "connected",
            connected_at: new Date().toISOString(),
          },
          { onConflict: "platform,external_id,client_id" },
        )
        .select("id")
        .single();
      if (error || !account) throw new Error(error?.message ?? "upsert");

      const { error: tokenError } = await admin.from("social_account_tokens").upsert({
        account_id: account.id,
        access_token_encrypted: encrypt(token),
        scopes,
        expires_at: null,
        updated_at: new Date().toISOString(),
      });
      if (tokenError) throw new Error(tokenError.message);
    };

    for (const page of pages.data) {
      await saveAccount("facebook", page.id, page.name, page.access_token);
      const ig = page.instagram_business_account;
      if (ig) {
        await saveAccount("instagram", ig.id, ig.username ?? page.name, page.access_token);
      }
    }

    const res = NextResponse.redirect(
      `${origin}/conexiones?ok=meta&cliente=${client.id}&n=${pages.data.length}`,
    );
    res.cookies.delete({ name: "meta_oauth", path: "/api/connect/meta" });
    return res;
  } catch (e) {
    console.error("meta callback:", e instanceof Error ? e.message : e);
    return fail("meta_error", clientId);
  }
}
