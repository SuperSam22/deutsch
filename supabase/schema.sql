-- Таблиці тренажера. Supabase → SQL Editor → New query → вставити все → Run.
-- Файл можна запускати повторно: наявні дані не зникнуть.

create table if not exists public.progress (
  user_id     uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  item_id     text        not null check (char_length(item_id) between 1 and 80),
  box         smallint    not null check (box between 1 and 5),
  due         date        not null,
  started     date        not null,
  last        date        not null,
  right_count integer     not null default 0 check (right_count >= 0),
  wrong_count integer     not null default 0 check (wrong_count >= 0),
  missed      boolean     not null default false,
  updated_at  timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.custom_items (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id         text        not null check (char_length(id) between 1 and 80),
  kind       text        not null check (kind in ('verb', 'word')),
  data       jsonb       not null check (octet_length(data::text) <= 10000),
  deleted    boolean     not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.settings (
  user_id    uuid        primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb       not null check (octet_length(data::text) <= 2000),
  updated_at timestamptz not null default now()
);

-- Пристрій, що довго був офлайн, не може затерти новіший запис старішим.
create or replace function public.keep_newer()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Годинник пристрою може поспішати: час із майбутнього обрізаємо.
  new.updated_at := least(new.updated_at, now());
  if tg_op = 'UPDATE' and new.updated_at < old.updated_at then
    return null;  -- пропустити цей рядок
  end if;
  return new;
end;
$$;

drop trigger if exists keep_newer on public.progress;
create trigger keep_newer before insert or update on public.progress
  for each row execute function public.keep_newer();

drop trigger if exists keep_newer on public.custom_items;
create trigger keep_newer before insert or update on public.custom_items
  for each row execute function public.keep_newer();

drop trigger if exists keep_newer on public.settings;
create trigger keep_newer before insert or update on public.settings
  for each row execute function public.keep_newer();

-- Row Level Security: кожен бачить і змінює лише свої рядки.
alter table public.progress     enable row level security;
alter table public.custom_items enable row level security;
alter table public.settings     enable row level security;

drop policy if exists "own rows" on public.progress;
create policy "own rows" on public.progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own rows" on public.custom_items;
create policy "own rows" on public.custom_items for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own rows" on public.settings;
create policy "own rows" on public.settings for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Доступ до таблиць мають лише ті, хто увійшов.
revoke all on public.progress, public.custom_items, public.settings from anon, authenticated;
grant select, insert, update, delete on public.progress, public.custom_items, public.settings to authenticated;

-- Перевірка: у всіх трьох рядках rls_enabled має бути true.
select relname as table_name, relrowsecurity as rls_enabled
from pg_class
where oid in ('public.progress'::regclass, 'public.custom_items'::regclass, 'public.settings'::regclass);
