-- Playback progress and per-session viewing history for Absolute Padam.
-- The app uses its existing username/password RPC session token rather than
-- Supabase Auth JWTs, so every RPC resolves that token before setting the
-- request-local RLS subject and touching either table.

create schema if not exists app_private;
grant usage on schema app_private to anon, authenticated;

create table if not exists public.ap_playback_progress (
  user_id text not null,
  playback_key text not null,
  media_type text not null check (media_type in ('movie', 'tv')),
  media_id text not null,
  title text not null,
  poster_path text not null default '',
  backdrop_path text not null default '',
  season_number integer,
  episode_id text,
  episode_number integer,
  episode_title text not null default '',
  current_time_seconds double precision not null default 0 check (current_time_seconds >= 0),
  duration_seconds double precision check (duration_seconds is null or duration_seconds >= 0),
  completion_status boolean not null default false,
  player_name text not null default '',
  last_watched_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, playback_key),
  check (
    (media_type = 'movie' and season_number is null and episode_id is null and episode_number is null)
    or
    (media_type = 'tv' and season_number is not null and season_number >= 0
      and episode_id is not null and episode_number is not null and episode_number > 0)
  )
);

create table if not exists public.ap_viewing_sessions (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  user_id text not null,
  playback_key text not null,
  media_type text not null check (media_type in ('movie', 'tv')),
  media_id text not null,
  title text not null,
  poster_path text not null default '',
  season_number integer,
  episode_id text,
  episode_number integer,
  episode_title text not null default '',
  player_name text not null default '',
  current_time_seconds double precision not null default 0 check (current_time_seconds >= 0),
  completion_status boolean not null default false,
  started_at timestamptz not null default now(),
  last_watched_at timestamptz not null default now(),
  ended_at timestamptz,
  check (
    (media_type = 'movie' and season_number is null and episode_id is null and episode_number is null)
    or
    (media_type = 'tv' and season_number is not null and season_number >= 0
      and episode_id is not null and episode_number is not null and episode_number > 0)
  )
);

alter table public.ap_playback_progress enable row level security;
alter table public.ap_viewing_sessions enable row level security;

create or replace function public.ap_playback_request_user_id()
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select nullif(pg_catalog.current_setting('request.jwt.claim.sub', true), '')
$$;

drop policy if exists ap_playback_progress_owner_select on public.ap_playback_progress;
create policy ap_playback_progress_owner_select
  on public.ap_playback_progress for select to anon, authenticated
  using (user_id = public.ap_playback_request_user_id());

drop policy if exists ap_playback_progress_owner_insert on public.ap_playback_progress;
create policy ap_playback_progress_owner_insert
  on public.ap_playback_progress for insert to anon, authenticated
  with check (user_id = public.ap_playback_request_user_id());

drop policy if exists ap_playback_progress_owner_update on public.ap_playback_progress;
create policy ap_playback_progress_owner_update
  on public.ap_playback_progress for update to anon, authenticated
  using (user_id = public.ap_playback_request_user_id())
  with check (user_id = public.ap_playback_request_user_id());

drop policy if exists ap_viewing_sessions_owner_select on public.ap_viewing_sessions;
create policy ap_viewing_sessions_owner_select
  on public.ap_viewing_sessions for select to anon, authenticated
  using (user_id = public.ap_playback_request_user_id());

drop policy if exists ap_viewing_sessions_owner_insert on public.ap_viewing_sessions;
create policy ap_viewing_sessions_owner_insert
  on public.ap_viewing_sessions for insert to anon, authenticated
  with check (user_id = public.ap_playback_request_user_id());

drop policy if exists ap_viewing_sessions_owner_update on public.ap_viewing_sessions;
create policy ap_viewing_sessions_owner_update
  on public.ap_viewing_sessions for update to anon, authenticated
  using (user_id = public.ap_playback_request_user_id())
  with check (user_id = public.ap_playback_request_user_id());

