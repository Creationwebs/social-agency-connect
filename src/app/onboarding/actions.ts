"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createAgency(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) redirect("/onboarding?error=1");

  const supabase = await createClient();

  // Si ya pertenece a una agencia, no crear otra (evita duplicados por doble clic)
  const { data: existing } = await supabase
    .from("agency_members")
    .select("agency_id")
    .limit(1)
    .maybeSingle();
  if (existing) redirect("/");

  const { error } = await supabase.rpc("create_agency", { agency_name: name });
  if (error) {
    console.error("create_agency:", error.code, error.message);
    redirect("/onboarding?error=1");
  }

  redirect("/");
}
