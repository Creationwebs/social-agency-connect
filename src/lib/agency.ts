import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentAgency = {
  userEmail: string | undefined;
  agencyId: string;
  agencyName: string;
  role: string;
};

// Devuelve la agencia del usuario. Si no tiene, lo manda a crearla.
export const getCurrentAgency = cache(async (): Promise<CurrentAgency> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("agency_members")
    .select("role, agencies(id, name)")
    .eq("user_id", user.id)
    .order("created_at")
    .limit(1)
    .maybeSingle();

  const agency = data?.agencies as unknown as
    | { id: string; name: string }
    | null
    | undefined;
  if (!data || !agency) redirect("/onboarding");

  return {
    userEmail: user.email,
    agencyId: agency.id,
    agencyName: agency.name,
    role: data.role,
  };
});
