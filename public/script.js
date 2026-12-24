const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

// Theme toggle
$('#themeBtn').addEventListener('click', () => {
  const current = root.dataset.theme || 'dark';
  root.dataset.theme = current === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
});

// Mobile menu
const menuBtn = $('#menuBtn');
const navLinks = $('#navLinks');
const setMenu = (open) => {
  navLinks.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
};
menuBtn.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
navLinks.addEventListener('click', (e) => { if (e.target.tagName === 'A') setMenu(false); });

// Highlight the nav link for the section in view
const spy = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach(({ target }) => {
    $$('#navLinks a').forEach((a) => a.classList.toggle('active', a.hash === '#' + target.id));
  });
}, { rootMargin: '-40% 0px -55% 0px' });
$$('section[id]').forEach((s) => spy.observe(s));

// Hero test run animation
const checks = $$('#runList li');
const summary = $('#runSum');
let timers = [];
function run() {
  timers.forEach(clearTimeout);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  checks.forEach((li) => li.classList.add('pending'));
  summary.textContent = 'Running…';
  timers = checks.map((li, i) => setTimeout(() => {
    li.classList.remove('pending');
    if (i === checks.length - 1) summary.textContent = `${checks.length} checks · ${checks.length} passed · 0 failed`;
  }, 350 * (i + 1)));
}
$('#rerunBtn').addEventListener('click', run);
run();

// Project filter
$$('.filters button').forEach((btn) => btn.addEventListener('click', () => {
  const { filter } = btn.dataset;
  $$('.filters button').forEach((b) => b.setAttribute('aria-pressed', b === btn));
  $$('.project').forEach((p) => {
    p.hidden = filter !== 'all' && !p.dataset.platform.split(' ').includes(filter);
  });
}));

// Copy email
const copyBtn = $('#copyBtn');
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copyBtn.dataset.copy);
    copyBtn.textContent = 'Copied ✓';
  } catch (e) {
    copyBtn.textContent = 'Copy failed';
  }
  setTimeout(() => { copyBtn.textContent = 'Copy email'; }, 2000);
});

// Contact form: send without leaving the page
const form = $('#contactForm');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = form.querySelector('[type="submit"]');
  const status = $('#formStatus');
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    const res = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      signal: AbortSignal.timeout(30000), // never leave the visitor on "Sending…"
    });
    const data = await res.json();
    // the service returns success as a string
    if (!res.ok || String(data.success) !== 'true') throw new Error(data.message);
    form.reset();
    status.textContent = 'Thanks! Your message has been sent.';
  } catch (err) {
    status.textContent = 'Could not send the message. Please email monusahu2811@gmail.com directly.';
  }
  button.disabled = false;
});

$('#year').textContent = new Date().getFullYear();

// Scroll reveal and number count-up
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const onView = (elements, action) => {
    const observer = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach(({ target }) => {
        observer.unobserve(target);
        action(target);
      });
    }, { threshold: 0.15 });
    elements.forEach((el) => observer.observe(el));
  };

  const blocks = $$('.section > .eyebrow, .section > h2, .big, .flow li, .card, .contact, .stats div');
  blocks.forEach((el) => {
    // stagger siblings so groups appear one after another
    el.style.setProperty('--delay', `${([...el.parentElement.children].indexOf(el) % 5) * 0.08}s`);
    el.classList.add('reveal');
  });
  onView(blocks, (el) => el.classList.add('in'));

  // the year is left as it is
  onView($$('.stats strong').filter((el) => Number(el.textContent) < 100), (el) => {
    const end = Number(el.textContent);
    let start;
    const step = (now) => {
      start ??= now;
      const progress = Math.min((now - start) / 900, 1);
      el.textContent = Math.round(end * progress);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// Scroll progress bar
const setProgress = () => {
  const max = root.scrollHeight - innerHeight;
  root.style.setProperty('--scroll', max > 0 ? Math.min(scrollY / max, 1) : 0);
};
addEventListener('scroll', setProgress, { passive: true });
setProgress();

// Mouse effects and the bug, only when motion is welcome
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  $$('.card').forEach((card) => card.addEventListener('pointermove', (e) => {
    const box = card.getBoundingClientRect();
    card.style.setProperty('--x', `${e.clientX - box.left}px`);
    card.style.setProperty('--y', `${e.clientY - box.top}px`);
  }));

  // tilt the test-run card towards the pointer
  const hero = $('.hero');
  const runner = $('.runner');
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = runner.getBoundingClientRect();
    const x = (e.clientX - box.left - box.width / 2) / innerWidth;
    const y = (e.clientY - box.top - box.height / 2) / innerHeight;
    runner.style.rotate = `${-y} ${x} 0 ${Math.min(Math.hypot(x, y) * 12, 7)}deg`;
  });
  hero.addEventListener('pointerleave', () => { runner.style.rotate = ''; });

  const bug = $('#bug');
  const toast = $('#toast');
  let caught = 0;
  bug.hidden = false;
  bug.addEventListener('click', () => {
    caught += 1;
    bug.hidden = true;
    toast.textContent = `Bug #${caught} caught and logged`;
    setTimeout(() => { toast.textContent = ''; }, 2500);
    setTimeout(() => { bug.hidden = false; }, 6000);
  });
}
