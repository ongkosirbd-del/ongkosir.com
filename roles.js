// Login with the ID and password we give out. ST- student, PR- parent, TR- teacher.
// The ID only decides what is shown; the database decides what may be read.
(() => {
  const app = window.ongkosir;
  const $ = (id) => document.getElementById(id);
  const { db, esc, taka, dialog, message } = app;
  const DOMAIN = '@id.ongkosir.com';
  const roles = { ST: '🎒 শিক্ষার্থী', PR: '👨‍👩‍👧 অভিভাবক', TR: '🧑‍🏫 শিক্ষক' };
  const loginId = () => app.user().email.split('@')[0].toUpperCase();
  const status = { pending: 'যাচাই চলছে', approved: 'অনুমোদিত', rejected: 'বাতিল', paid: 'পেমেন্ট পাওয়া গেছে', sent: 'পাঠানো হয়েছে' };
  const role = () => { const r = localStorage.getItem(KEY); return roles[r] ? r : ''; };
  const day = (d) => new Date(d).toLocaleDateString('bn-BD');

  function form() {
    dialog('লগইন', `<form id="idForm" method="post" class="mt-3 space-y-3 text-sm">
      <input name="login_id" required autocomplete="username" placeholder="আপনার ID (যেমন ST-1001)" class="w-full rounded-xl border border-slate-300 px-3 py-3 uppercase">
      <input name="password" type="password" required autocomplete="current-password" placeholder="Password" class="w-full rounded-xl border border-slate-300 px-3 py-3">
      <button id="idButton" class="tile c-blue w-full"><b class="tile-long">প্রবেশ করুন</b></button>
      <p id="idNote" class="font-semibold text-red-600"></p>
      <p class="text-slate-600">ID ও password পেতে যোগাযোগ করুন: <a class="font-bold text-emerald-700" href="tel:01707553755">01707553755</a></p>
    </form>`);
  }

  const logout = '<button type="button" data-logout class="mt-4 w-full rounded-xl border border-slate-300 py-2 text-sm font-bold">Logout</button>';
  const notReady = 'এই সুবিধা শীঘ্রই চালু হবে।';

  async function panel() {
    const me = loginId();
    const kind = me.slice(0, 2);
    const head = `<p class="mt-2 text-center text-xl font-extrabold tracking-wider">${esc(me)}</p>`;
    const show = (body) => dialog(roles[kind] || 'অ্যাকাউন্ট', head + body + logout);
    if (!roles[kind]) return show('');
    if (kind === 'ST') return show(message('আপনার অভিভাবক ও শিক্ষক আপনার পড়ার অগ্রগতি দেখতে পারেন।'));
    show(message('আনা হচ্ছে…'));
    const { data: kids, error } = await db.rpc('my_students');
    if (error) return show(message(notReady));
    const cards = kids.map((k) => {
      const num = (n) => n.toLocaleString('bn-BD');
      const recent = k.recent.map((r) => `<li>${r.kind === 'video' ? '▶' : '📖'} ${esc(r.title)} (${day(r.at)})</li>`).join('') || '<li>এখনো কিছু নেই।</li>';
      const bought = k.purchases.map((p) => `<li>${esc(p.name)} — ${taka(p.amount)} — ${status[p.status]}</li>`).join('');
      return `<div class="mt-3 rounded-xl border border-slate-200 p-3 text-sm"><b>${esc(k.sid)}</b> 
        <p class="mt-1 text-slate-600">গত ৩০ দিন</p><p class="font-bold"><span>ভিডিও:</span> ${num(k.videos)} • <span>বই পড়া:</span> ${num(k.reads)} • <span>সক্রিয় দিন:</span> ${num(k.days)}</p>
        <ul class="mt-2 list-disc pl-5">${recent}</ul>${bought ? `<p class="mt-2 font-bold">কেনাকাটা</p><ul class="list-disc pl-5">${bought}</ul>` : ''}</div>`;
    }).join('');
    show(cards || message('এখনো কোনো শিক্ষার্থী যুক্ত করা হয়নি। আমাদের সাথে যোগাযোগ করুন।'));
  }

  // Remembers what a logged-in student watched or read, for their approved parents and teachers.
  app.log = (kind, title) => { if (app.user()) db.from('activity').insert({ kind, title: String(title).slice(0, 150) }).then(() => {}); };

  app.openLogin = () => (app.user() ? panel() : form());

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (b && 'logout' in b.dataset) { await db.auth.signOut(); $('videoDialog').close(); }
  });

  document.addEventListener('submit', async (e) => {
    if (!e.target.matches('#idForm')) return;
    e.preventDefault();
    const login = e.target.elements.namedItem('login_id').value.trim().toLowerCase().split('@')[0]; // accepts the full email too
    $('idNote').textContent = '';
    const { error } = await db.auth.signInWithPassword({ email: login + DOMAIN, password: e.target.elements.namedItem('password').value });
    if (error) $('idNote').textContent = 'ID বা password সঠিক নয়।';
    else $('videoDialog').close();
  });
})();
