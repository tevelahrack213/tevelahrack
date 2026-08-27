/* =========================================================
   לירון · סטודיו פילאטיס — לוגיקת הדף
   ========================================================= */

/* ---------------------------------------------------------
   1. פרטי הקשר — לירון, זה המקום היחיד לעדכן פרטים!
   --------------------------------------------------------- */
const CONTACT = {
  phone:     '050-000-0000',                 // מספר לתצוגה
  phoneRaw:  '972500000000',                 // מספר בפורמט בינלאומי לוואטסאפ (בלי + ובלי 0 מוביל)
  email:     'liron@pilates.co.il',
  address:   'רחוב הזית 12, תל אביב',
  instagram: 'https://instagram.com/',       // הכניסי כאן את הקישור לפרופיל
};

/* ---------------------------------------------------------
   2. עזרים
   --------------------------------------------------------- */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const waHref = (text) =>
  `https://wa.me/${CONTACT.phoneRaw}?text=${encodeURIComponent(text)}`;

/* ---------------------------------------------------------
   3. הזרקת פרטי הקשר לתוך הדף
   --------------------------------------------------------- */
function injectContact() {
  $$('[data-field="phone"]').forEach(el => el.textContent = CONTACT.phone);
  $$('[data-field="email"]').forEach(el => el.textContent = CONTACT.email);
  $$('[data-field="address"]').forEach(el => el.textContent = CONTACT.address);
  $$('[data-field="phone-link"]').forEach(el => el.href = `tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`);
  $$('[data-field="email-link"]').forEach(el => el.href = `mailto:${CONTACT.email}`);
  $$('[data-field="instagram-link"]').forEach(el => el.href = CONTACT.instagram);

  const wa = waHref('היי לירון! הגעתי דרך האתר ואשמח לשמוע על שיעור ניסיון 🌿');
  $$('[data-field="whatsapp-link"]').forEach(el => el.href = wa);
  const fab = $('#fabWa'); if (fab) fab.href = wa;

  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();
}

/* ---------------------------------------------------------
   4. מסך פתיחה
   --------------------------------------------------------- */
function initPreloader() {
  const pre = $('#preloader');
  if (!pre) return;
  const hide = () => pre.classList.add('is-done');
  window.addEventListener('load', () => setTimeout(hide, reduceMotion ? 0 : 550));
  setTimeout(hide, 2600); // רשת ביטחון
}

/* ---------------------------------------------------------
   5. ניווט: הצמדה, תפריט מובייל, קישור פעיל
   --------------------------------------------------------- */
function initNav() {
  const nav     = $('#nav');
  const burger  = $('#burger');
  const links   = $('#navLinks');
  const anchors = $$('#navLinks a');

  const closeMenu = () => {
    links.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'פתיחת תפריט');
    document.body.style.overflow = '';
  };

  burger.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'סגירת תפריט' : 'פתיחת תפריט');
    document.body.style.overflow = open ? 'hidden' : '';
  });

  anchors.forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', () => { if (window.innerWidth > 760) closeMenu(); });

  // הדגשת הסקשן הנוכחי
  const sections = anchors
    .map(a => a.getAttribute('href'))
    .filter(h => h && h.startsWith('#'))
    .map(h => document.querySelector(h))
    .filter(Boolean);

  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      anchors.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
  sections.forEach(s => spy.observe(s));

  const onScroll = () => nav.classList.toggle('is-stuck', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------------------------------------------------------
   6. פס התקדמות גלילה + כפתור חזרה למעלה
   --------------------------------------------------------- */
function initScrollUI() {
  const bar   = $('#scrollProgress span');
  const toTop = $('#toTop');

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (bar) bar.style.width = `${pct}%`;
    if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 600);
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);

  toTop?.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  );
}

/* ---------------------------------------------------------
   7. אנימציות חשיפה בגלילה
   --------------------------------------------------------- */
function initReveal() {
  const items = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const delay = Number(entry.target.dataset.delay || 0);
      setTimeout(() => entry.target.classList.add('is-in'), delay);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -60px 0px' });
  items.forEach(el => io.observe(el));
}

/* ---------------------------------------------------------
   8. ספירת מספרים
   --------------------------------------------------------- */
function initCounters() {
  const nums = $$('[data-count]');
  if (!nums.length) return;

  const run = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }

    const duration = 1500;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => { if (e.isIntersecting) { run(e.target); obs.unobserve(e.target); } });
  }, { threshold: 0.5 });
  nums.forEach(n => io.observe(n));
}

/* ---------------------------------------------------------
   9. פרלקסה עדינה בהירו
   --------------------------------------------------------- */
function initParallax() {
  const items = $$('[data-parallax]');
  if (reduceMotion || !items.length) return;

  let ticking = false;
  const apply = () => {
    const y = window.scrollY;
    items.forEach(el => {
      el.style.transform = `translate3d(0, ${y * Number(el.dataset.parallax)}px, 0)`;
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(apply); ticking = true; }
  }, { passive: true });
}

/* ---------------------------------------------------------
   10. סליידר המלצות
   --------------------------------------------------------- */
