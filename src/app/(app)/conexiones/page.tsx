const PLATFORMS = [
  { name: "Facebook e Instagram", note: "Fase 1: conexión con Meta" },
  { name: "YouTube", note: "Fase 1: conexión con Google" },
  { name: "Google Business Profile", note: "Espera la aprobación de Google" },
  { name: "TikTok", note: "Espera la auditoría de TikTok" },
  { name: "Meta Ads y Google Ads", note: "Fase 5: anuncios pagados" },
  { name: "TikTok Ads", note: "Fase 5: requiere cuenta de anuncios" },
];

export default function ConnectionsPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold text-zinc-900">Conexiones</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Cada cuenta se conecta con el inicio de sesión oficial de la
        plataforma. Nunca se guardan contraseñas.
      </p>
      <ul className="mt-6 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
        {PLATFORMS.map((p) => (
          <li key={p.name} className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium text-zinc-900">{p.name}</p>
              <p className="text-sm text-zinc-500">{p.note}</p>
            </div>
            <button
              disabled
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-400"
            >
              Conectar
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
