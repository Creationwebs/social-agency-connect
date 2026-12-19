import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Política de privacidad" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Política de privacidad">
      <p>
        Social Agency Connect es una herramienta de Creationwebs LLC para
        administrar las redes sociales de nuestros clientes: crear y programar
        publicaciones y ver sus resultados.
      </p>
      <h2>Qué datos recopilamos</h2>
      <ul>
        <li>Tu correo electrónico, para que puedas iniciar sesión.</li>
        <li>
          Cuando conectas una cuenta de Facebook, Instagram, YouTube, Google
          Business Profile o TikTok: el identificador y nombre de la página o
          cuenta, y un token de acceso que esa plataforma nos entrega.
        </li>
        <li>
          El contenido que subes o creas en la plataforma (textos, imágenes y
          videos) y las métricas de tus publicaciones.
        </li>
      </ul>
      <h2>Para qué los usamos</h2>
      <p>
        Solo para publicar el contenido que tú programas, leer las métricas de
        esas cuentas y mostrarte reportes. No vendemos ni compartimos tus datos
        con terceros para publicidad.
      </p>
      <h2>Cómo los protegemos</h2>
      <p>
        Los tokens de acceso se guardan cifrados y solo nuestro servidor puede
        leerlos. Nunca pedimos ni guardamos tus contraseñas de redes sociales.
        Los datos se alojan en Supabase y Vercel, en Estados Unidos.
      </p>
      <h2>Tus derechos</h2>
      <p>
        Puedes desconectar una cuenta en cualquier momento desde la plataforma
        o desde la configuración de la red social. Para pedir que borremos tus
        datos, sigue los pasos de{" "}
        <a className="underline" href="/eliminar-datos">
          eliminación de datos
        </a>
        .
      </p>
      <h2>Contacto</h2>
      <p>Creationwebs LLC · info@creationwebs.com</p>
    </LegalPage>
  );
}
