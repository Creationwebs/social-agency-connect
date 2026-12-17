-- Las funciones security definer solo las usan usuarios con sesión.
-- Postgres da EXECUTE a PUBLIC por defecto, así que se quita a PUBLIC y anon.
revoke execute on function public.create_agency(text) from public, anon;
revoke execute on function public.is_agency_member(uuid) from public, anon;
revoke execute on function public.is_agency_admin(uuid) from public, anon;

grant execute on function public.create_agency(text) to authenticated;
grant execute on function public.is_agency_member(uuid) to authenticated;
grant execute on function public.is_agency_admin(uuid) to authenticated;
