import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { encrypt } from "@/lib/crypto";

export type Platform =
  | "facebook"
  | "instagram"
  | "google_business"
  | "youtube"
  | "tiktok";

// Guarda (o actualiza) una cuenta conectada y su token cifrado.
// La cuenta se escribe con el cliente del usuario (RLS); el token, con el admin.
export async function saveConnectedAccount(
  supabase: SupabaseClient,
  args: {
    agencyId: string;
    clientId: string;
    platform: Platform;
    externalId: string;
    displayName: string;
    accessToken: string;
    refreshToken?: string | null;
    expiresAt?: string | null;
    scopes: string[];
  },
) {
  const { data: account, error } = await supabase
    .from("social_accounts")
    .upsert(
      {
        agency_id: args.agencyId,
        client_id: args.clientId,
        platform: args.platform,
        external_id: args.externalId,
        display_name: args.displayName,
        status: "connected",
        connected_at: new Date().toISOString(),
      },
      { onConflict: "platform,external_id,client_id" },
    )
    .select("id")
    .single();
  if (error || !account) throw new Error(error?.message ?? "upsert");

  const admin = createAdminClient();
  const row: Record<string, unknown> = {
    account_id: account.id,
    access_token_encrypted: encrypt(args.accessToken),
    scopes: args.scopes,
    expires_at: args.expiresAt ?? null,
    updated_at: new Date().toISOString(),
  };
  // Google solo manda refresh token la primera vez: no borrar el que ya hay
  if (args.refreshToken) {
    row.refresh_token_encrypted = encrypt(args.refreshToken);
  }
  const { error: tokenError } = await admin
    .from("social_account_tokens")
    .upsert(row);
  if (tokenError) throw new Error(tokenError.message);
}
