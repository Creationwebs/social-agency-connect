import { sendMagicLink, verifyCode } from "./actions";

const ERRORS: Record<string, string> = {
  email: "Escribe tu correo.",
  envio: "No pudimos enviar el correo. Intenta de nuevo.",
  limite:
    "Se alcanzó el límite de correos por hora. Espera un rato antes de pedir otro.",
  enlace: "El enlace expiró o ya se usó. Pide uno nuevo y ábrelo una sola vez.",
  navegador:
    "Abre el enlace en el mismo navegador donde lo pediste, o usa el código de 6 dígitos del correo.",
  codigo: "El código no es válido o expiró. Revisa el último correo.",
};

const inputClass =
  "w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900";
const buttonClass =
  "w-full rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-700";

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? ERRORS[params.error] : null;
  const sent = params.enviado === "1";
  const email = typeof params.email === "string" ? params.email : "";

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-6">
      <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-zinc-900">
          Social Agency Connect
        </h1>

        {sent ? (
          <>
            <p className="mt-1 text-sm text-zinc-500">
              Te enviamos un correo a {email || "tu dirección"}. Abre el enlace,
              o escribe aquí el código de 6 dígitos que trae.
            </p>
            <form action={verifyCode} className="mt-6 space-y-3">
              <input type="hidden" name="email" value={email} />
              <input
                name="token"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                placeholder="123456"
                className={`${inputClass} tracking-widest`}
              />
              <button type="submit" className={buttonClass}>
                Entrar con el código
              </button>
            </form>
            <a
              href="/login"
              className="mt-3 block text-center text-sm text-zinc-500 hover:underline"
            >
              Usar otro correo
            </a>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-zinc-500">
              Entra con tu correo. Te enviaremos un enlace y un código de acceso.
            </p>
            <form action={sendMagicLink} className="mt-6 space-y-3">
              <input
                name="email"
                type="email"
                required
                defaultValue={email}
                placeholder="tu@correo.com"
                className={inputClass}
              />
              <button type="submit" className={buttonClass}>
                Enviar acceso
              </button>
            </form>
          </>
        )}

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>
    </main>
  );
}
