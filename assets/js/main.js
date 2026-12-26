const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Menu ---------- */
const menu = $('#menu');
menu.addEventListener('click', () => {
  const open = $('#nav').classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? 'Close' : 'Menu';
});
$('#year').textContent = new Date().getFullYear();

/* ---------- Home: project slideshow in the D frame ---------- */
const hero = $('#hero');
if (hero) {
  const pics = $$('.dframe img', hero);
  const tabs = $$('.hero__tabs button', hero);
  const pause = $('#heroPause');
  let i = 0, timer = 0, playing = !calm;
  const go = (n) => {
    i = (n + pics.length) % pics.length;
    pics.forEach((p, k) => {
      p.classList.toggle('on', k === i);
      if (k === i) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true');
    });
    tabs.forEach((t, k) => { t.classList.toggle('on', k === i); t.setAttribute('aria-pressed', k === i); });
  };
  const run = () => {
    clearTimeout(timer);
    hero.classList.toggle('playing', playing);
    hero.classList.toggle('paused', !playing);
    pause.setAttribute('aria-label', playing ? 'Pause the slideshow' : 'Play the slideshow');
    if (playing) timer = setTimeout(() => { go(i + 1); run(); }, 5500);
  };
  tabs.forEach((t, k) => t.addEventListener('click', () => { playing = false; go(k); run(); }));
  pause.addEventListener('click', () => { playing = !playing; run(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else run(); });
  addEventListener('load', () => pics.forEach((p) => { p.loading = 'eager'; }));
  run();
}

const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Home: drafting lines that follow the cursor ---------- */
if (hero && mouse && !calm) {
  const x = $('.cross--x', hero), y = $('.cross--y', hero);
  hero.addEventListener('pointermove', (e) => {
    const box = hero.getBoundingClientRect();
    x.style.transform = `translateY(${e.clientY - box.top}px)`;
    y.style.transform = `translateX(${e.clientX - box.left}px)`;
    hero.classList.add('live');
  });
  hero.addEventListener('pointerleave', () => hero.classList.remove('live'));
}

/* ---------- Home: picture preview beside the cursor on service rows ---------- */
const rows = $$('[data-pic]');
if (rows.length && mouse) {
  const peek = new Image();
  peek.className = 'peek';
  peek.alt = '';
  document.body.append(peek);
  rows.forEach((row) => {
    row.addEventListener('pointerenter', () => { peek.src = row.dataset.pic; peek.classList.add('on'); });
    row.addEventListener('pointerleave', () => peek.classList.remove('on'));
    row.addEventListener('pointermove', (e) => {
      const left = Math.min(e.clientX + 28, innerWidth - 320), top = Math.min(Math.max(e.clientY - 112, 90), innerHeight - 240);
      peek.style.transform = `translate(${left}px, ${top}px)`;
    });
  });
}

/* ---------- Rise into place on scroll ---------- */
if (!calm) {
  const watch = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); watch.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.tile, .band h2, .halves h2, .steps li, .rated__n, .rated li, .cta, .svc__pic, .story > *, .prin dl div, .concepts figure, .shop').forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('wait');
    watch.observe(el);
  });
}

/* ---------- Services: highlight the current section ---------- */
const jump = $$('.jump a');
if (jump.length) {
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    jump.forEach((a) => a.classList.toggle('on', a.hash === '#' + e.target.id));
    const on = $('.jump a.on');
    on.parentElement.scrollTo({ left: on.offsetLeft - 40, behavior: calm ? 'auto' : 'smooth' });
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('.svc').forEach((s) => seen.observe(s));
}

/* ---------- Image viewer ----------
   Galleries come from the #galleries JSON in the page. Pictures live in
   /assets/img/work/<slug>/01.jpg, 02.jpg, and so on. */
const viewer = $('#viewer');
if (viewer) {
  const data = JSON.parse($('#galleries').textContent);
  const img = $('#vImg'), text = $('#vText'), thumbs = $('#vThumbs');
  let list = [], at = 0, shown = null;
  const make = (tag, str) => { const el = document.createElement(tag); el.textContent = str; return el; };
  const show = (n) => {
    at = (n + list.length) % list.length;
    const { src, set, k } = list[at];
    img.src = src;
    img.alt = `${set.title}, image ${k} of ${set.n}`;
    $('#vCount').textContent = `${at + 1} of ${list.length}`;
    if (shown !== set) {
      shown = set;
      text.replaceChildren(make('h2', set.title), make('p', set.text));
      if (set.did) { const ul = document.createElement('ul'); set.did.forEach((d) => ul.append(make('li', d))); text.append(ul); }
    }
    [...thumbs.children].forEach((b, k2) => b.classList.toggle('on', k2 === at));
  };
  const open = (name, start) => {
    shown = null;
    list = data[name].flatMap((set) => Array.from({ length: set.n }, (_, k) => ({ set, k: k + 1, src: `/assets/img/work/${set.slug}/${String(k + 1).padStart(2, '0')}.jpg` })));
    thumbs.replaceChildren(...list.map((x, n) => {
      const b = document.createElement('button'), t = new Image();
      b.type = 'button'; b.setAttribute('aria-label', `Show image ${n + 1}`);
      t.loading = 'lazy'; t.alt = ''; t.src = x.src;
      b.append(t); b.addEventListener('click', () => show(n));
      return b;
    }));
    show(start);
    viewer.showModal();
    document.body.style.overflow = 'hidden';
  };
  $$('[data-open]').forEach((b) => b.addEventListener('click', () => open(b.dataset.open, Number(b.dataset.start))));
  $$('[data-step]', viewer).forEach((b) => b.addEventListener('click', () => show(at + Number(b.dataset.step))));
  $('[data-close]', viewer).addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => { document.body.style.overflow = ''; });
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  let x0 = null;
  img.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  img.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1));
  });
}

/* ---------- Contact form ----------
   Sent to CONTACT_EMAIL through FormSubmit (formsubmit.co). The first message triggers
   a one-time activation email. If sending fails, the visitor's email app opens instead. */
const CONTACT_EMAIL = 'hello@deveignagency.com';
const form = $('#contactForm');
if (form) {
  const status = $('#formStatus');
  const say = (msg, cls = '') => { status.textContent = msg; status.className = cls; };
  const wanted = new URLSearchParams(location.search).get('service');
  const option = [...form.service.options].find((o) => o.dataset.id === wanted);
  if (option) option.selected = true;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      say('Please add your name, a valid email and a few project details.', 'err');
      form.querySelector(':invalid').focus();
      return;
    }
    const d = Object.fromEntries(new FormData(form));
    if (d._honey) return;
    delete d._honey;
    const button = $('button[type=submit]', form);
    button.disabled = true;
    say('Sending…');
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...d, _subject: `New project inquiry from ${d.name} — Deveign Agency website`, _replyto: d.email, _template: 'table' }),
      });
      const out = await res.json();
      if (!res.ok || String(out.success) === 'false') throw new Error(out.message);
      form.reset();
      say('Thanks, your message is on its way. We usually reply within 24 hours.', 'ok');
    } catch {
      const body = `Name: ${d.name}\nEmail: ${d.email}\nService: ${d.service}\nBudget: ${d.budget}\n\n${d.message}`;
      say(`That did not send, so we are opening your email app. You can also write to ${CONTACT_EMAIL}.`, 'err');
      location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('New project inquiry')}&body=${encodeURIComponent(body)}`;
    } finally {
      button.disabled = false;
    }
  });
}
