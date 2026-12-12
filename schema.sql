create table players(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 name text not null, number int, position text not null, secondary text, nationality text,
 birth_date date, height int, foot text, status text, notes text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table projects(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 name text not null, manager text, formation text, philosophy text, budget numeric check(budget>=0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create function touch() returns trigger language plpgsql as $$begin new.updated_at=now();return new;end$$;
create trigger t before update on players for each row execute function touch();
create trigger t before update on projects for each row execute function touch();
create index on players(user_id); create index on projects(user_id);
alter table players enable row level security; alter table projects enable row level security;
create policy own on players for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy own on projects for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
