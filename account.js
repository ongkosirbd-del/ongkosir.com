// Google login and payment submission. All checks are enforced in supabase/schema.sql.
(() => {
  const cfg = window.ONGKOSIR_CONFIG || {};
  const db = window.supabase && cfg.supabaseUrl && cfg.supabaseAnonKey
    ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey)
    : null;
  const $ = (id) => document.getElementById(id);
  const NOT_READY = 'লগইন ও পেমেন্ট এখন চালু নেই। পরে আবার চেষ্টা করুন।';
  let user = null;

  // Remove the old browser-only accounts, which stored passwords as plain text.
  try {
    localStorage.removeItem('ongkosir_users');
    localStorage.removeItem('ongkosir_current_user');
  } catch (e) {}

  function say(box, text, kind) {
    const colors = {
      ok: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      error: 'border-red-200 bg-red-50 text-red-700',
      info: 'border-sky-200 bg-sky-50 text-sky-800'
    };
    box.className = `mt-4 rounded-xl border p-3.5 text-xs font-medium ${colors[kind]}`;
    box.textContent = text;
  }

  function showModal(open) {
    $('authModal').classList.toggle('hidden', !open);
    $('authModal').classList.toggle('flex', open);
  }

  function button(text, classes, onClick) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = classes;
    el.textContent = text;
    el.addEventListener('click', onClick);
    return el;
  }

  function renderHeader() {
    const area = $('authHeaderArea');
    area.textContent = '';
    if (!user) {
      area.appendChild(button('লগইন', 'rounded-full bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition', () => showModal(true)));
      return;
    }
    const badge = document.createElement('span');
    badge.className = 'hidden sm:inline-block rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800';
    badge.textContent = user.user_metadata?.full_name || user.email;
    area.appendChild(badge);
    area.appendChild(button('Logout', 'rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition', () => db.auth.signOut()));
  }

  async function renderStatus() {
    const box = $('planStatus');
    box.classList.add('hidden');
    if (!user) return;
    // Filter by user: an admin is allowed to read everyone's rows.
    const { data, error } = await db.from('payments')
      .select('status, expires_at, trx_id')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error || !data.length) return;
    const activeUntil = data
      .filter((p) => p.status === 'approved' && new Date(p.expires_at) > new Date())
      .map((p) => new Date(p.expires_at))
      .sort((a, b) => b - a)[0];
    if (activeUntil) say(box, `আপনার প্ল্যান ${activeUntil.toLocaleDateString('en-GB')} পর্যন্ত চালু আছে।`, 'ok');
    else if (data[0].status === 'pending') say(box, `পেমেন্ট ${data[0].trx_id} অনুমোদনের অপেক্ষায় আছে।`, 'info');
    else if (data[0].status === 'rejected') say(box, `পেমেন্ট ${data[0].trx_id} নিশ্চিত করা যায়নি। TrxID দেখে আবার পাঠান।`, 'error');
  }

  $('btnCloseAuthModal').addEventListener('click', () => showModal(false));

  $('btnGoogleLogin').addEventListener('click', async () => {
    if (!db) return say($('authFeedback'), NOT_READY, 'info');
    const { error } = await db.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: location.origin + location.pathname }
    });
    if (error) say($('authFeedback'), 'Google দিয়ে লগইন করা যায়নি। আবার চেষ্টা করুন।', 'error');
  });

  $('bkashForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const box = $('bkashFormMessage');
    const phone = $('payerPhone').value.trim();
    const trx = $('payerTrxId').value.trim().toUpperCase();
    if (!/^01[3-9]\d{8}$/.test(phone)) return say(box, 'সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)।', 'error');
    if (!/^[A-Z0-9]{6,20}$/.test(trx)) return say(box, 'সঠিক bKash TrxID দিন (৬–২০ অক্ষর বা সংখ্যা)।', 'error');
    if (!db) return say(box, NOT_READY, 'info');
    if (!user) {
      showModal(true);
      return say(box, 'আগে লগইন করুন, তারপর TrxID জমা দিন।', 'info');
    }

    const planName = document.querySelector('.plan-btn.border-sky-600').dataset.plan;
    const cycle = $('btnBillAnnual').classList.contains('bg-white') ? 'annual' : 'monthly';
    const submit = e.submitter;
    if (submit) submit.disabled = true;
    say(box, 'পাঠানো হচ্ছে…', 'info');
    try {
      const plan = await db.from('plans').select('code').eq('name', planName).eq('cycle', cycle).single();
      if (plan.error) throw plan.error;
      const { error } = await db.from('payments').insert({
        plan_code: plan.data.code, phone, trx_id: trx, audience: $('payerAudience').value
      });
      if (error) throw error;
      say(box, `TrxID ${trx} পাওয়া গেছে। পেমেন্ট যাচাইয়ের পর আপনার প্ল্যান চালু হবে।`, 'ok');
      $('bkashForm').reset();
      renderStatus();
    } catch (error) {
      say(box, error.code === '23505'
        ? 'এই TrxID আগেই জমা দেওয়া হয়েছে।'
        : 'পেমেন্টের তথ্য পাঠানো যায়নি। আবার চেষ্টা করুন।', 'error');
    } finally {
      if (submit) submit.disabled = false;
    }
  });

  renderHeader();
  if (db) {
    db.auth.onAuthStateChange((_event, session) => {
      user = session?.user || null;
      if (user) showModal(false);
      renderHeader();
      // Supabase calls must not run inside this callback.
      setTimeout(renderStatus, 0);
    });
  }
})();
