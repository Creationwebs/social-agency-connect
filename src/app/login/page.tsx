import { sendMagicLink } from "./actions";

const ERRORS: Record<string, string> = {
  email: "Escribe tu correo.",
  envio: "No pudimos enviar el enlace. Intenta de nuevo.",
  enlace: "El enlace expiró o ya se usó. Pide uno nuevo y ábrelo una sola vez.",
  navegador:
    "Abre el enlace en el mismo navegador donde lo pediste, o pide uno nuevo desde el navegador donde abres tu correo.",
};

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? ERRORS[params.error] : null;
  const sent = params.enviado === "1";

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-6">
      <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-zinc-900">
          Social Agency Connect
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Entra con tu correo. Te enviaremos un enlace de acceso.
        </p>

        {sent ? (
          <p className="mt-6 rounded-md bg-green-50 p-3 text-sm text-green-800">
            Listo. Revisa tu correo y abre el enlace para entrar.
          </p>
        ) : (
          <form action={sendMagicLink} className="mt-6 space-y-3">
            <input
              name="email"
              type="email"
              required
              placeholder="tu@correo.com"
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
            />
            <button
              type="submit"
              className="w-full rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-700"
            >
              Enviar enlace
            </button>
          </form>
        )}

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>
    </main>
  );
}
