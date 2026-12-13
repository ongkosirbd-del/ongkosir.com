// PDF books: anyone reads the preview pages, the full book needs an approved payment (supabase/books.sql).
(() => {
  const $ = (id) => document.getElementById(id);
  const app = window.ongkosir;
  const { db, esc, taka, dialog, message } = app;
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  let books = [];

  const PRINTED = 100; // printed copy, sent by parcel

  function render() {
    $('pdfGrid').innerHTML = books.map((b) => `
      <article class="flex flex-col rounded-2xl border border-slate-200 bg-white p-3">
        <div class="relative aspect-[210/297] overflow-hidden rounded-xl bg-slate-100">
          <span class="absolute inset-0 flex items-center justify-center text-4xl">📕</span>
          <img src="${db.storage.from('book-previews').getPublicUrl(b.file.replace(/pdf$/, 'jpg')).data.publicUrl}" alt="" loading="lazy" onerror="this.remove()" class="relative h-full w-full object-contain">
        </div>
        <h4 class="mt-2 flex-1 text-sm font-bold">${esc(b.title)}</h4>
        <select id="kind${b.id}" aria-label="ই-বুক বা ছাপা কপি" class="mt-2 rounded-xl border border-slate-300 px-2 py-1 text-sm">
          <option value="e">ই-বুক — ${taka(b.price)}</option><option value="m">ছাপা কপি — ${taka(PRINTED)}</option>
        </select>
        <button type="button" data-preview="${b.id}" class="mt-2 rounded-xl border border-slate-900 py-1.5 text-sm font-bold">একটু পড়ে দেখুন</button>
        <button type="button" data-cart="${b.id}" class="mt-2 rounded-xl bg-slate-900 py-1.5 text-sm font-bold text-white">কার্টে যোগ করুন</button>
      </article>`).join('') || '<p class="col-span-full text-sm text-slate-500">বই শীঘ্রই আসছে।</p>';
  }

  function toCart(book) {
    const kind = $('kind' + book.id).value;
    const id = kind + book.id;
    if (!all.some((x) => x.id === id)) {
      all.push({ id, title: `${esc(book.title)} (${kind === 'e' ? 'ই-বুক' : 'ছাপা কপি'})`, price: kind === 'e' ? book.price : PRINTED });
    }
    addToCart(id); // store.html
  }

  // Pages are drawn on canvas: works on phones, and there is no one-tap download button.
  async function show(title, url, watermark) {
    dialog(title, '<div id="pdfPages" class="mt-3 max-h-[70vh] space-y-3 overflow-y-auto">' + message('বই খোলা হচ্ছে…') + '</div>');
    const box = $('pdfPages');
    try {
      if (!window.pdfjsLib) await new Promise((ok, fail) => {
        const s = document.createElement('script');
        s.src = PDFJS + 'pdf.min.js'; s.onload = ok; s.onerror = fail;
        document.head.appendChild(s);
      });
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
      const pdf = await window.pdfjsLib.getDocument(url).promise;
      box.textContent = '';
      for (let n = 1; n <= pdf.numPages && box.isConnected; n++) {
        const page = await pdf.getPage(n);
        const viewport = page.getViewport({ scale: 1000 / page.getViewport({ scale: 1 }).width });
        const canvas = box.appendChild(document.createElement('canvas'));
        canvas.width = viewport.width; canvas.height = viewport.height;
        canvas.className = 'w-full rounded-lg border border-slate-200';
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;
        if (watermark) {
          ctx.translate(canvas.width / 2, canvas.height / 2); ctx.rotate(-Math.PI / 5);
          ctx.fillStyle = 'rgba(15,23,42,.12)'; ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(watermark, 0, 0);
        }
      }
    } catch (e) {
      box.innerHTML = message('বইটি এখন খোলা যাচ্ছে না।');
    }
  }
  app.showPdf = show;

  async function read(book) {
    if (app.user()) {
      const { data } = await db.storage.from('books').createSignedUrl(book.file, 60);
      if (data) { app.log?.('ebook', book.title); return show(book.title, data.signedUrl, app.user().email.split('@')[0].toUpperCase()); }
    }
    app.pay('book-' + book.id, book.title, book.price, 'যাচাইয়ের পর পুরো বই খুলবে।');
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const book = books.find((x) => x.id === Number(b.dataset.preview || b.dataset.buy || b.dataset.cart));
    if (!book) return;
    if (b.dataset.preview) app.log?.('preview', book.title);
    if (b.dataset.preview) show(book.title, db.storage.from('book-previews').getPublicUrl(book.file).data.publicUrl);
    else if (b.dataset.cart) toCart(book);
    else read(book);
  });

  render();
  // The list stays empty until supabase/books.sql has been run.
  if (db) db.from('books').select('*').order('id').then(({ data }) => { if (data) { books = data; render(); } });
})();
