// Extra motion, skipped entirely for visitors who prefer reduced motion
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const hero = document.querySelector('.hero');
  const accent = () => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();

  // Typing line under the headline
  const line = document.createElement('p');
  line.className = 'typed';
  line.setAttribute('aria-hidden', 'true');
  const text = document.createElement('span');
  line.append(text);
  hero.querySelector('h1').after(line);
  const words = ['regression testing', 'boundary value analysis', 'Android app testing', 'API validation', 'defect reporting'];
  let word = 0, length = 0, deleting = false;
  (function type() {
    length += deleting ? -1 : 1;
    text.textContent = words[word].slice(0, length);
    let wait = deleting ? 35 : 75;
    if (!deleting && length === words[word].length) { deleting = true; wait = 1500; }
    else if (deleting && length === 0) { deleting = false; word = (word + 1) % words.length; wait = 300; }
    setTimeout(type, wait);
  })();

  // Connected dots drifting behind a section, pulled towards the mouse
  const net = (hero) => {
  const canvas = document.createElement('canvas');
  canvas.className = 'net';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d');
  let dots = [], width = 0, height = 0, visible = true, mouse = null;
  const resize = () => {
    width = canvas.width = hero.clientWidth;
    height = canvas.height = hero.clientHeight;
    dots = Array.from({ length: Math.min(70, Math.round(width / 18)) }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45,
    }));
  };
  const draw = () => {
    if (visible) {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = ctx.strokeStyle = accent();
      dots.forEach((d, i) => {
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > width) d.vx *= -1;
        if (d.y < 0 || d.y > height) d.vy *= -1;
        ctx.globalAlpha = 0.6;
        ctx.beginPath(); ctx.arc(d.x, d.y, 1.8, 0, 7); ctx.fill();
        const others = mouse ? [...dots.slice(i + 1), mouse] : dots.slice(i + 1);
        others.forEach((o) => {
          const gap = Math.hypot(d.x - o.x, d.y - o.y);
          if (gap > 120) return;
          ctx.globalAlpha = (1 - gap / 120) * 0.35;
          ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(o.x, o.y); ctx.stroke();
        });
      });
    }
    requestAnimationFrame(draw);
  };
  hero.addEventListener('pointermove', (e) => {
    const box = canvas.getBoundingClientRect();
    mouse = { x: e.clientX - box.left, y: e.clientY - box.top };
  });
  hero.addEventListener('pointerleave', () => { mouse = null; });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(hero);
  new ResizeObserver(resize).observe(hero);
  draw();
  };
  net(hero);
  net(document.querySelector('.intro'));

  // Testing symbols floating around the name
  const intro = document.querySelector('.intro');
  ['🐞', '✓', '</>', '⚙', '✓', '🔍'].forEach((symbol, i) => {
    const el = document.createElement('span');
    el.className = `orbit o${i + 1}`;
    el.setAttribute('aria-hidden', 'true');
    el.textContent = symbol;
    intro.append(el);
  });

  // The intro drifts up and fades as you scroll away
  const fade = () => {
    const progress = Math.min(scrollY / intro.offsetHeight, 1);
    intro.style.opacity = 1 - progress * 0.9;
    intro.style.translate = `0 ${progress * 80}px`;
  };
  addEventListener('scroll', fade, { passive: true });
  fade();

  // Soft glow that follows the mouse
  const glow = document.createElement('div');
  glow.className = 'glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.append(glow);
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') glow.style.cssText = `opacity:1;transform:translate(${e.clientX}px, ${e.clientY}px)`;
  }, { passive: true });

  // Ripple where a button is clicked
  document.querySelectorAll('.btn, .filters button').forEach((button) => button.addEventListener('click', (e) => {
    const ripple = document.createElement('i');
    ripple.className = 'ripple';
    ripple.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`;
    document.body.append(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }));

  // Second strip of testing types running the other way
  const strip = document.querySelector('.marquee');
  const reverse = strip.cloneNode(true);
  reverse.classList.add('reverse');
  strip.after(reverse);
  // Order number for the tag pop-in
  document.querySelectorAll('.tags').forEach((list) => [...list.children].forEach((li, i) => li.style.setProperty('--i', i)));

  // Timeline line fills as you scroll
  const timeline = document.querySelector('.timeline');
  const fill = () => {
    const box = timeline.getBoundingClientRect();
    timeline.style.setProperty('--p', Math.min(Math.max((innerHeight * 0.75 - box.top) / box.height, 0), 1));
  };
  addEventListener('scroll', fill, { passive: true });
  fill();

  // Project cards tilt with the mouse
  document.querySelectorAll('.project').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      card.style.rotate = `${-y} ${x} 0 ${Math.hypot(x, y) * 7}deg`;
    });
    card.addEventListener('pointerleave', () => { card.style.rotate = ''; });
  });

  // Confetti when the bug is caught or a message is sent
  const burst = (x, y) => {
    const colors = [accent(), '#38d5ff', '#febc2e', '#ff5f57'];
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement('i');
      piece.className = 'confetti';
      piece.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]}`;
      document.body.append(piece);
      const dx = (Math.random() - 0.5) * 320;
      const dy = -60 - Math.random() * 180;
      piece.animate([
        { transform: 'translate(0, 0) rotate(0)', opacity: 1 },
        { transform: `translate(${dx * 0.7}px, ${dy}px) rotate(260deg)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy + 260}px) rotate(620deg)`, opacity: 0 },
      ], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => piece.remove();
    }
  };
  document.querySelector('#bug').addEventListener('click', (e) => burst(e.clientX || 40, e.clientY || innerHeight - 40));
  const status = document.querySelector('#formStatus');
  new MutationObserver(() => {
    if (!status.textContent.startsWith('Thanks')) return;
    const box = status.getBoundingClientRect();
    burst(box.left + box.width / 2, box.top);
  }).observe(status, { childList: true });
})();

// Replay the test run when the card is first scrolled into view
(() => {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    document.querySelector('#rerunBtn').click();
  }, { threshold: 0.5 });
  observer.observe(document.querySelector('.runner'));
})();

// Back-to-top button, decoding headings, magnetic buttons
(() => {
  const top = document.createElement('button');
  top.type = 'button';
  top.className = 'totop';
  top.textContent = '↑';
  top.setAttribute('aria-label', 'Back to top');
  document.body.append(top);
  const toggle = () => top.classList.toggle('show', scrollY > innerHeight * 0.8);
  addEventListener('scroll', toggle, { passive: true });
  toggle();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));
  if (calm) return;

  // order number for bullet points
  document.querySelectorAll('.bullets').forEach((list) => [...list.children].forEach((li, i) => li.style.setProperty('--i', i)));

  // headings "decode" from random characters the first time they are seen
  const glyphs = '#%&*<>/=+01';
  const decode = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    decode.unobserve(target);
    const final = target.textContent;
    target.setAttribute('aria-label', final);
    let shown = 0;
    const timer = setInterval(() => {
      shown += 0.6;
      target.textContent = [...final].map((c, i) => (i < shown || c === ' ' ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join('');
      if (shown >= final.length) clearInterval(timer);
    }, 30);
  }), { threshold: 1 });
  document.querySelectorAll('.section > h2, .contact h2').forEach((h) => decode.observe(h));

  // buttons lean towards the pointer
  document.querySelectorAll('.btn').forEach((button) => {
    button.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const box = button.getBoundingClientRect();
      button.style.translate = `${(e.clientX - box.left - box.width / 2) * 0.18}px ${(e.clientY - box.top - box.height / 2) * 0.3}px`;
    });
    button.addEventListener('pointerleave', () => { button.style.translate = ''; });
  });
})();
