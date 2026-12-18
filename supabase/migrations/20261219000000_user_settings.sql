-- Per-account playback and appearance preferences.
create table if not exists public.ap_user_settings (
  user_id text primary key,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.ap_user_settings enable row level security;
grant select, insert, update on public.ap_user_settings to anon, authenticated;

drop policy if exists ap_user_settings_owner_select on public.ap_user_settings;
create policy ap_user_settings_owner_select on public.ap_user_settings
  for select to anon, authenticated
  using (user_id = public.ap_playback_request_user_id());
drop policy if exists ap_user_settings_owner_insert on public.ap_user_settings;
create policy ap_user_settings_owner_insert on public.ap_user_settings
  for insert to anon, authenticated
  with check (user_id = public.ap_playback_request_user_id());
drop policy if exists ap_user_settings_owner_update on public.ap_user_settings;
create policy ap_user_settings_owner_update on public.ap_user_settings
  for update to anon, authenticated
  using (user_id = public.ap_playback_request_user_id())
  with check (user_id = public.ap_playback_request_user_id());

create or replace function public.ap_get_user_settings(p_token text)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id text;
  v_settings jsonb;
begin
  v_user_id := app_private.ap_resolve_playback_user(p_token);
  select s.settings into v_settings
    from public.ap_user_settings s
    where s.user_id = v_user_id;
  return v_settings;
end;
$$;

create or replace function public.ap_save_user_settings(p_token text, p_settings jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id text;
  v_settings jsonb;
begin
  v_user_id := app_private.ap_resolve_playback_user(p_token);
  if pg_catalog.jsonb_typeof(p_settings) <> 'object' then
    raise exception 'Settings must be a JSON object';
  end if;

  v_settings := p_settings;
  -- Validate the persisted accent against the finite client palette.
  if v_settings ? 'accentColor'
    and v_settings->>'accentColor' not in ('red','violet','indigo','rose','cyan','emerald','amber','blue','lime') then
    raise exception 'Unsupported accent colour';
  end if;
  insert into public.ap_user_settings(user_id, settings, updated_at)
    values (v_user_id, v_settings, pg_catalog.now())
  on conflict (user_id) do update
    set settings = excluded.settings, updated_at = excluded.updated_at;
  return v_settings;
end;
$$;

grant execute on function public.ap_get_user_settings(text) to anon, authenticated;
grant execute on function public.ap_save_user_settings(text, jsonb) to anon, authenticated;
