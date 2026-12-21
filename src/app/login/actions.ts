"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { siteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";

export async function sendMagicLink(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) redirect("/login?error=email");

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  const base = siteUrl(host ? `${proto}://${host}` : undefined);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${base}/auth/callback`,
    },
  });

  if (error) {
    console.error("signInWithOtp:", error.code, error.message);
    const reason =
      error.code === "over_email_send_rate_limit" ? "limite" : "envio";
    redirect(`/login?error=${reason}`);
  }
  redirect(`/login?enviado=1&email=${encodeURIComponent(email)}`);
}

// Entrar con el código de 6 dígitos del correo (no depende del navegador)
export async function verifyCode(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const token = String(formData.get("token") ?? "").replace(/\s/g, "");
  if (!email || !token) redirect("/login?error=codigo");

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "email",
  });

  if (error) {
    console.error("verifyOtp:", error.code, error.message);
    redirect(
      `/login?enviado=1&email=${encodeURIComponent(email)}&error=codigo`,
    );
  }
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
