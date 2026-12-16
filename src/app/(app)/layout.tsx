import { Suspense } from "react";
import { Nav } from "@/components/nav";
import { getCurrentAgency } from "@/lib/agency";
import { signOut } from "../login/actions";

// La sesión se lee en cada petición, así que va detrás de <Suspense>;
// el resto del menú se prerenderiza y carga al instante.
async function AgencyName() {
  const agency = await getCurrentAgency();
  return (
    <p className="mb-6 px-3 font-semibold text-zinc-900">{agency.agencyName}</p>
  );
}

async function UserEmail() {
  const agency = await getCurrentAgency();
  return <p className="truncate text-xs text-zinc-500">{agency.userEmail}</p>;
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen bg-zinc-50">
      <aside className="flex w-60 flex-col justify-between border-r border-zinc-200 bg-white p-4">
        <div>
          <p className="px-3 text-xs uppercase tracking-wide text-zinc-400">
            Agencia
          </p>
          <Suspense fallback={<p className="mb-6 h-6 px-3" />}>
            <AgencyName />
          </Suspense>
          <Nav />
        </div>
        <form action={signOut} className="px-3">
          <Suspense fallback={null}>
            <UserEmail />
          </Suspense>
          <button className="mt-1 text-sm text-zinc-700 hover:underline">
            Cerrar sesión
          </button>
        </form>
      </aside>
      <main className="flex-1 p-8">
        <Suspense fallback={<p className="text-sm text-zinc-500">Cargando…</p>}>
          {children}
        </Suspense>
      </main>
    </div>
  );
}
