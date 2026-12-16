"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createAgency(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) redirect("/onboarding?error=1");

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_agency", { agency_name: name });
  if (error) redirect("/onboarding?error=1");

  redirect("/");
}
