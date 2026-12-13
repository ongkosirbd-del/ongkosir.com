-- Printed book orders. Run once in Supabase > SQL Editor, after books.sql.
-- Prices are fixed here; the browser only says which books and how many.
-- Keep in step with books.js (100 Tk) and store.html (delivery 70 / 130).
begin;

create table public.orders (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  email text,
  name text not null check (length(name) between 2 and 80),
  mobile text not null check (mobile ~ '^01[3-9][0-9]{8}$'),
  address text not null check (length(address) between 10 and 300),
  zone text not null check (zone in ('dhaka', 'outside')),
  items jsonb not null,
  total integer not null,
  trx_id text not null check (trx_id ~ '^[A-Z0-9]{6,20}$'),
  status text not null default 'pending' check (status in ('pending', 'paid', 'sent', 'rejected')),
  created_at timestamptz not null default now()
);
create unique index orders_trx_once on public.orders (trx_id) where status <> 'rejected';

create function public.place_order(p_name text, p_mobile text, p_address text, p_zone text, p_trx text, p_items jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  item record;
  book_title text;
  lines jsonb := '[]';
  sum integer := case p_zone when 'dhaka' then 70 when 'outside' then 130 end;
begin
  if auth.uid() is null then raise exception 'Login first'; end if;
  if (select count(*) from public.orders where user_id = auth.uid() and status = 'pending') >= 5 then
    raise exception 'Too many pending orders';
  end if;
  if exists (select 1 from public.payments where trx_id = p_trx and status <> 'rejected') then
    raise exception 'TrxID already used' using errcode = '23505';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'Bad order';
  end if;
  for item in select * from jsonb_to_recordset(p_items) as x(id bigint, qty integer) loop
    select title into book_title from public.books where id = item.id;
    if book_title is null or item.qty is null or item.qty not between 1 and 50 then
      raise exception 'Bad order';
    end if;
    lines := lines || jsonb_build_object('title', book_title, 'qty', item.qty);
    sum := sum + 100 * item.qty;
  end loop;
  insert into public.orders (user_id, email, name, mobile, address, zone, items, total, trx_id)
  values (auth.uid(), auth.jwt() ->> 'email', p_name, p_mobile, p_address, p_zone, lines, sum, p_trx);
  return sum;
end $$;

alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant select on public.orders to authenticated;
grant update (status) on public.orders to authenticated;
create policy orders_read on public.orders for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy orders_review on public.orders for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
revoke execute on function public.place_order(text, text, text, text, text, jsonb) from public, anon;
grant execute on function public.place_order(text, text, text, text, text, jsonb) to authenticated;

commit;
