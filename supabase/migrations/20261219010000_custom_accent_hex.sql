-- Allow any valid 6-digit hex color (#rrggbb) for accentColor in ap_save_user_settings.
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
  if v_settings ? 'accentColor'
    and v_settings->>'accentColor' !~ '^#[0-9a-fA-F]{6}$'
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
