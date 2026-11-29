-- Volna — схема базы данных Supabase (Postgres)
-- Выполните целиком в Supabase → SQL Editor → New query → Run.

create extension if not exists pgcrypto;

-- ПРОФИЛИ ------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  tg_id         bigint unique,
  username      text unique check (username ~ '^[a-zA-Z][a-zA-Z0-9_]{3,31}$'),
  name          text not null default 'Пользователь',
  bio           text default '',
  color         text not null default '#6750A4',
  coins         integer not null default 0 check (coins >= 0),
  premium_until timestamptz,
  badges        text[] not null default '{}',
  last_seen     timestamptz default now(),
  created_at    timestamptz default now()
);

-- Значки, которые может выдавать владелец (форма = фигура Material 3)
create table if not exists public.badge_types (
  id    text primary key,
  title text not null,
  shape text not null,   -- cookie | flower | sunny | clover | pill | gem | heart | burst
  color text not null
);
insert into public.badge_types(id,title,shape,color) values
  ('dev','Разработчик','cookie','#6750A4'),
  ('friend','Друг','heart','#E46962'),
  ('verified','Подтверждён','sunny','#3C8DDE'),
  ('mod','Модератор','clover','#2E7D5B'),
  ('early','Ранний доступ','gem','#B3541E'),
  ('vip','VIP','burst','#B4306B')
on conflict (id) do nothing;

-- ЧАТЫ ----------------------------------------------------------------------
create table if not exists public.chats (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null default 'private' check (kind in ('private','group','channel','saved')),
  title      text,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

create table if not exists public.chat_members (
  chat_id   uuid references public.chats(id) on delete cascade,
  user_id   uuid references public.profiles(id) on delete cascade,
  role      text not null default 'member',
  last_read timestamptz default now(),
  muted     boolean default false,
  pinned    boolean default false,
  primary key (chat_id, user_id)
);

create table if not exists public.messages (
  id         bigint generated always as identity primary key,
  chat_id    uuid not null references public.chats(id) on delete cascade,
  sender_id  uuid not null references public.profiles(id),
  kind       text not null default 'text' check (kind in ('text','sticker','gift','call','system')),
  body       text,
  payload    jsonb default '{}',
  reply_to   bigint references public.messages(id),
  created_at timestamptz default now(),
  edited_at  timestamptz
);
create index if not exists messages_chat_idx on public.messages(chat_id, id desc);

-- ПОДАРКИ -------------------------------------------------------------------
create table if not exists public.gift_types (
  id     text primary key,
  title  text not null,
  price  integer not null check (price > 0),
  file   text not null
);
insert into public.gift_types(id,title,price,file) values
  ('bear','Мишка',150,'assets/gifts/bear.json'),
  ('dog','Пёсик',250,'assets/gifts/dog.json'),
  ('pepe','Лягушонок',400,'assets/gifts/pepe.json'),
  ('funko','Фигурка',600,'assets/gifts/funko.json')
on conflict (id) do nothing;

create table if not exists public.gifts (
  id        bigint generated always as identity primary key,
  gift_id   text references public.gift_types(id),
  from_id   uuid references public.profiles(id),
  to_id     uuid references public.profiles(id),
  note      text,
  created_at timestamptz default now()
);

-- ВХОД ЧЕРЕЗ TELEGRAM (служебная, клиенту недоступна) -----------------------
create table if not exists public.login_codes (
  nonce      text primary key,
  tg_id      bigint,
  tg_name    text,
  tg_username text,
  code_hash  text,
  attempts   int default 0,
  expires_at timestamptz not null default now() + interval '10 minutes'
);

-- Журнал выдачи монет/значков (для владельца)
create table if not exists public.admin_log (
  id bigint generated always as identity primary key,
  action text, target uuid, amount int, note text, created_at timestamptz default now()
);

-- RLS -----------------------------------------------------------------------
alter table public.profiles     enable row level security;
alter table public.chats        enable row level security;
alter table public.chat_members enable row level security;
alter table public.messages     enable row level security;
alter table public.gifts        enable row level security;
alter table public.gift_types   enable row level security;
alter table public.badge_types  enable row level security;
alter table public.login_codes  enable row level security;
alter table public.admin_log    enable row level security;

create or replace function public.is_member(c uuid) returns boolean
language sql security definer stable set search_path=public as $$
  select exists(select 1 from chat_members where chat_id=c and user_id=auth.uid());
$$;

drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated using (true);
-- Свой профиль можно менять, но не монеты/премиум/значки (это делают только функции ниже)
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated;
grant update (username, name, bio, color, last_seen) on public.profiles to authenticated;

drop policy if exists "types read" on public.gift_types;
create policy "types read" on public.gift_types for select using (true);
drop policy if exists "badges read" on public.badge_types;
create policy "badges read" on public.badge_types for select using (true);

drop policy if exists "chats read" on public.chats;
create policy "chats read" on public.chats for select to authenticated using (public.is_member(id));
drop policy if exists "members read" on public.chat_members;
create policy "members read" on public.chat_members for select to authenticated using (public.is_member(chat_id));
drop policy if exists "members update own" on public.chat_members;
create policy "members update own" on public.chat_members for update to authenticated using (user_id = auth.uid());

drop policy if exists "messages read" on public.messages;
create policy "messages read" on public.messages for select to authenticated using (public.is_member(chat_id));
drop policy if exists "messages send" on public.messages;
create policy "messages send" on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.is_member(chat_id) and kind in ('text','sticker','call'));
drop policy if exists "messages edit own" on public.messages;
create policy "messages edit own" on public.messages for update to authenticated using (sender_id = auth.uid());
drop policy if exists "messages delete own" on public.messages;
create policy "messages delete own" on public.messages for delete to authenticated using (sender_id = auth.uid());

