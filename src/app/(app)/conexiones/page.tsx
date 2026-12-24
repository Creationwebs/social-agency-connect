import { getCurrentAgency } from "@/lib/agency";
import { createClient } from "@/lib/supabase/server";

const MESSAGES: Record<string, { text: string; ok?: boolean }> = {
  meta: { text: "Listo: se conectaron las páginas de Facebook e Instagram.", ok: true },
  meta_config: { text: "Falta configurar la app de Meta (META_APP_ID) en Vercel." },
  meta_cancelado: { text: "Se canceló la conexión con Meta." },
  meta_estado: { text: "La conexión expiró. Intenta de nuevo." },
  meta_sin_paginas: {
    text: "Meta no devolvió ninguna página. Al conectar, marca las páginas de este cliente.",
  },
  meta_error: { text: "Meta rechazó la conexión. Revisa la configuración de la app y vuelve a intentar." },
  cliente: { text: "No encontramos ese cliente." },
  youtube: { text: "Listo: se conectó el canal de YouTube.", ok: true },
  gbp: { text: "Listo: se conectó el perfil de Google Business.", ok: true },
  google_config: { text: "Falta configurar Google (GOOGLE_CLIENT_ID) en Vercel." },
  google_cancelado: { text: "Se canceló la conexión con Google." },
  google_estado: { text: "La conexión expiró. Intenta de nuevo." },
  google_error: { text: "Google rechazó la conexión. Revisa la configuración y vuelve a intentar." },
  youtube_sin_canal: { text: "Esa cuenta de Google no tiene canal de YouTube. Elige la cuenta del canal." },
  gbp_pendiente: {
    text: "Google todavía no aprueba el acceso a la API de Business Profile. Cuando llegue el correo de aprobación, vuelve a intentar.",
  },
  gbp_sin_perfil: { text: "Esa cuenta de Google no administra ningún perfil de empresa." },
};

const PLATFORM_LABEL: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
  google_business: "Google Business",
  tiktok: "TikTok",
};

const PENDING = [
  { name: "TikTok", note: "Espera la auditoría de TikTok" },
  { name: "Anuncios (Meta, Google, TikTok)", note: "Fase 5" },
];

export default async function ConnectionsPage({
  searchParams,
}: PageProps<"/conexiones">) {
  const params = await searchParams;
  const agency = await getCurrentAgency();
  const supabase = await createClient();

  const [{ data: clients }, { data: accounts }] = await Promise.all([
    supabase
      .from("clients")
      .select("id, name")
      .eq("agency_id", agency.agencyId)
      .order("name"),
    supabase
      .from("social_accounts")
      .select("id, client_id, platform, display_name, status")
      .eq("agency_id", agency.agencyId)
      .order("platform"),
  ]);

  const key =
    typeof params.ok === "string"
      ? params.ok
      : typeof params.error === "string"
        ? params.error
        : null;
  const message = key ? MESSAGES[key] : null;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold text-zinc-900">Conexiones</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Cada cuenta se conecta con el inicio de sesión oficial de la
        plataforma. Nunca se guardan contraseñas.
      </p>

      {message && (
        <p
          className={`mt-4 rounded-md p-3 text-sm ${
            message.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </p>
      )}

      <div className="mt-6 space-y-4">
        {(clients ?? []).length === 0 && (
          <p className="rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-500">
            Primero agrega un cliente en la sección Clientes.
          </p>
        )}
        {(clients ?? []).map((c) => {
          const own = (accounts ?? []).filter((a) => a.client_id === c.id);
          return (
            <section
              key={c.id}
              className="rounded-xl border border-zinc-200 bg-white p-4"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-medium text-zinc-900">{c.name}</h2>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={`/api/connect/meta/start?client=${c.id}`}
                  className="rounded-md bg-[#1877F2] px-3 py-1.5 text-sm font-medium text-white hover:opacity-90"
                >
                  Conectar Facebook e Instagram
                </a>
                <a
                  href={`/api/connect/google/start?client=${c.id}&product=youtube`}
                  className="rounded-md bg-[#FF0000] px-3 py-1.5 text-sm font-medium text-white hover:opacity-90"
                >
                  Conectar YouTube
                </a>
                <a
                  href={`/api/connect/google/start?client=${c.id}&product=gbp`}
                  className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
                >
                  Conectar Google Business
                </a>
              </div>
              {own.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {own.map((a) => (
                    <li
                      key={a.id}
                      className="rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-700"
                    >
                      {PLATFORM_LABEL[a.platform] ?? a.platform}:{" "}
                      {a.display_name}
                      {a.status !== "connected" && " (reconectar)"}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-zinc-500">
                  Sin cuentas conectadas.
                </p>
              )}
            </section>
          );
        })}
      </div>

      <h2 className="mt-10 text-sm font-medium text-zinc-500">Próximamente</h2>
      <ul className="mt-2 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
        {PENDING.map((p) => (
          <li key={p.name} className="flex items-center justify-between p-4">
            <p className="font-medium text-zinc-900">{p.name}</p>
            <p className="text-sm text-zinc-500">{p.note}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
