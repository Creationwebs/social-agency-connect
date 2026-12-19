import { createClient } from "@supabase/supabase-js";

// Cliente con la secret key: salta RLS. Solo para el servidor,
// y solo para la tabla de tokens. Nunca lo importes en un componente cliente.
export function createAdminClient() {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) throw new Error("SUPABASE_SECRET_KEY no está configurada");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
