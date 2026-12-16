import { getCurrentAgency } from "@/lib/agency";
import { createClient } from "@/lib/supabase/server";
import { addClient } from "./actions";

export default async function ClientsPage() {
  const agency = await getCurrentAgency();
  const supabase = await createClient();
  const { data: clients } = await supabase
    .from("clients")
    .select("id, name, website, created_at")
    .eq("agency_id", agency.agencyId)
    .order("name");

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold text-zinc-900">Clientes</h1>

      <form
        action={addClient}
        className="mt-6 flex flex-wrap gap-2 rounded-xl border border-zinc-200 bg-white p-4"
      >
        <input
          name="name"
          required
          placeholder="Nombre del cliente"
          className="min-w-48 flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
        />
        <input
          name="website"
          type="url"
          placeholder="https://sitio.com"
          className="min-w-48 flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
        />
        <button className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700">
          Agregar
        </button>
      </form>

      <ul className="mt-6 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
        {(clients ?? []).length === 0 && (
          <li className="p-4 text-sm text-zinc-500">
            Todavía no hay clientes. Agrega el primero arriba.
          </li>
        )}
        {(clients ?? []).map((c) => (
          <li key={c.id} className="flex items-center justify-between p-4">
            <span className="font-medium text-zinc-900">{c.name}</span>
            {c.website && (
              <a
                href={c.website}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-zinc-500 hover:underline"
              >
                {c.website.replace(/^https?:\/\//, "")}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
