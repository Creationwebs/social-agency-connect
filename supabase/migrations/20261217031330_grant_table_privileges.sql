-- El Data API no da permisos automáticos sobre tablas nuevas: se dan aquí.
-- RLS sigue decidiendo qué filas ve cada usuario.
grant usage on schema public to authenticated;

grant select, insert, update, delete on
  public.agencies,
  public.agency_members,
  public.clients,
  public.social_accounts,
  public.media_assets,
  public.campaigns,
  public.posts,
  public.post_targets
to authenticated;

-- Los tokens OAuth solo los lee el servidor con la service role key.
revoke all on public.social_account_tokens from anon, authenticated;
grant all on public.social_account_tokens to service_role;