grant select, insert, update on public.ap_playback_progress to anon, authenticated;
grant select, insert, update on public.ap_viewing_sessions to anon, authenticated;
grant execute on function public.ap_playback_request_user_id() to anon, authenticated;

create or replace function app_private.ap_resolve_playback_user(p_token text)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_me jsonb;
  v_user_id text;
begin
  if coalesce(p_token, '') = '' then
    raise exception 'Sign in required' using errcode = '28000';
  end if;

  select public.ap_get_me(p_token)::jsonb into v_me;
  v_user_id := nullif(v_me #>> '{user,id}', '');
  if v_user_id is null then
    raise exception 'Invalid session' using errcode = '28000';
  end if;

  perform pg_catalog.set_config('request.jwt.claim.sub', v_user_id, true);
  return v_user_id;
end;
$$;

grant execute on function app_private.ap_resolve_playback_user(text) to anon, authenticated;

create or replace function public.ap_upsert_playback_progress(p_token text, p_entry jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id text;
  v_media_type text;
  v_media_id text;
  v_playback_key text;
  v_title text;
  v_season integer;
  v_episode_id text;
  v_episode integer;
  v_current double precision;
  v_duration double precision;
  v_completed boolean;
begin
  v_user_id := app_private.ap_resolve_playback_user(p_token);
  v_media_type := p_entry->>'media_type';
  v_media_id := nullif(p_entry->>'media_id', '');
  v_title := nullif(p_entry->>'title', '');
  v_season := nullif(p_entry->>'season_number', '')::integer;
  v_episode_id := nullif(p_entry->>'episode_id', '');
  v_episode := nullif(p_entry->>'episode_number', '')::integer;
  v_current := greatest(0, least(coalesce(nullif(p_entry->>'current_time_seconds', '')::double precision, 0), 31536000));
  v_duration := case
    when nullif(p_entry->>'duration_seconds', '') is null then null
    else greatest(0, least((p_entry->>'duration_seconds')::double precision, 31536000))
  end;
  v_completed := coalesce((p_entry->>'completion_status')::boolean, false);

  if v_media_type not in ('movie', 'tv') or v_media_id is null or v_title is null then
    raise exception 'Invalid playback metadata' using errcode = '22023';
  end if;
  if v_media_type = 'tv' and (v_season is null or v_episode_id is null or v_episode is null or v_episode < 1) then
    raise exception 'TV playback requires season and episode metadata' using errcode = '22023';
  end if;

  v_playback_key := case
    when v_media_type = 'movie' then 'movie:' || v_media_id
    else 'tv:' || v_media_id || ':' || v_season || ':' || v_episode
  end;

  insert into public.ap_playback_progress (
    user_id, playback_key, media_type, media_id, title, poster_path, backdrop_path,
    season_number, episode_id, episode_number, episode_title, current_time_seconds,
    duration_seconds, completion_status, player_name, last_watched_at, updated_at
  ) values (
    v_user_id, v_playback_key, v_media_type, v_media_id, v_title,
    coalesce(p_entry->>'poster_path', ''), coalesce(p_entry->>'backdrop_path', ''),
    v_season, v_episode_id, v_episode, coalesce(p_entry->>'episode_title', ''),
    v_current, v_duration, v_completed, coalesce(p_entry->>'player_name', ''), now(), now()
  )
  on conflict (user_id, playback_key) do update set
    media_type = excluded.media_type,
    media_id = excluded.media_id,
    title = excluded.title,
    poster_path = excluded.poster_path,
    backdrop_path = excluded.backdrop_path,
    season_number = excluded.season_number,
    episode_id = excluded.episode_id,
    episode_number = excluded.episode_number,
    episode_title = excluded.episode_title,
    current_time_seconds = excluded.current_time_seconds,
    duration_seconds = excluded.duration_seconds,
    completion_status = excluded.completion_status,
    player_name = excluded.player_name,
    last_watched_at = now(),
    updated_at = now();

  return pg_catalog.jsonb_build_object('ok', true, 'playback_key', v_playback_key);
end;
$$;

create or replace function public.ap_get_playback_progress(p_token text)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id text;
  v_rows jsonb;
begin
  v_user_id := app_private.ap_resolve_playback_user(p_token);
  select coalesce(
    pg_catalog.jsonb_agg(pg_catalog.to_jsonb(p) - 'user_id' order by p.updated_at desc),
    '[]'::jsonb
  ) into v_rows
  from public.ap_playback_progress p
  where p.user_id = v_user_id;
  return v_rows;
end;
$$;

create or replace function public.ap_start_viewing_session(p_token text, p_entry jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id text;
  v_media_type text;
  v_media_id text;
  v_season integer;
  v_episode_id text;
  v_episode integer;
  v_playback_key text;
  v_session_id uuid;
begin
  v_user_id := app_private.ap_resolve_playback_user(p_token);
  v_media_type := p_entry->>'media_type';
  v_media_id := nullif(p_entry->>'media_id', '');
  v_season := nullif(p_entry->>'season_number', '')::integer;
  v_episode_id := nullif(p_entry->>'episode_id', '');
  v_episode := nullif(p_entry->>'episode_number', '')::integer;
  if v_media_type not in ('movie', 'tv') or v_media_id is null or nullif(p_entry->>'title', '') is null then
    raise exception 'Invalid viewing metadata' using errcode = '22023';
  end if;
  if v_media_type = 'tv' and (v_season is null or v_episode_id is null or v_episode is null or v_episode < 1) then
    raise exception 'TV viewing requires season and episode metadata' using errcode = '22023';
  end if;
  v_playback_key := case
    when v_media_type = 'movie' then 'movie:' || v_media_id
    else 'tv:' || v_media_id || ':' || v_season || ':' || v_episode
  end;

  insert into public.ap_viewing_sessions (
    user_id, playback_key, media_type, media_id, title, poster_path,
    season_number, episode_id, episode_number, episode_title, player_name
  ) values (
    v_user_id, v_playback_key, v_media_type, v_media_id, p_entry->>'title',
    coalesce(p_entry->>'poster_path', ''), v_season, v_episode_id, v_episode,
    coalesce(p_entry->>'episode_title', ''), coalesce(p_entry->>'player_name', '')
  ) returning id into v_session_id;

  return pg_catalog.jsonb_build_object('id', v_session_id);
end;
$$;

create or replace function public.ap_update_viewing_session(
  p_token text,
  p_session_id uuid,
  p_current_time_seconds double precision,
  p_completion_status boolean default false
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id text;
begin
  v_user_id := app_private.ap_resolve_playback_user(p_token);
  update public.ap_viewing_sessions
  set current_time_seconds = greatest(0, least(coalesce(p_current_time_seconds, 0), 31536000)),
      completion_status = coalesce(p_completion_status, false),
      last_watched_at = now(),
      ended_at = case when coalesce(p_completion_status, false) then now() else ended_at end
  where id = p_session_id and user_id = v_user_id;
  return pg_catalog.jsonb_build_object('ok', found);
end;
$$;

create or replace function public.ap_get_viewing_sessions(p_token text)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id text;
  v_rows jsonb;
begin
  v_user_id := app_private.ap_resolve_playback_user(p_token);
  select coalesce(
    pg_catalog.jsonb_agg(pg_catalog.to_jsonb(s) - 'user_id' order by s.started_at desc),
    '[]'::jsonb
  ) into v_rows
  from (
    select * from public.ap_viewing_sessions
    where user_id = v_user_id
    order by started_at desc
    limit 200
  ) s;
  return v_rows;
end;
$$;

grant execute on function public.ap_upsert_playback_progress(text, jsonb) to anon, authenticated;
grant execute on function public.ap_get_playback_progress(text) to anon, authenticated;
grant execute on function public.ap_start_viewing_session(text, jsonb) to anon, authenticated;
grant execute on function public.ap_update_viewing_session(text, uuid, double precision, boolean) to anon, authenticated;
grant execute on function public.ap_get_viewing_sessions(text) to anon, authenticated;
