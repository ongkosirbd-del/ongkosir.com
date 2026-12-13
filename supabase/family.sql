-- ID accounts, parent and teacher tracking. Run once in Supabase > SQL Editor, after orders.sql.
-- IDs: ST-1001 student, PR-1001 parent, TR-101 teacher. An account is an Auth user whose
-- email is <id>@id.ongkosir.com, made by the owner in the dashboard. Only the owner links accounts.
begin;

create table public.watchers (
  watcher_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (watcher_id, student_id)
);
create table public.activity (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('video', 'ebook', 'preview')),
  title text not null check (length(title) between 1 and 150),
  at timestamptz not null default now()
);
create index activity_user on public.activity (user_id, at desc);

alter table public.watchers enable row level security;
alter table public.activity enable row level security;
revoke all on public.watchers, public.activity from anon, authenticated;
grant insert (kind, title) on public.activity to authenticated;
create policy activity_add on public.activity for insert to authenticated with check (user_id = auth.uid());

-- "st-1001@id.ongkosir.com" -> "ST-1001"
create function public.login_id(p_email text) returns text
language sql immutable set search_path = '' as $$ select upper(split_part(p_email, '@', 1)) $$;

create function public.link_ids(p_watcher text, p_student text) returns void
language plpgsql security definer set search_path = '' as $$
declare w uuid; s uuid;
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  if upper(trim(p_watcher)) !~ '^(PR|TR)-[0-9]+$' or upper(trim(p_student)) !~ '^ST-[0-9]+$' then
    raise exception 'Use a PR- or TR- ID and an ST- ID';
  end if;
  select id into w from auth.users where email = lower(trim(p_watcher)) || '@id.ongkosir.com';
  select id into s from auth.users where email = lower(trim(p_student)) || '@id.ongkosir.com';
  if w is null or s is null then raise exception 'ID not found'; end if;
  insert into public.watchers (watcher_id, student_id) values (w, s) on conflict do nothing;
end $$;

create function public.unlink_ids(p_watcher uuid, p_student uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  delete from public.watchers where watcher_id = p_watcher and student_id = p_student;
end $$;

create function public.list_links() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('watcher_id', w.watcher_id, 'student_id', w.student_id,
    'watcher', public.login_id(a.email), 'student', public.login_id(b.email)) order by b.email), '[]')
  from public.watchers w join auth.users a on a.id = w.watcher_id join auth.users b on b.id = w.student_id
  where public.is_admin()
$$;

-- What a parent or teacher sees. Parents also see purchases. No phone numbers, addresses or TrxIDs.
create function public.my_students() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'sid', public.login_id(u.email),
      'videos', (select count(*) from public.activity a where a.user_id = w.student_id and a.kind = 'video' and a.at > now() - interval '30 days'),
      'reads', (select count(*) from public.activity a where a.user_id = w.student_id and a.kind <> 'video' and a.at > now() - interval '30 days'),
      'days', (select count(distinct (a.at at time zone 'Asia/Dhaka')::date) from public.activity a where a.user_id = w.student_id and a.at > now() - interval '30 days'),
      'recent', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from (select a.kind, a.title, a.at from public.activity a where a.user_id = w.student_id order by a.at desc limit 10) r),
      'purchases', case when (select email from auth.users where id = w.watcher_id) like 'pr-%' then (select coalesce(jsonb_agg(jsonb_build_object('name', coalesce(b.title, pl.name), 'amount', p.amount, 'status', p.status) order by p.id desc), '[]')
        from public.payments p join public.plans pl on pl.code = p.plan_code
        left join public.books b on p.plan_code = 'book-' || b.id where p.user_id = w.student_id) else '[]' end
    ) order by u.email), '[]')
  from public.watchers w join auth.users u on u.id = w.student_id
  where w.watcher_id = auth.uid()
$$;

revoke execute on function public.link_ids(text, text), public.unlink_ids(uuid, uuid), public.list_links(), public.my_students() from public, anon;
grant execute on function public.link_ids(text, text), public.unlink_ids(uuid, uuid), public.list_links(), public.my_students() to authenticated;

commit;
