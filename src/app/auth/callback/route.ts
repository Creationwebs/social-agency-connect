import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// Recibe el enlace mágico de Supabase y crea la sesión.
// Acepta los dos formatos: ?code=... (PKCE, mismo navegador) y
// ?token_hash=...&type=... (funciona aunque el correo se abra en otro navegador).
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const supabase = await createClient();

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (!error) return NextResponse.redirect(`${origin}/`);
    console.error("auth callback verifyOtp:", error.message);
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/`);
    console.error("auth callback exchange:", error.message);
    // Sin el verificador PKCE en este navegador (el correo se abrió en otro)
    if (/code verifier/i.test(error.message)) {
      return NextResponse.redirect(`${origin}/login?error=navegador`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=enlace`);
}
