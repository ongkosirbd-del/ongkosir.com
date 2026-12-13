# Turning on login and payment

Do not publish these changes until steps 1–6 work, or visitors cannot log in or send payments.

1. Create a free project at https://supabase.com (sign in with ongkosirbd@gmail.com). Region: Singapore.
2. SQL Editor → paste all of `schema.sql` → Run.
3. Google sign-in: in Google Cloud Console create an OAuth client (type: Web application). Add the redirect address that Supabase shows under Authentication → Providers → Google. Paste the client ID and secret into that Supabase page. The secret goes there only, never into this repository.
4. Supabase → Authentication → URL Configuration: Site URL `https://ongkosir.com`; add redirect URLs `https://ongkosir.com/**` and `http://localhost:5500/**`.
5. Copy the project URL and the anon (publishable) key into `config.js`.
6. Log in once on the site, then make yourself admin in the SQL Editor:
   `insert into public.admins (user_id) select id from auth.users where email = 'ongkosirbd@gmail.com';`

Daily use: open `https://ongkosir.com/admin.html`, compare each TrxID with your bKash statement, then Approve or Reject.

Not covered yet: lesson content is still public (it is inside `index.html`). To sell access, paid lessons must move into the database behind a "has an active plan" rule.

## ID accounts (students, parents, teachers)
1. Supabase > Authentication > Users > Add user > Create new user. Email `st-1001@id.ongkosir.com` (parent `pr-1001@...`, teacher `tr-101@...`), set a password, tick "Auto Confirm User".
2. Turn off Authentication > Sign In / Providers > "Allow new users to sign up", so nobody can register an ID themselves.
3. Link a parent or teacher to a student in `admin.html` (after `family.sql`).
The owner still logs in to `admin.html` with Google.
