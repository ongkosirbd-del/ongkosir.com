// Video vault, shorts, ID login and class-pass payment. Access is decided by supabase/videos.sql;
// the page only shows what the database agrees to hand over.
(() => {
  const $ = (id) => document.getElementById(id);
  const cfg = window.ONGKOSIR_CONFIG || {};
  const db = window.supabase && cfg.supabaseUrl
    ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  const youtube = (id, extra) => `<iframe class="h-full w-full" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&playsinline=1" sandbox="allow-scripts allow-same-origin allow-presentation" allow="autoplay; encrypted-media" title="video" ${extra || ''}></iframe>`;
  const BKASH = '01707553755'; // same merchant number as index.html
  const classes = [['1-5', 'ক্লাস ১–৫'], ['6', 'ক্লাস ৬'], ['7', 'ক্লাস ৭'], ['8', 'ক্লাস ৮'], ['SSC', 'SSC'], ['HSC', 'HSC']];
  const label = (k) => classes.find((c) => c[0] === k)[1];
  const code = (k) => 'class-' + k.toLowerCase();
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const taka = (n) => '৳' + n.toLocaleString('bn-BD');

  // Shown until the database has videos. No links, so nothing can play.
  const sampleTopics = ['অধ্যায় ১', 'অধ্যায় ২', 'অধ্যায় ৩', 'অধ্যায় ৪', 'অধ্যায় ৫', 'অধ্যায় ৬'];
  const sample = classes.flatMap(([k], c) => sampleTopics.map((title, i) => ({ id: -(c * 10 + i + 1), klass: k, title, is_free: i < 2, is_short: false })))
    ;
  // Public videos from youtube.com/@Ongkosir: [YouTube id, title].
  const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  const reels = [
    ['9LFXoK4R0CE', 'পরের সংখ্যা কত? Fibonacci'], ['660w07bbwrQ', 'অসীম ধারার যোগফল a/(1−r) কেন?'], ['BhZjE2HmJUY', 'ত্রিভুজের তিন কোণের যোগফল ১৮০° কেন?'],
    ['cgIgxd6NpAQ', 'Adjoint Matrix-এর শর্টকাট'], ['pvMHrF7x6O0', '3×3 Determinant ৬টা দাগে'], ['1f-eW95P86U', 'পিথাগোরাসের উপপাদ্যের প্রমাণ'],
    ['n_yvyrs0Z2A', 'ব্যাসার্ধ দ্বিগুণ হলে ক্ষেত্রফল কত গুণ?'], ['kL6L93a-CmY', 'ছোট্ট গাউস যা পেরেছিল'], ['RKS3w8FDlDg', 'সূত্র মুখস্থ নয়, গুনে প্রমাণ'],
    ['WIOTG74VOK8', 'রক্ত যায় কোথায়?']
  ].map(([yt, title], i) => ({ id: -(100 + i), title, yt, is_short: true, is_free: true }));
  const lectures = [
    ['13qHwdVqVGk', 'Inverse Trigonometry | Exercise 7.1'], ['RxrzrmQXSTI', 'Inverse Trigonometry | Ex 7.1–7.2 | Lecture 02'],
    ['EXCbJ9H2beo', '4:16 Beyond The Classroom | Episode 01'],
    ['MMWkYKj-HOY', 'ত্রিকোণমিতি | অনুশীলনী ৭.৪ | Lecture 01'], ['CzY3VbKkfP0', 'ত্রিকোণমিতি | অনুশীলনী ৭.৪ | Lecture 02'], ['bqofBDy01S8', 'ত্রিকোণমিতি | Exercise 7.4 | Lecture 03']
  ].map(([yt, title], i) => ({ id: -(200 + i), klass: 'HSC', title, yt, is_short: false, is_free: true }));
  // The whole channel, refreshed by .github/workflows/videos.yml.
  let channel = [];
  let videos = sample;
  let isSample = true;
  let prices = { '1-5': 400, 6: 500, 7: 500, 8: 600, SSC: 800, HSC: 1200 };
  let open = new Set(); // classes this user has paid for
  let klass = 'SSC';
  let user = null;

  function render() {
    $('classTabs').innerHTML = classes.map(([k, name]) => `<button type="button" data-class="${k}" class="shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold ${k === klass ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white'}">${name}</button>`).join('');
    const list = videos.filter((v) => !v.is_short && v.klass === klass);
    const locked = list.filter((v) => !v.is_free).length;
    $('passBox').innerHTML = `<span><b class="block">${label(klass)}: ${locked ? 'সব ভিডিও (১ বছর)' : 'ভিডিও লেকচার'}</b><span class="text-sm text-slate-600">${!locked ? 'এই শ্রেণির ভিডিওগুলো ফ্রি' : isSample ? 'নমুনা তালিকা' : `${(list.length - locked).toLocaleString('bn-BD')}টি ফ্রি, ${locked.toLocaleString('bn-BD')}টি পেইড`}</span></span>` +
      (!locked ? '' : open.has(klass) ? '<b class="text-emerald-700">✓ আনলক করা আছে</b>'
        : `<button type="button" data-unlock="${klass}" class="rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white">${taka(prices[klass])} — আনলক করুন</button>`);
    $('videoGrid').innerHTML = list.map((v, i) => {
      const can = v.is_free || open.has(v.klass);
      return `<button type="button" data-video="${v.id}" class="overflow-hidden rounded-2xl border border-slate-200 bg-white text-left">
        <span class="brand relative flex aspect-video items-center justify-center overflow-hidden text-4xl text-white ${can ? '' : 'opacity-60'}">${v.yt ? `<img src="${thumb(v.yt)}" alt="" loading="lazy" class="absolute inset-0 h-full w-full object-cover">` : ''}<span class="relative drop-shadow">${can ? '▶' : '🔒'}</span><span class="absolute left-2 top-2 rounded-md px-2 py-0.5 text-xs font-bold ${can ? 'bg-emerald-500' : 'bg-slate-900'}">${v.is_free ? 'ফ্রি' : can ? 'খোলা' : 'লক'}</span></span>
        <span class="block p-3 text-sm font-bold">${(i + 1).toLocaleString('bn-BD')}. ${esc(v.title)}</span></button>`;
    }).join('') || '<p class="text-slate-500">এই শ্রেণির ভিডিও শীঘ্রই আসছে।</p>';
    const card = (v) => `<button type="button" data-video="${v.id}" class="brand relative flex h-64 shrink-0 ${v.is_short ? 'aspect-[9/16]' : 'aspect-video'} snap-start items-center justify-center overflow-hidden rounded-2xl text-3xl text-white sm:h-80">${v.yt ? `<img src="${thumb(v.yt)}" alt="" loading="lazy" class="absolute inset-0 h-full w-full object-cover">` : ''}<span class="relative drop-shadow">▶</span><span class="keep-bn absolute inset-x-0 bottom-0 bg-black/60 p-3 text-left text-xs font-bold">${esc(v.title)}</span></button>`;
    const latest = channel.length ? channel.slice(0, 12) : reels;
    $('shortRow').innerHTML = latest.concat(videos.filter((v) => v.is_short)).map(card).join('');
    $('popularBox').hidden = !channel.length;
    $('popularRow').innerHTML = channel.slice().sort((a, b) => b.views - a.views).slice(0, 12).map(card).join('');
    $('freeGrid').innerHTML = lectures.map((v) => `<button type="button" data-video="${v.id}" class="overflow-hidden rounded-2xl border border-slate-200 bg-white text-left">
      <span class="brand relative flex aspect-video items-center justify-center overflow-hidden text-4xl text-white"><img src="${thumb(v.yt)}" alt="" loading="lazy" class="absolute inset-0 h-full w-full object-cover"><span class="relative drop-shadow">▶</span></span>
      <span class="block p-3 text-sm font-bold">${esc(v.title)}</span></button>`).join('');
    $('login').textContent = user ? 'অ্যাকাউন্ট' : 'লগইন';
  }

  async function load() {
    if (!db) return render();
    const [v, p] = await Promise.all([
      db.from('videos').select('*').order('position').order('id'),
      db.from('plans').select('code, amount').like('code', 'class-%')
    ]);
    if (!v.error && v.data.length) { videos = v.data; isSample = false; }
    if (!p.error) for (const row of p.data) {
      const match = classes.find(([k]) => code(k) === row.code);
      if (match) prices[match[0]] = row.amount;
    }
    open = new Set();
    if (user) {
      const results = await Promise.all(classes.map(([k]) => db.rpc('has_access', { wanted: k })));
      results.forEach((r, i) => { if (r.data === true) open.add(classes[i][0]); });
    }
    render();
  }

  function dialog(title, body) {
    $('videoDialog').innerHTML = `<div class="flex items-start justify-between gap-3"><h3 class="font-bold">${esc(title)}</h3><button type="button" data-close aria-label="বন্ধ করুন" class="px-2 text-slate-500">✕</button></div>${body}`;
    if (!$('videoDialog').open) $('videoDialog').showModal();
  }
  const message = (text) => `<p class="mt-3 rounded-xl bg-slate-100 p-4 text-sm">${text}</p>`;

  async function play(id) {
    const v = reels.concat(lectures, channel, videos).find((x) => x.id === id);
    const frame = `brand mt-3 flex items-center justify-center overflow-hidden rounded-xl text-center text-sm text-slate-200 ${v.is_short ? 'mx-auto aspect-[9/16] max-h-[65vh]' : 'aspect-video'}`;
    const unlock = v.yt ? '' : `<button type="button" data-unlock="${v.klass}" class="mt-3 w-full rounded-xl bg-emerald-600 py-2.5 font-bold text-white">${taka(prices[v.klass])} — আনলক করুন</button>`;
    if (!v.is_free && !open.has(v.klass)) return dialog(v.title, message(`🔒 এই ভিডিওটি পেইড। ${label(v.klass)}-এর পেমেন্ট যাচাই হলে খুলবে।`) + unlock);
    window.ongkosir.log?.('video', v.title);
    // A reel with a YouTube id plays from YouTube and needs no video file on the site.
    if (v.yt) return dialog(v.title, `<div class="${frame}">${youtube(v.yt, 'allowfullscreen')}</div>`);
    if (isSample) return dialog(v.title, `<div class="${frame} p-4">▶ নমুনা: আসল ভিডিও যোগ করলে এখানে চলবে</div>`);
    const { data } = await db.from('video_links').select('youtube_id').eq('video_id', id).maybeSingle();
    if (!data) return dialog(v.title, message('ভিডিওটি এখন খোলা যাচ্ছে না।'));
    const mark = v.is_free ? '' : `<span class="wm">${esc(user?.email?.split('@')[0] || '')} • ongkosir.com</span>`;
    dialog(v.title, `<div class="${frame} relative">${youtube(data.youtube_id, v.is_free ? 'allowfullscreen' : '')}${mark}</div>`);
  }

  function signIn() {
    if (!db) return dialog('লগইন', message('লগইন এখন চালু নেই।'));
    window.ongkosir.openLogin(); // roles.js
  }

  // One payment form for class passes and books; planCode must exist in the plans table.
  function pay(planCode, title, price, after) {
    if (!user) return dialog(title, message('পেমেন্ট জমা দিতে আগে লগইন করুন।') + '<button type="button" data-signin class="mt-3 w-full rounded-xl bg-slate-900 py-2.5 font-bold text-white">লগইন করুন</button>');
    dialog(title, message(`bKash থেকে <b>${BKASH}</b> মার্চেন্ট নম্বরে <b>${taka(price)}</b> পেমেন্ট করুন, তারপর TrxID দিন। ${after}`) +
      `<form id="payForm" data-code="${planCode}" class="mt-3 space-y-3 text-sm">
        <input name="phone" required placeholder="যে নম্বর থেকে পাঠিয়েছেন (01XXXXXXXXX)" class="w-full rounded-xl border border-slate-300 px-3 py-2">
        <input name="trx" required placeholder="TrxID" class="w-full rounded-xl border border-slate-300 px-3 py-2 uppercase">
        <select name="audience" class="w-full rounded-xl border border-slate-300 px-3 py-2"><option value="Student">শিক্ষার্থী</option><option value="Parent">অভিভাবক</option><option value="Teacher">শিক্ষক</option></select>
        <button class="w-full rounded-xl bg-slate-900 py-2.5 font-bold text-white">TrxID জমা দিন</button>
        <p id="payNote" class="text-sm font-semibold"></p>
      </form>`);
  }
  const payForm = (k) => pay(code(k), `${label(k)}: সব ভিডিও`, prices[k], 'যাচাইয়ের পর ভিডিও খুলবে।');
  window.ongkosir = { db, esc, taka, dialog, message, pay, signIn, user: () => user };

  document.addEventListener('submit', async (e) => {
    if (e.target.id !== 'payForm') return;
    e.preventDefault();
    const form = e.target, note = $('payNote');
    const phone = form.phone.value.trim(), trx = form.trx.value.trim().toUpperCase();
    if (!/^01[3-9]\d{8}$/.test(phone)) return (note.textContent = 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।');
    if (!/^[A-Z0-9]{6,20}$/.test(trx)) return (note.textContent = 'সঠিক TrxID দিন (৬–২০ অক্ষর বা সংখ্যা)।');
    note.textContent = 'পাঠানো হচ্ছে…';
    const { error } = await db.from('payments').insert({ plan_code: form.dataset.code, phone, trx_id: trx, audience: form.audience.value });
    if (!error) { form.reset(); note.textContent = 'পাওয়া গেছে। যাচাইয়ের পর খুলবে।'; }
    else note.textContent = error.code === '23505' ? 'এই TrxID আগেই জমা দেওয়া হয়েছে।' : 'পাঠানো যায়নি। আবার চেষ্টা করুন।';
  });

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.class) { klass = b.dataset.class; render(); }
    if (b.dataset.video) play(Number(b.dataset.video));
    if (b.dataset.unlock) payForm(b.dataset.unlock);
    if ('signin' in b.dataset) signIn();
    if (b.id === 'login') db ? window.ongkosir.openLogin() : signIn();
  });
  // Deterrents only: no web page can block screenshots or screen recording.
  $('videoDialog').addEventListener('contextmenu', (e) => e.preventDefault());
  // Hide a paid video while another window or tab is in front.
  const shield = (on) => { const el = $('videoDialog').querySelector('.wm'); if (el) el.parentElement.style.filter = on ? 'blur(24px)' : ''; };
  window.addEventListener('blur', () => setTimeout(() => { if (document.activeElement?.tagName !== 'IFRAME') shield(true); }, 0));
  window.addEventListener('focus', () => shield(false));
  document.addEventListener('visibilitychange', () => shield(document.hidden));

  // Stop playback when the player closes.
  $('videoDialog').addEventListener('close', () => { $('videoDialog').innerHTML = ''; });

  render();
  // The query string skips any stale cached copy.
  fetch(`videos.json?t=${Math.floor(Date.now() / 600000)}`).then((r) => (r.ok ? r.json() : [])).then((rows) => {
    channel = rows.map((v, i) => ({ id: -(1000 + i), title: v.title, yt: v.yt, views: v.views, is_short: v.short, is_free: true }));
    render();
  }).catch(() => {});
  if (db) db.auth.onAuthStateChange((_e, session) => {
    user = session?.user || null;
    setTimeout(load, 0); // Supabase calls must not run inside this callback.
  });
})();
