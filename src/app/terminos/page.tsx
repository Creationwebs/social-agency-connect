import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Términos del servicio" };

export default function TermsPage() {
  return (
    <LegalPage title="Términos del servicio">
      <p>
        Al usar Social Agency Connect aceptas estos términos. El servicio lo
        ofrece Creationwebs LLC.
      </p>
      <h2>Uso del servicio</h2>
      <ul>
        <li>
          Solo conecta cuentas que te pertenecen o que tienes autorización para
          administrar.
        </li>
        <li>
          Eres responsable del contenido que publicas y de cumplir las normas
          de cada red social.
        </li>
        <li>
          No uses la plataforma para enviar spam, contenido ilegal o engañoso.
        </li>
      </ul>
      <h2>Disponibilidad</h2>
      <p>
        Hacemos lo posible por mantener el servicio funcionando, pero dependemos
        de las APIs de Meta, Google y TikTok, que pueden cambiar o fallar.
      </p>
      <h2>Cancelación</h2>
      <p>
        Puedes dejar de usar el servicio y desconectar tus cuentas cuando
        quieras. Podemos suspender cuentas que incumplan estos términos.
      </p>
      <h2>Contacto</h2>
      <p>Creationwebs LLC · info@creationwebs.com</p>
    </LegalPage>
  );
}
