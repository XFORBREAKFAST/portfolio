// Motion: preloader, scroll halus, teks muncul, showreel membesar, band, tilt, kursor.
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const body = document.body;
  let lenis = null;

  // ---------- teks: pecah jadi huruf / kata ----------
  function splitChars(el) {
    const t = el.textContent;
    el.setAttribute('aria-label', t);
    el.innerHTML = [...t].map((c, i) => c === ' ' ? '<span class="ch" aria-hidden="true">&nbsp;</span>'
      : `<span class="ch" aria-hidden="true" style="transition-delay:${(i * 0.028 + el._d).toFixed(3)}s">${c.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[m])}</span>`).join('');
  }
  function splitWords(el) {
    if (el.dataset.split === el.textContent) return;
    const t = el.textContent.trim();
    el.innerHTML = t.split(/\s+/).map((w, i) => `<span class="w"><span style="transition-delay:${(i * 0.07).toFixed(2)}s">${w.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[m])}</span></span>`).join(' ');
    el.dataset.split = el.textContent;
    el.classList.remove('split-on');
    wio && wio.observe(el);
  }
  const wio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('split-on'); wio.unobserve(en.target); }
  }), { rootMargin: '0px 0px -10% 0px' }) : null;

  // ---------- band teks besar ----------
  function fillBands() {
    const data = (typeof C !== 'undefined' && C) || {};
    const words = (data.services || []).map(s => s.title).filter(Boolean);
    const list = words.length ? words : ['Video Editing', 'Motion Graphic', 'Reels & TikTok', 'Animasi Logo', 'Infografis'];
    const html = list.map(w => `<span>${w.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[m])}<i></i></span>`).join('');
    ['band1', 'band2'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = html.repeat(4); });
  }

  // ---------- setelah isi website di-render ----------
  let cards = [], steps = [];
  function afterRender() {
    $$('.split-h1 .ln').forEach((el, i) => { el._d = .15 + i * .12; splitChars(el); });
    $$('.head h2, .contact h2').forEach(splitWords);
    $$('.ico svg *').forEach(e => e.setAttribute('pathLength', 1));
    fillBands();
    cards = $$('.card');
    steps = $$('.step');
    bindTilt();
  }

  // ---------- preloader ----------
  const seen = (() => { try { return sessionStorage.getItem('dz_seen'); } catch (e) { return null; } })();
  const DUR = seen ? 550 : 1500;
  const t0 = performance.now();
  let loaderDone = false;
  const cnt = $('#ldCount'), bar = $('#ldBar');
  const ly = $('#ldYr'); if (ly) ly.textContent = new Date().getFullYear();
  (function loop(now) {
    const ready = !body.classList.contains('wait');
    let p = clamp((now - t0) / DUR, 0, 1);
    if (!ready) p = Math.min(p, .9);
    const v = Math.round(ease(p) * 100);
    if (cnt) cnt.textContent = v;
    if (bar) bar.style.transform = `scaleX(${ease(p)})`;
    if (p >= 1 && ready) {
      if (!loaderDone) {
        loaderDone = true;
        try { sessionStorage.setItem('dz_seen', 1); } catch (e) {}
        setTimeout(() => body.classList.add('loaded'), 150);
      }
      return;
    }
    requestAnimationFrame(loop);
  })(t0);

  // ---------- scroll halus (Lenis) ----------
  function initLenis() {
    if (lenis || !window.Lenis) return;
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const modal = $('#modal');
    new MutationObserver(() => modal.classList.contains('open') ? lenis.stop() : lenis.start()).observe(modal, { attributes: true, attributeFilter: ['class'] });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = document.querySelector(id); if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (lenis) lenis.scrollTo(t, { offset: id === '#top' ? -200 : -20, duration: 1.6 });
    else t.scrollIntoView({ behavior: 'smooth' });
  }, true);

  // ---------- tilt 3D & tombol magnet ----------
  function bindTilt() {
    if (!fine) return;
    $$('.svc, .card .frame, .step').forEach(el => {
      if (el._tilt) return; el._tilt = 1;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-4px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
  if (fine) {
    document.addEventListener('pointermove', e => {
      const m = e.target.closest && e.target.closest('.mag');
      $$('.mag').forEach(b => { if (b !== m && b._m) { b.style.transform = ''; b._m = 0; } });
      if (!m) return;
      const r = m.getBoundingClientRect();
      m.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * .25).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * .35).toFixed(1)}px)`;
      m._m = 1;
    });
  }

  // ---------- kursor custom ----------
  const dot = $('#curDot'), ring = $('#curRing'), lab = $('#curLabel');
  let mx = -100, my = -100, rx = -100, ry = -100;
  if (fine && dot) {
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY; body.classList.add('has-cursor');
      const t = e.target.closest && e.target.closest('[data-cursor]');
      const l = !t && e.target.closest && e.target.closest('a,button,.tab');
      ring.classList.toggle('big', !!t); ring.classList.toggle('link', !!l);
      body.classList.toggle('cursor-on', !!t);
      if (t) lab.textContent = t.dataset.cursor;
    });
    document.addEventListener('pointerleave', () => body.classList.remove('has-cursor'));
  }

  // ---------- bintang di hero ----------
  const cv = $('#stars'), ctx = cv && cv.getContext('2d');
  let stars = [], sw = 0, sh = 0, pmx = 0, pmy = 0;
  function sizeStars() {
    if (!cv) return;
    const d = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
    sw = r.width; sh = r.height; cv.width = sw * d; cv.height = sh * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = innerWidth < 700 ? 60 : 150;
    stars = Array.from({ length: n }, () => ({ x: Math.random() * sw, y: Math.random() * sh, r: Math.random() * 1.2 + .2, a: Math.random() * .6 + .15, s: Math.random() * 2 + .5, z: Math.random() * .8 + .2 }));
  }
  addEventListener('resize', sizeStars); sizeStars();
  addEventListener('pointermove', e => { pmx = e.clientX / innerWidth - .5; pmy = e.clientY / innerHeight - .5; });
  function drawStars(t) {
    if (!ctx) return;
    ctx.clearRect(0, 0, sw, sh);
    for (const s of stars) {
      s.y -= .06 * s.z; if (s.y < -2) { s.y = sh + 2; s.x = Math.random() * sw; }
      const a = s.a * (.55 + .45 * Math.sin(t / 900 * s.s + s.x));
      ctx.globalAlpha = a; ctx.fillStyle = s.z > .8 ? '#c9d3ff' : '#ffffff';
      ctx.beginPath(); ctx.arc(s.x - pmx * 30 * s.z, s.y - pmy * 20 * s.z, s.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ---------- loop utama ----------
  const nav = $('#nav'), prog = $('#progress'), srSec = $('#showreel-sec'), sr = $('#showreel'), wl = $('#srWL'), wr = $('#srWR');
  const stage = $('#stage'), b1 = $('#band1'), b2 = $('#band2'), fill = $('#stepsFill'), wrapS = $('#stepsWrap'), contact = $('.contact'), hz = $('.horizon.small'), hero = $('.hero');
  let lastY = scrollY, vel = 0, dir = 1, x1 = 0, x2 = 0;
  function frame(t) {
    if (!lenis) initLenis();
    if (lenis) lenis.raf(t);
    const y = scrollY, vh = innerHeight, vw = innerWidth;
    vel += ((y - lastY) - vel) * .12; lastY = y;
    if (vel > .4) dir = 1; else if (vel < -.4) dir = -1;

    // progres + nav
    const max = document.documentElement.scrollHeight - vh;
    if (prog) prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (nav) { if (y > 400 && vel > 1.2) nav.classList.add('hide'); else if (vel < -1.2 || y < 400) nav.classList.remove('hide'); }

    // bintang
    if (hero && y < hero.offsetHeight + 200) drawStars(t);

    // showreel membesar
    if (srSec && sr && !$('#modal').classList.contains('open')) {
      const r = srSec.getBoundingClientRect(), total = srSec.offsetHeight - vh;
      const p = clamp(-r.top / total, 0, 1), q = ease(clamp(p / .72, 0, 1));
      const w = sr.offsetWidth, h = sr.offsetHeight;
      const target = vw < 700 ? vw / w : Math.max(vw / w, vh / h);
      const s = lerp(.8, target, q);
      sr.style.transform = `scale(${s.toFixed(4)})`;
      sr.style.borderRadius = `${(lerp(28, 0, q) / s).toFixed(2)}px`;
      const o = (1 - q * 1.4).toFixed(3);
      if (wl) { wl.style.transform = `translate(${(-q * vw * .35).toFixed(1)}px,-50%)`; wl.style.opacity = o; }
      if (wr) { wr.style.transform = `translate(${(q * vw * .35).toFixed(1)}px,-50%)`; wr.style.opacity = o; }
    }

    // band besar
    if (b1 && b1.scrollWidth) {
      const sp = (1.1 + Math.min(Math.abs(vel), 60) * .35) * dir;
      const h1 = b1.scrollWidth / 4, h2 = b2.scrollWidth / 4;
      x1 = (x1 - sp) % h1; if (x1 > 0) x1 -= h1;
      x2 = (x2 + sp) % h2; if (x2 > 0) x2 -= h2;
      b1.style.transform = `translate3d(${x1.toFixed(1)}px,0,0)`;
      b2.style.transform = `translate3d(${x2.toFixed(1)}px,0,0)`;
    }

    // reels miring ikut kecepatan
    if (stage) stage.style.transform = `skewX(${clamp(-vel * .18, -7, 7).toFixed(2)}deg)`;

    // parallax gambar karya
    for (const c of cards) {
      const r = c.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      const th = c.querySelector('.thumb');
      if (th) th.style.setProperty('--py', `${(((r.top + r.height / 2) - vh / 2) * -.07).toFixed(1)}px`);
    }

    // garis progres langkah kerja
    if (wrapS && fill) {
      const r = wrapS.getBoundingClientRect();
      const p = clamp((vh * .85 - r.top) / (r.height + vh * .35), 0, 1);
      fill.style.transform = `scaleX(${p.toFixed(3)})`;
      steps.forEach((s, i) => s.classList.toggle('lit', p > (i + .35) / steps.length));
    }

    // busur kontak naik
    if (contact && hz) {
      const r = contact.getBoundingClientRect();
      const p = clamp(1 - r.top / vh, 0, 1);
      hz.style.setProperty('--hy', `${lerp(45, 0, ease(p)).toFixed(1)}%`);
    }

    // kursor
    if (fine && ring) {
      rx += (mx - rx) * .16; ry += (my - ry) * .16;
      dot.style.transform = `translate(${mx}px,${my}px)`;
      ring.style.transform = `translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px)`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.Motion = { afterRender, begin() { } };
  // kalau isi udah ke-render sebelum file ini jalan
  if (!body.classList.contains('wait')) afterRender();
})();