drop policy if exists "gifts read" on public.gifts;
create policy "gifts read" on public.gifts for select to authenticated using (true);

-- ФУНКЦИИ -------------------------------------------------------------------
-- Открыть (или создать) личный чат с пользователем
create or replace function public.open_private(other uuid) returns uuid
language plpgsql security definer set search_path=public as $$
declare c uuid;
begin
  if other = auth.uid() then
    select cm.chat_id into c from chat_members cm join chats ch on ch.id=cm.chat_id
      where cm.user_id=auth.uid() and ch.kind='saved' limit 1;
    if c is null then
      insert into chats(kind,title,created_by) values('saved','Избранное',auth.uid()) returning id into c;
      insert into chat_members(chat_id,user_id) values(c,auth.uid());
    end if;
    return c;
  end if;
  select a.chat_id into c from chat_members a
    join chat_members b on a.chat_id=b.chat_id
    join chats ch on ch.id=a.chat_id
   where a.user_id=auth.uid() and b.user_id=other and ch.kind='private' limit 1;
  if c is null then
    insert into chats(kind,created_by) values('private',auth.uid()) returning id into c;
    insert into chat_members(chat_id,user_id) values(c,auth.uid()),(c,other);
  end if;
  return c;
end $$;

-- Создать группу
create or replace function public.create_group(t text, members uuid[]) returns uuid
language plpgsql security definer set search_path=public as $$
declare c uuid; m uuid;
begin
  insert into chats(kind,title,created_by) values('group',left(t,64),auth.uid()) returning id into c;
  insert into chat_members(chat_id,user_id,role) values(c,auth.uid(),'owner');
  foreach m in array coalesce(members,'{}') loop
    insert into chat_members(chat_id,user_id) values(c,m) on conflict do nothing;
  end loop;
  insert into messages(chat_id,sender_id,kind,body) values(c,auth.uid(),'system','Группа создана');
  return c;
end $$;

-- Отправить подарок: списывает монеты атомарно
create or replace function public.send_gift(chat uuid, gift text, note text default null) returns bigint
language plpgsql security definer set search_path=public as $$
declare p int; other uuid; mid bigint;
begin
  if not is_member(chat) then raise exception 'not a member'; end if;
  select price into p from gift_types where id=gift;
  if p is null then raise exception 'no such gift'; end if;
  update profiles set coins = coins - p where id=auth.uid() and coins >= p;
  if not found then raise exception 'not enough coins'; end if;
  select user_id into other from chat_members where chat_id=chat and user_id<>auth.uid() limit 1;
  insert into gifts(gift_id,from_id,to_id,note) values(gift,auth.uid(),other,left(note,120));
  insert into messages(chat_id,sender_id,kind,body,payload)
    values(chat,auth.uid(),'gift',left(note,120),jsonb_build_object('gift',gift,'price',p))
    returning id into mid;
  return mid;
end $$;

-- Продлить Volna Premium за монеты (300 монет = 30 дней)
create or replace function public.buy_premium() returns timestamptz
language plpgsql security definer set search_path=public as $$
declare u timestamptz;
begin
  update profiles set coins = coins - 300,
    premium_until = greatest(coalesce(premium_until, now()), now()) + interval '30 days'
   where id=auth.uid() and coins >= 300 returning premium_until into u;
  if u is null then raise exception 'not enough coins'; end if;
  return u;
end $$;

-- Новый пользователь: профиль, 7 дней премиума, чат «Избранное»
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path=public as $$
declare c uuid;
begin
  insert into profiles(id, tg_id, name, username, premium_until, color)
  values (new.id,
          nullif(new.raw_user_meta_data->>'tg_id','')::bigint,
          coalesce(new.raw_user_meta_data->>'name','Пользователь'),
          nullif(new.raw_user_meta_data->>'username',''),
          now() + interval '7 days',
          (array['#6750A4','#E46962','#3C8DDE','#E39B3B','#4DA89B','#8E6BD8','#7D5260'])[1+floor(random()*7)])
  on conflict (id) do nothing;
  insert into chats(kind,title,created_by) values('saved','Избранное',new.id) returning id into c;
  insert into chat_members(chat_id,user_id) values(c,new.id);
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Realtime
do $$ begin
  alter publication supabase_realtime add table public.messages;
exception when others then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.profiles;
exception when others then null; end $$;
