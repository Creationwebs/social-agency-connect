import { createAgency } from "./actions";

export default async function OnboardingPage({
  searchParams,
}: PageProps<"/onboarding">) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-6">
      <form
        action={createAgency}
        className="w-full max-w-sm space-y-3 rounded-xl border border-zinc-200 bg-white p-8 shadow-sm"
      >
        <h1 className="text-xl font-semibold text-zinc-900">Crea tu agencia</h1>
        <p className="text-sm text-zinc-500">
          Tus clientes, cuentas y campañas quedarán dentro de esta agencia.
        </p>
        <input
          name="name"
          required
          defaultValue="Creationwebs"
          className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
        />
        <button className="w-full rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-700">
          Continuar
        </button>
        {error && (
          <p className="text-sm text-red-600">
            No pudimos crear la agencia. Intenta de nuevo.
          </p>
        )}
      </form>
    </main>
  );
}
