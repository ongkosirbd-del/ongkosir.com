-- ongkosir.com video vault: run once in Supabase > SQL Editor, after schema.sql.
-- Video links live in their own table, so a locked video's link never reaches the browser.
begin;

-- Class passes. SAMPLE PRICES: change them before running.
insert into public.plans (code, name, cycle, amount, days) values
  ('class-1-5', 'Class 1–5 Videos', 'annual',  400, 365),
  ('class-6',   'Class 6 Videos',   'annual',  500, 365),
  ('class-7',   'Class 7 Videos',   'annual',  500, 365),
  ('class-8',   'Class 8 Videos',   'annual',  600, 365),
  ('class-ssc', 'SSC Videos',       'annual',  800, 365),
  ('class-hsc', 'HSC Videos',       'annual', 1200, 365);

create table public.videos (
  id bigint generated always as identity primary key,
  klass text not null check (klass in ('1-5', '6', '7', '8', 'SSC', 'HSC')),
  title text not null check (length(title) between 1 and 150),
  is_free boolean not null default false,
  is_short boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.video_links (
  video_id bigint primary key references public.videos(id) on delete cascade,
  youtube_id text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$')
);

-- Which classes does the signed-in user have now?
-- Student and Yearly plans open every class, Parent plans open Class 1-5.
create function public.has_access(wanted text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.payments p
    where p.user_id = auth.uid() and p.status = 'approved' and p.expires_at > now()
      and (p.plan_code like 'student-%' or p.plan_code like 'yearly-%'
           or (p.plan_code like 'parent-%' and wanted = '1-5')
           or p.plan_code = 'class-' || lower(wanted))
  )
$$;

alter table public.videos enable row level security;
alter table public.video_links enable row level security;
revoke all on public.videos, public.video_links from anon, authenticated;
grant select on public.videos, public.video_links to anon, authenticated;
grant insert, delete on public.videos, public.video_links to authenticated;

create policy videos_read on public.videos for select using (true);
create policy videos_add on public.videos for insert to authenticated with check (public.is_admin());
create policy videos_remove on public.videos for delete to authenticated using (public.is_admin());

create policy links_read on public.video_links for select using (
  public.is_admin() or exists (
    select 1 from public.videos v
    where v.id = video_id and (v.is_free or v.is_short or public.has_access(v.klass))));
create policy links_add on public.video_links for insert to authenticated with check (public.is_admin());
create policy links_remove on public.video_links for delete to authenticated using (public.is_admin());

-- Renewing early now adds time to the SAME plan only, so buying a second class
-- does not stretch it by the first one's remaining days.
create or replace function public.review_payment(payment_id bigint, approve boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Not allowed';
  end if;
  update public.payments p set
    status = case when approve then 'approved' else 'rejected' end,
    reviewed_at = now(),
    expires_at = case when approve then
      greatest(now(), coalesce((select max(o.expires_at) from public.payments o
                                where o.user_id = p.user_id and o.status = 'approved'
                                  and o.plan_code = p.plan_code), now()))
      + make_interval(days => (select days from public.plans where code = p.plan_code))
    end
  where p.id = payment_id and p.status = 'pending';
  if not found then
    raise exception 'Payment not found or already reviewed';
  end if;
end $$;

commit;
