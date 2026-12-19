import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Eliminación de datos" };

export default function DataDeletionPage() {
  return (
    <LegalPage title="Eliminación de datos">
      <p>Para borrar los datos que Social Agency Connect guarda sobre ti:</p>
      <ul>
        <li>
          Escribe a info@creationwebs.com desde el correo con el que entras a la
          plataforma, con el asunto &quot;Eliminar mis datos&quot;.
        </li>
        <li>
          Borraremos tu usuario, las cuentas conectadas, sus tokens y el
          contenido asociado en un plazo máximo de 30 días, y te confirmaremos
          por correo.
        </li>
      </ul>
      <p>
        También puedes quitar el acceso de inmediato desde Facebook en
        Configuración &gt; Integraciones comerciales, o desde la cuenta de Google
        o TikTok correspondiente.
      </p>
    </LegalPage>
  );
}
