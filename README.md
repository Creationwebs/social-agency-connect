# Social Agency Connect

Plataforma multicanal de Creationwebs para crear, programar y medir contenido
en Facebook, Instagram, Google Business Profile, YouTube y TikTok, y lanzar
campañas orgánicas y pagadas sincronizadas.

Stack: Next.js 16 (App Router), Supabase (Postgres, Auth, Storage) y Vercel.

## Estado: fase 1 (base)

- Inicio de sesión con enlace mágico por correo (Supabase Auth)
- Agencia y miembros con roles (owner, admin, editor, viewer)
- Clientes de la agencia
- Esquema de base de datos para cuentas sociales, medios, campañas y publicaciones
- Seguridad por agencia con RLS: nadie ve datos de otra agencia
- Pantallas de inicio, clientes y conexiones; calendario, campañas y reportes como próximas fases

## Puesta en marcha

1. Crea un proyecto en [Supabase](https://supabase.com).
2. En Supabase > SQL Editor, pega y ejecuta `los archivos de `supabase/migrations/`, en orden`.
3. En Supabase > Authentication > URL Configuration:
   - Site URL: la URL de Vercel (por ejemplo `https://social-agency-connect.vercel.app`)
   - Redirect URLs: agrega `https://TU-URL/auth/callback` y `http://localhost:3000/auth/callback`
4. Copia `.env.example` a `.env.local` y llena los valores de Supabase > Project Settings > API.
5. `npm install` y `npm run dev`.

## Despliegue en Vercel

Importa el repositorio en Vercel y agrega las mismas variables de entorno
(`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
`NEXT_PUBLIC_SITE_URL` con la URL de Vercel).

## Seguridad

- Las cuentas sociales se conectan con OAuth oficial; nunca se guardan contraseñas.
- Los tokens OAuth van en `social_account_tokens`, una tabla sin políticas RLS:
  solo el servidor con la service role key puede leerla, y los tokens se guardan cifrados.
