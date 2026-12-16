"use server";

import { revalidatePath } from "next/cache";
import { getCurrentAgency } from "@/lib/agency";
import { createClient } from "@/lib/supabase/server";

export async function addClient(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const website = String(formData.get("website") ?? "").trim() || null;
  if (!name) return;

  const agency = await getCurrentAgency();
  const supabase = await createClient();
  const { error } = await supabase
    .from("clients")
    .insert({ agency_id: agency.agencyId, name, website });
  if (error) throw new Error("No se pudo guardar el cliente");

  revalidatePath("/clientes");
}