function initSlider() {
  const track = $('#tTrack');
  if (!track) return;
  const slides = $$('.slide', track);
  const dotsBox = $('#tDots');
  let index = 0;
  let timer = null;

  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', `המלצה ${i + 1}`);
    b.addEventListener('click', () => { go(i); restart(); });
    dotsBox.appendChild(b);
  });
  const dots = $$('button', dotsBox);

  function go(i) {
    index = (i + slides.length) % slides.length;
    // RTL: הזזה חיובית מזיזה את הרצועה לכיוון הנכון
    track.style.transform = `translateX(${index * 100}%)`;
    dots.forEach((d, n) => {
      d.classList.toggle('is-active', n === index);
      d.setAttribute('aria-selected', String(n === index));
    });
  }

  const next = () => go(index + 1);
  const prev = () => go(index - 1);

  $('#tNext')?.addEventListener('click', () => { next(); restart(); });
  $('#tPrev')?.addEventListener('click', () => { prev(); restart(); });

  function restart() {
    clearInterval(timer);
    if (!reduceMotion) timer = setInterval(next, 7000);
  }

  // מחוות מגע
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; clearInterval(timer); }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 45) (dx > 0 ? prev : next)();
    restart();
  }, { passive: true });

  // מקלדת
  const slider = $('.slider');
  slider?.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { prev(); restart(); }
    if (e.key === 'ArrowLeft')  { next(); restart(); }
  });

  // עצירה בריחוף
  slider?.addEventListener('mouseenter', () => clearInterval(timer));
  slider?.addEventListener('mouseleave', restart);

  go(0);
  restart();
}

/* ---------------------------------------------------------
   11. אקורדיון שאלות נפוצות
   --------------------------------------------------------- */
function initAccordion() {
  const accs = $$('.acc');

  const close = (acc) => {
    acc.classList.remove('is-open');
    $('.acc__head', acc).setAttribute('aria-expanded', 'false');
    $('.acc__body', acc).style.maxHeight = null;
  };
  const open = (acc) => {
    acc.classList.add('is-open');
    $('.acc__head', acc).setAttribute('aria-expanded', 'true');
    const body = $('.acc__body', acc);
    body.style.maxHeight = `${body.scrollHeight}px`;
  };

  accs.forEach(acc => {
    $('.acc__head', acc).addEventListener('click', () => {
      const isOpen = acc.classList.contains('is-open');
      accs.forEach(close);
      if (!isOpen) open(acc);
    });
  });

  // שמירה על גובה נכון בשינוי רוחב המסך
  window.addEventListener('resize', () => {
    accs.filter(a => a.classList.contains('is-open')).forEach(a => {
      const body = $('.acc__body', a);
      body.style.maxHeight = `${body.scrollHeight}px`;
    });
  });
}

/* ---------------------------------------------------------
   12. טופס יצירת קשר
   --------------------------------------------------------- */
function initForm() {
  const form = $('#contactForm');
  if (!form) return;

  const nameEl  = $('#fName');
  const phoneEl = $('#fPhone');
  const okEl    = $('#fOk');
  const typeEl  = $('#fType');
  const msgEl   = $('#fMsg');

  const setErr = (input, message) => {
    const field = input.closest('.field');
    if (field) {
      field.classList.toggle('has-err', Boolean(message));
      const err = $('[data-err]', field);
      if (err) err.textContent = message || '';
    }
  };

  const validPhone = (v) => /^0\d{1,2}[-\s]?\d{3}[-\s]?\d{4}$/.test(v.trim());

  [nameEl, phoneEl].forEach(el =>
    el.addEventListener('input', () => setErr(el, ''))
  );
  okEl.addEventListener('change', () => { $('#okErr').textContent = ''; });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;

    if (nameEl.value.trim().length < 2) { setErr(nameEl, 'נשמח לדעת איך לפנות אלייך'); ok = false; }
    if (!validPhone(phoneEl.value))     { setErr(phoneEl, 'מספר טלפון ישראלי תקין, למשל 050-1234567'); ok = false; }
    if (!okEl.checked)                  { $('#okErr').textContent = 'צריך לאשר כדי שאוכל לחזור אלייך'; ok = false; }

    if (!ok) {
      form.querySelector('.has-err input, .has-err select')?.focus();
      return;
    }

    // הודעה מוכנה לוואטסאפ עם כל הפרטים
    const lines = [
      `היי לירון! שמי ${nameEl.value.trim()}.`,
      `מעניין אותי: ${typeEl.value}.`,
      msgEl.value.trim() ? `קצת עליי: ${msgEl.value.trim()}` : '',
      `הטלפון שלי: ${phoneEl.value.trim()}`,
    ].filter(Boolean);

    const link = $('#waLink');
    if (link) link.href = waHref(lines.join('\n'));

    // שמירה מקומית כגיבוי עד שיחובר שירות טפסים
    try {
      const saved = JSON.parse(localStorage.getItem('liron_leads') || '[]');
      saved.push({
        name: nameEl.value.trim(), phone: phoneEl.value.trim(),
        type: typeEl.value, message: msgEl.value.trim(), at: new Date().toISOString(),
      });
      localStorage.setItem('liron_leads', JSON.stringify(saved));
    } catch { /* אחסון חסום — לא קריטי */ }

    $('#formSuccess').hidden = false;
  });
}

/* ---------------------------------------------------------
   13. גלילה חלקה עם קיזוז לניווט הדביק
   --------------------------------------------------------- */
function initSmoothAnchors() {
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = ($('#nav')?.offsetHeight || 70) + 12;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
  });
}

/* ---------------------------------------------------------
   הפעלה
   --------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  injectContact();
  initPreloader();
  initNav();
  initScrollUI();
  initReveal();
  initCounters();
  initParallax();
  initSlider();
  initAccordion();
  initForm();
  initSmoothAnchors();
});
