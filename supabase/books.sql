-- ongkosir.com PDF books: run once in Supabase > SQL Editor, after schema.sql.
-- The full PDF sits in a private bucket; only the preview pages are public.
begin;

create table public.books (
  id bigint generated always as identity primary key,
  title text not null check (length(title) between 1 and 150),
  price integer not null check (price > 0),
  file text not null unique check (file ~ '^[a-z0-9-]+\.pdf$'), -- same name in both buckets
  created_at timestamptz not null default now()
);

-- Every book gets its own plan, so the normal bKash approval unlocks it.
create function public.books_plan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.plans (code, name, cycle, amount, days)
  values ('book-' || new.id, 'Book ' || new.id, 'annual', new.price, 36500);
  return new;
end $$;
create trigger books_plan after insert on public.books
  for each row execute function public.books_plan();

alter table public.books enable row level security;
revoke all on public.books from anon, authenticated;
grant select on public.books to anon, authenticated;
grant insert, delete on public.books to authenticated;
create policy books_read on public.books for select using (true);
create policy books_add on public.books for insert to authenticated with check (public.is_admin());
create policy books_remove on public.books for delete to authenticated using (public.is_admin());

create function public.has_book(path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.books b join public.payments p on p.plan_code = 'book-' || b.id
    where b.file = path and p.user_id = auth.uid() and p.status = 'approved' and p.expires_at > now())
$$;

insert into storage.buckets (id, name, public) values
  ('book-previews', 'book-previews', true),
  ('books', 'books', false);

create policy books_download on storage.objects for select to authenticated
  using (bucket_id = 'books' and (public.is_admin() or public.has_book(name)));
create policy books_upload on storage.objects for insert to authenticated
  with check (bucket_id in ('books', 'book-previews') and public.is_admin());
create policy books_delete on storage.objects for delete to authenticated
  using (bucket_id in ('books', 'book-previews') and public.is_admin());
-- Deleting a stored file needs to see it first.
create policy previews_admin_read on storage.objects for select to authenticated
  using (bucket_id = 'book-previews' and public.is_admin());

commit;
