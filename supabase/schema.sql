-- ongkosir.com database: run once in Supabase > SQL Editor.
-- The browser is untrusted. Every rule that matters is enforced here.

create table public.plans (
  code text primary key,
  name text not null,
  cycle text not null check (cycle in ('monthly', 'annual')),
  amount integer not null check (amount > 0),
  days integer not null check (days > 0),
  unique (name, cycle)
);

-- Prices as shown on the site today. Change them here and in index.html together.
insert into public.plans (code, name, cycle, amount, days) values
  ('student-m', 'Student Monthly',  'monthly', 250,  30),
  ('parent-m',  'Parent Class 1–5', 'monthly', 200,  30),
  ('yearly-m',  'Yearly All Access','monthly', 1990, 365),
  ('student-a', 'Student Monthly',  'annual',  2550, 365),
  ('parent-a',  'Parent Class 1–5', 'annual',  2040, 365),
  ('yearly-a',  'Yearly All Access','annual',  1690, 365);

-- Who may approve payments. No browser access at all: add rows in the dashboard.
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.payments (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  email text,
  plan_code text not null references public.plans(code),
  amount integer not null,
  phone text not null check (phone ~ '^01[3-9][0-9]{8}$'),
  trx_id text not null check (trx_id ~ '^[A-Z0-9]{6,20}$'),
  audience text not null check (audience in ('Student', 'Parent', 'Teacher')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  expires_at timestamptz
);

-- One TrxID can be live only once; a rejected one (e.g. typo) can be sent again.
create unique index payments_trx_once on public.payments (trx_id) where status <> 'rejected';

-- Overwrite anything the browser must not choose.
create function public.payments_fill() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.user_id := auth.uid();
  new.email := auth.jwt() ->> 'email';
  new.amount := (select p.amount from public.plans p where p.code = new.plan_code);
  new.status := 'pending';
  new.created_at := now();
  new.reviewed_at := null;
  new.expires_at := null;
  if (select count(*) from public.payments
      where user_id = new.user_id and status = 'pending') >= 5 then
    raise exception 'Too many pending payments';
  end if;
  return new;
end $$;

create trigger payments_fill before insert on public.payments
  for each row execute function public.payments_fill();

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;

alter table public.plans enable row level security;
alter table public.admins enable row level security;
alter table public.payments enable row level security;

revoke all on public.plans, public.admins, public.payments from anon, authenticated;
grant select on public.plans to anon, authenticated;
grant select, insert on public.payments to authenticated;

create policy plans_read on public.plans for select using (true);
create policy payments_read on public.payments for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy payments_add on public.payments for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');
-- No update or delete policy: status changes only through review_payment().

create function public.review_payment(payment_id bigint, approve boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Not allowed';
  end if;
  update public.payments p set
    status = case when approve then 'approved' else 'rejected' end,
    reviewed_at = now(),
    expires_at = case when approve then
      -- renewing early adds to the time already paid for
      greatest(now(), coalesce((select max(o.expires_at) from public.payments o
                                where o.user_id = p.user_id and o.status = 'approved'), now()))
      + make_interval(days => (select days from public.plans where code = p.plan_code))
    end
  where p.id = payment_id and p.status = 'pending';
  if not found then
    raise exception 'Payment not found or already reviewed';
  end if;
end $$;

revoke execute on function public.review_payment(bigint, boolean) from public, anon;
grant execute on function public.review_payment(bigint, boolean) to authenticated;
