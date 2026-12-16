import Link from "next/link";
import { getCurrentAgency } from "@/lib/agency";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const agency = await getCurrentAgency();
  const supabase = await createClient();

  const count = async (table: string) => {
    const { count } = await supabase
      .from(table)
      .select("id", { count: "exact", head: true })
      .eq("agency_id", agency.agencyId);
    return count ?? 0;
  };

  const [clients, accounts, posts] = await Promise.all([
    count("clients"),
    count("social_accounts"),
    count("posts"),
  ]);

  const stats = [
    { label: "Clientes", value: clients, href: "/clientes" },
    { label: "Cuentas conectadas", value: accounts, href: "/conexiones" },
    { label: "Publicaciones", value: posts, href: "/calendario" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-zinc-900">Inicio</h1>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-xl border border-zinc-200 bg-white p-5 hover:border-zinc-400"
          >
            <p className="text-sm text-zinc-500">{s.label}</p>
            <p className="mt-1 text-3xl font-semibold text-zinc-900">
              {s.value}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
