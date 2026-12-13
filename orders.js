// Printed book orders: address, then bKash TrxID. The database works out the price.
(() => {
  const app = window.ongkosir;
  const $ = (id) => document.getElementById(id);
  const form = $('orderForm');
  const note = $('orderNote');
  const say = (text) => { note.textContent = text; note.classList.remove('hidden'); };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const items = [...cart].filter(([id]) => id.startsWith('m')).map(([id, qty]) => ({ id: +id.slice(1), qty }));
    if (!items.length) return say('পার্সেলে অর্ডার শুধু ছাপা বইয়ের জন্য। ই-বুকের পাশে "পেমেন্ট করুন" চাপুন।');
    if (!app.user()) return say('অর্ডার দিতে আগে Login করুন।');
    const trx = form.trx.value.trim().toUpperCase();
    if ($('payStep').hidden) {
      const total = items.reduce((n, i) => n + 100 * i.qty, Number($('area').value));
      $('payAmount').textContent = app.taka(total);
      $('payStep').hidden = false;
      form.trx.disabled = false;
      $('orderButton').textContent = 'অর্ডার জমা দিন';
      note.classList.add('hidden');
      return;
    }
    if (!/^[A-Z0-9]{6,20}$/.test(trx)) return say('সঠিক TrxID লিখুন।');
    $('orderButton').disabled = true;
    const { error } = await app.db.rpc('place_order', {
      p_name: form.customer.value.trim(), p_mobile: form.mobile.value.trim(), p_address: form.address.value.trim(),
      p_zone: $('area').value === '70' ? 'dhaka' : 'outside', p_trx: trx, p_items: items,
    });
    $('orderButton').disabled = false;
    if (error) return say(error.code === '23505' ? 'এই TrxID আগে ব্যবহার হয়েছে।' : 'অর্ডার জমা হয়নি। তথ্য দেখে আবার চেষ্টা করুন।');
    items.forEach((i) => cart.delete('m' + i.id));
    form.reset();
    resetOrder();
    renderCart();
    say('অর্ডার পাওয়া গেছে। পেমেন্ট যাচাইয়ের পর বই পাঠানো হবে।');
  });
})();
