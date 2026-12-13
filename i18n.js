// Bangla / English choice. Pages are written in Bangla; for English, visible text is swapped phrase by phrase.
(() => {
  const KEY = 'ongkosir_lang';
  const lang = localStorage.getItem(KEY);
  const choose = (value) => { localStorage.setItem(KEY, value); location.reload(); };

  const box = document.createElement('dialog');
  box.className = 'w-[min(90vw,22rem)] rounded-2xl p-6 text-center';
  box.innerHTML = '<p class="text-lg font-bold">ভাষা বেছে নিন<br>Choose your language</p><div class="mt-4 grid grid-cols-2 gap-3"><button type="button" data-lang="bn" class="rounded-xl bg-slate-900 py-3 font-bold text-white">বাংলা</button><button type="button" data-lang="en" class="rounded-xl bg-sky-600 py-3 font-bold text-white">English</button></div>';
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (b) choose(b.dataset.lang); });

  const toggle = document.getElementById('langToggle');
  if (toggle) {
    toggle.textContent = lang === 'en' ? 'বাংলা' : 'EN';
    toggle.addEventListener('click', () => choose(lang === 'en' ? 'bn' : 'en'));
  }

  if (!lang) { document.body.appendChild(box); box.showModal(); }
  if (lang !== 'en') return;

  const words = {
    'খসড়া ডিজাইন: কোর্স, বই ও দাম সবই নমুনা। এখান থেকে কোনো অর্ডার বা টাকা জমা হয় না।': 'Draft design: courses, books and prices are samples. No order or money is taken here.',
    'কোর্স ও শিক্ষা উপকরণ': 'Courses and materials', '(খসড়া)': '(draft)',
    'দেখে বুঝি, বুঝে লিখি,': 'See and understand, understand and write,', 'লিখে শিখি': 'write and learn', 'দেখে বুঝি বুঝে লিখি লিখে শিখি': 'Observe Write Learn', 'দেখে বুঝি': 'See and understand', 'বুঝে লিখি': 'understand and write', 'আপনার শ্রেণি বেছে নিন': 'Choose your class',
    'নিম্ন মাধ্যমিক': 'Junior secondary', 'প্রাথমিক': 'Primary', '৯ম–১০ম শ্রেণি': 'Class 9–10', 'একাদশ–দ্বাদশ': 'Class 11–12',
    'ফ্রি লেকচার দেখুন': 'Watch free lectures', 'বই ও খাতা ঘরে বসে নিন': 'Books and notebooks at your door', 'পার্সেলে আপনার ঠিকানায়': 'Sent to your address by parcel',
    'ফ্রি Shorts': 'Free Shorts',
    'ফ্রি পাতা দেখুন': 'See free pages', 'নতুন ভিডিও ও রিল': 'New videos and reels', 'সবচেয়ে বেশি দেখা': 'Most watched', 'একটু পড়ে দেখুন, তারপর ই-বুক বা ছাপা কপি কার্টে নিন।': 'Have a look inside, then add the ebook or printed copy to your cart.', 'একটু পড়ে দেখুন': 'Look inside', 'কার্টে যোগ করুন': 'Add to cart', 'ই-বুক বা ছাপা কপি': 'Ebook or printed copy', 'ই-বুক': 'Ebook', 'ছাপা কপি': 'Printed copy', 'পেমেন্ট করুন': 'Pay', 'আপনার ID (যেমন ST-1001)': 'Your ID (e.g. ST-1001)', 'প্রবেশ করুন': 'Log in', 'ID ও password পেতে যোগাযোগ করুন:': 'To get an ID and password, call:', 'আপনার অভিভাবক ও শিক্ষক আপনার পড়ার অগ্রগতি দেখতে পারেন।': 'Your parent and teacher can see your study progress.', 'এখনো কোনো শিক্ষার্থী যুক্ত করা হয়নি। আমাদের সাথে যোগাযোগ করুন।': 'No student is linked yet. Please contact us.', 'ID বা password সঠিক নয়।': 'The ID or password is wrong.', 'লগইন করুন': 'Log in', 'আনা হচ্ছে…': 'Loading…', 'আপনার Student ID': 'Your Student ID', 'অভিভাবক বা শিক্ষককে এই ID দিন। আপনি অনুমতি দিলে তবেই তাঁরা দেখতে পাবেন।': 'Give this ID to your parent or teacher. They see nothing until you allow it.', 'অনুমতি দিন': 'Allow', 'সরান': 'Remove', 'শিক্ষার্থীর অনুমতির অপেক্ষায়': 'Waiting for the student to allow', 'গত ৩০ দিন': 'Last 30 days', 'বই পড়া:': 'Book reads:', 'সক্রিয় দিন:': 'Active days:', 'ভিডিও:': 'Videos:', 'কেনাকাটা': 'Purchases', 'এখনো কিছু নেই।': 'Nothing yet.', 'শিক্ষার্থী যুক্ত করুন': 'Add student', 'এই Student ID পাওয়া যায়নি।': 'That Student ID was not found.', 'শিক্ষার্থী': 'Student', 'অভিভাবক': 'Parent', 'Google দিয়ে লগইন': 'Log in with Google', 'অ্যাকাউন্ট': 'Account', 'অন্য পরিচয়ে দেখুন': 'Switch role', 'শিক্ষকের সুবিধা শীঘ্রই আসছে।': 'Teacher features are coming soon.', 'এই সুবিধা শীঘ্রই চালু হবে।': 'This is coming soon.', 'অভিভাবককে যুক্ত করতে একটি কোড বানিয়ে তাঁকে দিন। যুক্ত অভিভাবক:': 'Make a code and give it to your parent. Parents connected:', 'অভিভাবকের কোড বানান': 'Make a parent code', 'সব অভিভাবক সরান': 'Remove all parents', 'সন্তান যুক্ত করুন': 'Add my child', 'সন্তানের দেওয়া ৮ অক্ষরের কোড': '8-character code from your child', 'কোডটি সঠিক নয় বা মেয়াদ শেষ।': 'The code is wrong or expired.', 'কোড বানানো যায়নি।': 'Could not make a code.', 'এখনো কোনো কেনাকাটা নেই।': 'No purchases yet.', 'পাবলিক বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি': 'Public university admission preparation', 'চাকরির প্রস্তুতি': 'Job preparation', 'শীঘ্রই আসছে': 'Coming soon', 'ভর্তি': 'Admission', 'চাকরি': 'Jobs', 'Mentor হিসেবে যোগ দিন': 'Join as a mentor', 'পেইড ক্লাস শীঘ্রই আসছে।': 'Paid classes are coming soon.', 'পেইড ক্লাস': 'Paid classes', '▶ ফ্রি Reels': '▶ Free Reels', 'হোম': 'Home', 'কিনুন': 'Buy', 'মেনু': 'Menu',  'বই বেছে ঝুড়িতে রাখুন': 'Pick books and add them to the cart', 'যাচাইয়ের পর ই-বুক খুলবে, পার্সেল পাঠানো হবে': 'After checking, ebooks open and parcels are sent', 'বইয়ের দোকান': 'Book store', 'পার্সেলে অর্ডার শুধু ছাপা বইয়ের জন্য। ই-বুকের পাশে "পেমেন্ট করুন" চাপুন।': 'Parcel orders are for printed books only. For ebooks, press "Pay" beside the book.', 'অর্ডার দিতে আগে Login করুন।': 'Please log in to order.', 'সঠিক TrxID লিখুন।': 'Enter a valid TrxID.', 'এই TrxID আগে ব্যবহার হয়েছে।': 'This TrxID has already been used.', 'অর্ডার জমা হয়নি। তথ্য দেখে আবার চেষ্টা করুন।': 'The order was not sent. Check the details and try again.', 'অর্ডার পাওয়া গেছে। পেমেন্ট যাচাইয়ের পর বই পাঠানো হবে।': 'Order received. Books are sent after the payment is checked.', 'অর্ডার জমা দিন': 'Place order', 'নম্বরে': 'number,', 'bKash অ্যাপে': 'In the bKash app, use', 'দিয়ে': 'to', 'পেমেন্ট করে TrxID লিখুন।': 'then enter the TrxID.', 'বই শীঘ্রই আসছে।': 'Books are coming soon.', 'পুরো বই পড়ুন': 'Read the full book', 'PDF বই শীঘ্রই আসছে।': 'PDF books are coming soon.', 'কিছু পাতা ফ্রি দেখুন, পুরো বই পেমেন্টের পর।': 'See some pages free; the full book after payment.', 'পার্সেলে বই ও খাতা': 'Books and notebooks by parcel', 'বই খোলা হচ্ছে…': 'Opening the book…', 'বইটি এখন খোলা যাচ্ছে না।': 'The book cannot be opened now.', 'যাচাইয়ের পর পুরো বই খুলবে।': 'The full book opens after checking.', 'PDF বই': 'PDF books', 'পাওয়া গেছে। যাচাইয়ের পর খুলবে।': 'Received. It opens after checking.', 'এক মিনিটে একটি কৌশল। পাশে সরিয়ে দেখুন।': 'One trick in a minute. Swipe sideways.',
    'পুরো ক্লাস, বিনামূল্যে।': 'Full classes, free of charge.', 'ফ্রি ক্লাস': 'Free Class', 'ফ্রি লেকচার': 'Free lectures',
    'ভিডিও ভল্ট': 'Video Vault', 'শ্রেণি বেছে নিন। 🔒 চিহ্নের ভিডিও পেমেন্ট যাচাইয়ের পর খুলবে।': 'Choose a class. Videos marked 🔒 open after your payment is verified.',
    'এই শ্রেণির ভিডিওগুলো ফ্রি': 'Videos for this class are free', 'এই শ্রেণির ভিডিও শীঘ্রই আসছে।': 'Videos for this class are coming soon.',
    'সব ভিডিও (১ বছর)': 'all videos (1 year)', 'ভিডিও লেকচার': 'video lectures', 'নমুনা তালিকা': 'Sample list', 'টি ফ্রি,': ' free,', 'টি পেইড': ' paid',
    '✓ আনলক করা আছে': '✓ Unlocked', 'আনলক করুন': 'Unlock', 'সব ভিডিও': 'all videos',
    'বছরের পড়ার পরিকল্পনা (নমুনা)': 'Study plan for the year (sample)', 'জানুয়ারি – মে': 'January – May', 'জুলাই – অক্টোবর': 'July – October', 'নভেম্বর – ডিসেম্বর': 'November – December', 'জুন': 'June',
    'অধ্যায় ধরে লেকচার ও MCQ অনুশীলন': 'Chapter lectures and MCQ practice', 'মডেল টেস্ট ও দ্রুত রিভিশন': 'Model tests and quick revision', 'বাকি অধ্যায় ও সৃজনশীল সমাধান': 'Remaining chapters and creative questions', 'বোর্ড প্রশ্ন ও পরীক্ষার প্রস্তুতি': 'Board questions and exam preparation',
    'ভিডিও কোর্স': 'Video courses', 'কোর্স খুঁজুন...': 'Search courses...', 'কোর্স খুঁজুন': 'Search courses', 'কোনো কোর্স পাওয়া যায়নি।': 'No course found.',
    'সম্পূর্ণ ব্যাচ': 'Full batch', 'অনলাইন ব্যাচ': 'Online batch', 'বিস্তারিত দেখুন': 'Details', 'কম দেখুন': 'Show less', 'আরও দেখুন': 'Show more',
    'উচ্চতর গণিত': 'Higher Math', 'ত্রিকোণমিতি ও ম্যাট্রিক্স': 'Trigonometry and matrices', 'অ্যানিমেটেড ভিডিও লেকচার (নমুনা তালিকা)': 'Animated video lectures (sample list)', 'অ্যানিমেটেড ভিডিও লেকচার': 'Animated video lectures', 'অধ্যায়ভিত্তিক MCQ অনুশীলন': 'Chapter-wise MCQ practice',
    'বীজগণিত ও জ্যামিতি': 'Algebra and geometry', 'খাতায় লেখার নিয়ম': 'How to write answers', 'SSC গণিত প্র্যাকটিস বই': 'SSC Math practice book', 'HSC ত্রিকোণমিতি বই': 'HSC Trigonometry book', 'SSC গণিত': 'SSC Math',
    'ত্রিকোণমিতিক অনুপাত': 'Trigonometric ratios', 'কোণ ও রেডিয়ান': 'Angles and radians', 'যৌগিক কোণ': 'Compound angles', 'বোর্ড প্রশ্ন সমাধান': 'Board question solutions',
    'ম্যাট্রিক্সের ধারণা': 'Idea of a matrix', 'যোগ ও গুণ': 'Addition and multiplication', 'বিপরীত ম্যাট্রিক্স': 'Inverse matrix', 'SSC বীজগণিত': 'SSC Algebra', 'SSC জ্যামিতি': 'SSC Geometry',
    'বীজগাণিতিক রাশি': 'Algebraic expressions', 'সূত্রের প্রয়োগ': 'Using formulas', 'উৎপাদক': 'Factors', 'সৃজনশীল প্রশ্ন': 'Creative questions', 'রেখা ও কোণ': 'Lines and angles', 'উপপাদ্য লেখার নিয়ম': 'Writing theorems',
    'ভগ্নাংশ ও দশমিক': 'Fractions and decimals', 'ভগ্নাংশ কী': 'What is a fraction', 'যোগ ও বিয়োগ': 'Addition and subtraction', 'গুণ ও ভাগ': 'Multiplication and division', 'দশমিক': 'Decimals', 'মজার পাটিগণিত': 'Fun arithmetic', 'সংখ্যা চেনা': 'Knowing numbers', 'যোগ-বিয়োগ': 'Adding and subtracting', 'নামতা': 'Times tables', 'ছোট সমস্যা': 'Small problems',
    'ত্রিকোণমিতি': 'Trigonometry', 'ম্যাট্রিক্স': 'Matrices', 'নির্ণায়ক': 'Determinants', 'ত্রিভুজ': 'Triangles', 'বৃত্ত': 'Circles',
    'পরের সংখ্যা কত?': 'What comes next?', 'অসীম ধারার যোগফল a/(1−r) কেন?': 'Why is the infinite sum a/(1−r)?', 'ত্রিভুজের তিন কোণের যোগফল ১৮০° কেন?': 'Why do triangle angles add to 180°?', '-এর শর্টকাট': ' shortcut', '৬টা দাগে': 'in 6 strokes', 'পিথাগোরাসের উপপাদ্যের প্রমাণ': 'Proof of the Pythagorean theorem', 'ব্যাসার্ধ দ্বিগুণ হলে ক্ষেত্রফল কত গুণ?': 'Double the radius: how much more area?', 'ছোট্ট গাউস যা পেরেছিল': 'What young Gauss did', 'সূত্র মুখস্থ নয়, গুনে প্রমাণ': 'Count it, do not memorise it', 'রক্ত যায় কোথায়?': 'Where does blood go?', 'অনুশীলনী ৭.৪': 'Exercise 7.4',
    'বই ও খাতা': 'Books', 'অঙ্ক খাতা (৩টি)': 'Math notebooks (3)', 'সূত্র কার্ড সেট': 'Formula card set', 'ডেলিভারি চার্জ: ঢাকায়': 'Delivery charge: in Dhaka', 'ঢাকার বাইরে ৳': 'outside Dhaka ৳',
    'যেভাবে কিনবেন': 'How to buy', 'কোর্স বা বই বেছে ঝুড়িতে রাখুন': 'Pick a course or book and add it to the cart', 'বই থাকলে ঠিকানা দিন': 'Give your address for books', 'করে TrxID জমা দিন': 'and submit the TrxID', 'যাচাইয়ের পর কোর্স চালু হবে, পার্সেল পাঠানো হবে': 'After checking, the course opens and the parcel is sent',
    'ঝুড়িতে রাখুন': 'Add to cart', 'আপনার ঝুড়ি': 'Your cart', 'ঝুড়ি খালি।': 'The cart is empty.', 'ঝুড়ি': 'Cart', 'বাদ দিন': 'Remove', 'মোট:': 'Total:', '(ডেলিভারি': '(delivery', 'সহ)': 'included)', 'বন্ধ করুন': 'Close',
    'প্রাপকের নাম': 'Receiver name', 'মোবাইল নম্বর': 'Mobile number', 'ঢাকার ভেতরে': 'Inside Dhaka', 'ঢাকার বাইরে': 'Outside Dhaka', 'পুরো ঠিকানা: বাসা, রাস্তা, থানা, জেলা': 'Full address: house, road, thana, district', 'পরের ধাপ: পেমেন্ট': 'Next: payment', 'এটি খসড়া। অর্ডার ও পেমেন্টের অংশ এখনো যুক্ত করা হয়নি।': 'This is a draft. Ordering and payment are not connected yet.',
    'আমাদের মোবাইল অ্যাপ': 'Our mobile app', 'শিক্ষক হিসেবে যোগ দিন': 'Join as a teacher', 'অ্যাফিলিয়েট রেজিস্ট্রেশন': 'Affiliate registration', 'অ্যাফিলিয়েট ভেরিফিকেশন': 'Affiliate verification', 'প্রাইভেসি পলিসি': 'Privacy policy', 'রিফান্ড পলিসি': 'Refund policy', 'ব্যবহারকারীর শর্তাবলি': 'Terms of use', 'চাকরি প্রস্তুতি কোর্স': 'Job preparation courses', 'সার্টিফিকেট ভেরিফাই': 'Verify a certificate', 'ফ্রি ডাউনলোড': 'Free downloads', 'অন্যান্য': 'Others', 'কোম্পানি': 'Company', 'শীঘ্রই': 'soon',
    'আমাদের যোগাযোগ মাধ্যম': 'Contact us', 'কল করুন:': 'Call:', 'নম্বর দেওয়া হবে': 'number coming', 'ইমেইল:': 'Email:', 'স্বত্ব ©': '©', 'কর্তৃক সর্বস্বত্ব সংরক্ষিত': '— all rights reserved',
    'শিক্ষকের নাম': 'Teacher name', 'বিষয় ও যোগ্যতা': 'Subject and qualification', 'লগইন করুন': 'log in', 'লগইন এখন চালু নেই।': 'Login is not available now.', 'লগইন': 'Login',
    'এই ভিডিওটি পেইড।': 'This video is paid.', '-এর পেমেন্ট যাচাই হলে খুলবে।': ': it opens after that payment is verified.', 'ভিডিওটি এখন খোলা যাচ্ছে না।': 'This video cannot be opened now.', 'নমুনা: আসল ভিডিও যোগ করলে এখানে চলবে': 'Sample: the real video will play here',
    'পেমেন্ট জমা দিতে আগে': 'To submit a payment, first', 'দিয়ে লগইন': 'login', 'থেকে': 'to', 'মার্চেন্ট নম্বরে': 'merchant number, pay', 'পেমেন্ট করুন, তারপর TrxID দিন। যাচাইয়ের পর ভিডিও খুলবে।': 'then give the TrxID. Videos open after checking.', 'যে নম্বর থেকে পাঠিয়েছেন': 'Number you paid from', 'TrxID জমা দিন': 'Submit TrxID', 'শিক্ষার্থী': 'Student', 'অভিভাবক': 'Parent', 'শিক্ষক': 'Teacher', 'ফোন:': 'Phone:',
    'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।': 'Enter a correct 11-digit mobile number.', 'সঠিক TrxID দিন (৬–২০ অক্ষর বা সংখ্যা)।': 'Enter a correct TrxID (6–20 letters or digits).', 'পাঠানো হচ্ছে…': 'Sending…', 'পাওয়া গেছে। যাচাইয়ের পর ভিডিও খুলবে।': 'Received. Videos open after checking.', 'এই TrxID আগেই জমা দেওয়া হয়েছে।': 'This TrxID has already been submitted.', 'পাঠানো যায়নি। আবার চেষ্টা করুন।': 'Could not send. Try again.',
    'অধ্যায়': 'Chapter', 'ক্লাস': 'Class', 'নমুনা': 'sample', 'ভিডিও': 'Videos', 'কোর্স': 'Courses', 'ফ্রি': 'Free', 'লক': 'Locked', 'খোলা': 'Open', 'সব': 'All'
  };
  Object.assign(words, window.I18N_WORDS || {});
  const keys = Object.keys(words).sort((a, b) => b.length - a.length);
  const english = (text) => {
    let out = text;
    for (const key of keys) if (out.includes(key)) out = out.split(key).join(words[key]);
    return out.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));
  };
  const BANGLA = /[ঀ-৿]/;
  function translate(node) {
    if (node.nodeType === 3) {
      if (!BANGLA.test(node.nodeValue) || node.parentElement?.closest('script, style, #langToggle, .keep-bn')) return;
      const next = english(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    } else if (node.nodeType === 1) {
      for (const name of ['placeholder', 'title', 'aria-label']) {
        if (BANGLA.test(node.getAttribute(name) || '')) node.setAttribute(name, english(node.getAttribute(name)));
      }
      node.childNodes.forEach(translate);
    }
  }
  // index.html has its own lecture language buttons. Start them in English, and leave the
  // lecture untranslated when the visitor asks for the Bangla version of it.
  const lectureEn = document.getElementById('btnLangEn'), lectureBn = document.getElementById('btnLangBn');
  const keepBangla = (on) => ['probPromptLabel', 'probConceptBadge', 'leftConceptStage', 'leftActionPill', 'rightCopyStage', 'voiceoverHint']
    .forEach((id) => document.getElementById(id)?.classList.toggle('keep-bn', on));
  lectureBn?.addEventListener('click', () => keepBangla(true), true);
  lectureEn?.addEventListener('click', () => keepBangla(false), true);
  document.documentElement.lang = 'en';
  document.title = english(document.title);
  translate(document.body);
  new MutationObserver((changes) => changes.forEach((c) => (c.type === 'characterData' ? translate(c.target) : c.addedNodes.forEach(translate))))
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  lectureEn?.click();
})();
