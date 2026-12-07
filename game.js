/* NutriBites: game "Tangkap Menu" (30 detik, piring digeser, syarat gizi). Dimuat setelah app.js, sebelum features.js. */
(() => {
  'use strict';
  const NB = window.NB, PIX = window.PIX; if (!NB || !PIX) return;
  const { $, MENU, persisted, store, panel, routes } = NB;

  const W = 240, H = 320, TABLE = 36, DURATION = 30;
  const SURFACE = H - TABLE - 24;      /* garis tempat makanan tertangkap di atas piring */
  const PLATE_HALF = 36;
  const btn = 'arcade-press inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded border-2 border-ink arcade-shadow-sm font-label text-label-lg';

  const GROUPS = [
    { k: 'pokok', label: 'Pokok', need: 1, cap: 3, sprite: 'nasi_putih' },
    { k: 'lauk', label: 'Lauk', need: 1, cap: 3, sprite: 'ayam_goreng' },
    { k: 'sayur', label: 'Sayur', need: 1, cap: 4, sprite: 'sayur_bayam' },
    { k: 'buah', label: 'Buah', need: 1, cap: 3, sprite: 'pisang' },
    { k: 'air', label: 'Air Putih', need: 2, cap: 5, sprite: 'air_putih' },
  ];
  const BYGROUP = {};
  MENU.forEach((m) => { if (m.cat !== 'minuman') (BYGROUP[m.cat] = BYGROUP[m.cat] || []).push({ id: m.id, name: m.name }); });
  BYGROUP.air = [{ id: 'air_putih', name: 'Air Putih' }];
  const BAD = [
    { id: 'es_teh', name: 'Es Teh Manis' }, { id: 'donat', name: 'Donat Gula' },
    { id: 'permen', name: 'Permen' }, { id: 'mie_instan', name: 'Mi Instan' },
  ];

  const S = { mode: 'idle', canvas: null, ctx: null, raf: 0, keys: { left: false, right: false }, clouds: [{ x: 20, y: 26 }, { x: 150, y: 70 }, { x: 70, y: 120 }] };
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function reset() {
    Object.assign(S, { mode: 'idle', t: 0, score: 0, caught: {}, items: [], pops: [], x: W / 2, tx: W / 2, spawn: 0.3, last: 0, flash: 0 });
  }

  /* ---------- Tampilan DOM ---------- */
  const checkHtml = () => GROUPS.map((g) => {
    const n = S.caught[g.k] || 0, ok = n >= g.need, over = n > g.cap;
    const state = over ? 'berlebih' : ok ? 'terpenuhi' : 'belum';
    return `<li class="flex items-center gap-2 rounded border-2 border-ink p-1.5 ${over ? 'bg-error-container' : ok ? 'bg-secondary-container' : 'bg-surface-container-low'}">
      ${PIX.img(g.sprite, 'w-8 h-8 shrink-0')}<span class="font-label text-label-lg flex-1">${g.label}</span>
      <span class="font-mono text-mono-sm tabular-nums">${n}/${g.need}</span>
      <span class="material-symbols-outlined text-lg" aria-hidden="true">${over ? 'warning' : ok ? 'check_circle' : 'radio_button_unchecked'}</span><span class="sr-only">${state}</span></li>`;
  }).join('');

  const goodStrip = () => ['nasi_putih', 'nasi_merah', 'ayam_goreng', 'tempe_goreng', 'sayur_bayam', 'tumis_kangkung', 'pisang', 'air_putih'].map((id) => PIX.img(id, 'w-9 h-9 rounded border-2 border-ink bg-surface-container-low')).join('');
  const badStrip = () => BAD.map((b) => PIX.img(b.id, 'w-9 h-9 rounded border-2 border-ink bg-error-container', b.name)).join('');

  function setOverlay(html) {
    const o = $('g-over'); if (!o) return;
    o.innerHTML = html; o.classList.toggle('hidden', !html);
    const b = o.querySelector('button'); if (b) b.focus({ preventScroll: true });
  }
  const idleHtml = () => `
    <h3 class="font-headline text-headline-md">Tangkap Menu</h3>
    <div class="flex gap-1.5" aria-hidden="true">${['nasi_putih', 'ayam_goreng', 'sayur_bayam', 'pisang', 'air_putih'].map((id) => PIX.img(id, 'w-9 h-9 bob')).join('')}</div>
    <p class="font-body text-body-md">Geser piring dengan mouse, jari, atau tombol panah. Tangkap menu bergizi sebelum 30 detik habis. Hindari jajanan manis.</p>
    <button type="button" data-gm="start" class="${btn} bg-ink text-on-primary">Mulai Main</button>`;

  function hud() {
    const left = Math.max(0, Math.ceil(DURATION - S.t));
    const t = $('g-time'); if (t && t.textContent !== String(left)) t.textContent = left;
    const sc = $('g-score'); if (sc && sc.textContent !== String(S.score)) sc.textContent = S.score;
    const bar = $('g-bar'); if (bar) bar.style.width = `${Math.max(0, (1 - S.t / DURATION) * 100)}%`;
  }
  const announce = (txt) => { const l = $('g-live'); if (l) l.textContent = txt; };

  /* ---------- Gambar kanvas ---------- */
  function sprite(id, x, y, scale) { S.ctx.drawImage(PIX.canvas(id), Math.round(x), Math.round(y), 16 * scale, 16 * scale); }
  function draw() {
    const c = S.ctx; if (!c) return;
    c.imageSmoothingEnabled = false;
    const bands = ['#9EDDF2', '#B4E6F6', '#C9EEF9', '#DDF5FB', '#EEF9FD'];
    const bh = Math.ceil((H - TABLE) / bands.length);
    bands.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * bh, W, bh); });
    c.fillStyle = '#FFFFFF';
    S.clouds.forEach(({ x, y }) => { c.fillRect(x, y + 8, 44, 8); c.fillRect(x + 8, y, 28, 8); c.fillRect(x + 4, y + 16, 36, 4); });
    const ty = H - TABLE;
    for (let x = 0; x < W; x += 12) for (let y = ty; y < H; y += 12) {
      c.fillStyle = ((x / 12 + (y - ty) / 12) % 2) ? '#C98B43' : '#E0A458'; c.fillRect(x, y, 12, 12);
    }
    c.fillStyle = '#1B1C19'; c.fillRect(0, ty - 2, W, 3);
    S.items.forEach((it) => sprite(it.id, it.x, it.y, 2));
    sprite('piring', S.x - 32, ty - 14 * 4, 4);
    if (S.flash > 0) { c.fillStyle = 'rgba(217,59,43,0.28)'; c.fillRect(0, 0, W, H); }
    c.font = 'bold 13px monospace'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#1B1C19';
    S.pops.forEach((p) => { c.globalAlpha = clamp(p.life * 2, 0, 1); c.strokeText(p.text, p.x, p.y); c.fillStyle = p.color; c.fillText(p.text, p.x, p.y); });
    c.globalAlpha = 1;
  }

  /* ---------- Logika permainan ---------- */
  function spawn() {
    const bad = Math.random() < 0.32, g = pick(GROUPS);
    const def = bad ? pick(BAD) : pick(BYGROUP[g.k]);
    S.items.push({ id: def.id, name: def.name, group: bad ? null : g.k, bad, x: rand(4, W - 36), y: -32, v: rand(95, 140) + S.t * 2.5 });
  }
  const pop = (x, y, text, color) => S.pops.push({ x, y, text, color, life: 0.8 });

  function catchItem(it) {
    const cx = it.x + 16;
    if (it.bad) {
      S.score -= 15; if (!reduced()) S.flash = 0.15;
      pop(cx, SURFACE - 8, '-15', '#FF9C94'); announce(`${it.name}: kurang 15 poin`);
    } else {
      const g = GROUPS.find((x) => x.k === it.group), n = S.caught[g.k] || 0;
      S.caught[g.k] = n + 1;
      const pts = n === 0 ? 15 : n < g.cap ? 8 : -5;
      S.score += pts;
      pop(cx, SURFACE - 8, `${pts > 0 ? '+' : ''}${pts}`, pts > 0 ? '#86FAA7' : '#FFD23F');
      announce(`${it.name}: ${pts > 0 ? 'tambah' : 'kurang'} ${Math.abs(pts)} poin${pts < 0 ? ', porsi berlebihan' : ''}`);
      $('g-check').innerHTML = checkHtml();
    }
    hud();
  }

  function step(dt) {
    S.t += dt;
    const f = reduced() ? 0.7 : 1;
    if (S.keys.left) S.tx -= 240 * dt;
    if (S.keys.right) S.tx += 240 * dt;
    S.tx = clamp(S.tx, 32, W - 32);
    S.x += (S.tx - S.x) * Math.min(1, dt * 18);
    S.spawn -= dt;
    if (S.spawn <= 0) { spawn(); S.spawn = Math.max(0.45, 0.8 - S.t * 0.012) / (f === 1 ? 1 : 0.8); }
    const ty = H - TABLE;
    S.items = S.items.filter((it) => {
      it.y += it.v * f * dt;
      const bottom = it.y + 32;
      if (bottom >= SURFACE && bottom <= SURFACE + 16 && Math.abs(it.x + 16 - S.x) <= PLATE_HALF) { catchItem(it); return false; }
      return bottom < ty;
    });
    S.pops = S.pops.filter((p) => { p.life -= dt; if (!reduced()) p.y -= 28 * dt; return p.life > 0; });
    S.flash = Math.max(0, S.flash - dt);
    if (!reduced()) S.clouds.forEach((cl) => { cl.x += 5 * dt; if (cl.x > W) cl.x = -50; });
  }

  function loop(ts) {
    if (S.mode !== 'play' || !S.canvas || S.canvas !== $('gcanvas')) return;
    const dt = Math.min(0.05, (ts - S.last) / 1000); S.last = ts;
    step(dt); draw(); hud();
    if (S.t >= DURATION) { endGame(); return; }
    S.raf = requestAnimationFrame(loop);
  }

  function startGame() {
    if (!S.canvas || S.canvas !== $('gcanvas')) return;
    cancelAnimationFrame(S.raf);
    reset(); S.mode = 'play'; setOverlay('');
    $('g-check').innerHTML = checkHtml(); announce(''); hud();
    S.canvas.focus({ preventScroll: true });
    S.last = performance.now(); S.raf = requestAnimationFrame(loop);
  }

  function endGame() {
    S.mode = 'end'; S.items = []; draw(); hud();
    const balanced = GROUPS.every((g) => (S.caught[g.k] || 0) >= g.need);
    const final = Math.max(0, S.score + (balanced ? 50 : 0));
    const stars = Number(final >= 50) + Number(final >= 100) + Number(balanced);
    const isBest = final > (persisted.game || 0);
    if (isBest) { persisted.game = final; store.save(persisted); }
    const best = $('g-best'); if (best) best.textContent = persisted.game || 0;
    const missing = GROUPS.filter((g) => (S.caught[g.k] || 0) < g.need).map((g) => `${g.label} ${(S.caught[g.k] || 0)}/${g.need}`);
    $('g-check').innerHTML = checkHtml();
    setOverlay(`
      <h3 class="font-headline text-headline-md">Waktu Habis!</h3>
      <div class="flex gap-1" role="img" aria-label="${stars} dari 3 bintang">${[0, 1, 2].map((i) => PIX.img('bintang', `w-10 h-10 ${i < stars ? '' : 'opacity-25 grayscale'}`)).join('')}</div>
      <p class="font-mono text-mono-lg tabular-nums">Skor ${final}</p>
      <p class="font-body text-body-md">${balanced ? 'Piring Seimbang! Bonus +50 poin.' : `Belum seimbang. Kurang: ${missing.join(', ')}.`}${isBest ? ' Rekor baru!' : ''}</p>
      <button type="button" data-gm="start" class="${btn} bg-ink text-on-primary">Main Lagi</button>`);
  }

  /* ---------- Rute ---------- */
  routes.game = () => {
    cancelAnimationFrame(S.raf); reset();
    $('view').innerHTML = `
      <div class="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
        <div><h2 class="font-headline text-headline-md lg:text-headline-lg">Tangkap Menu</h2>
          <p class="font-body text-body-md text-on-surface-variant">Geser piring, tangkap makanan bergizi, hindari jajanan manis. Waktu 30 detik.</p></div>
      </div>
      <div class="grid gap-4 lg:grid-cols-[auto_1fr] lg:items-start lg:gap-gutter-lg">
        <section aria-label="Area permainan" class="${panel} flex flex-col items-center gap-3">
          <div class="flex w-full max-w-xs items-stretch gap-2">
            <div class="flex-1 rounded border-2 border-ink bg-ink text-on-primary px-2 py-1 text-center"><span class="font-label text-label-sm block leading-none">WAKTU</span><span id="g-time" role="timer" class="font-mono text-mono-lg tabular-nums text-secondary-container">${DURATION}</span></div>
            <div class="flex-1 rounded border-2 border-ink bg-primary-container text-on-primary-container px-2 py-1 text-center"><span class="font-label text-label-sm block leading-none">SKOR</span><span id="g-score" class="font-mono text-mono-lg tabular-nums">0</span></div>
            <div class="flex-1 rounded border-2 border-ink bg-surface-container-low px-2 py-1 text-center"><span class="font-label text-label-sm block leading-none">REKOR</span><span id="g-best" class="font-mono text-mono-lg tabular-nums">${persisted.game || 0}</span></div>
          </div>
          <div class="w-full max-w-xs h-3 rounded-full bg-surface-container-high border-2 border-ink overflow-hidden"><div id="g-bar" class="h-full bg-primary-container" style="width:100%"></div></div>
          <div class="relative w-full max-w-xs">
            <canvas id="gcanvas" width="${W}" height="${H}" tabindex="0" aria-label="Area permainan. Geser piring dengan mouse, sentuhan, atau tombol panah kiri dan kanan." class="block w-full rounded border-2 border-ink touch-none bg-surface-variant" style="image-rendering:pixelated;aspect-ratio:${W}/${H}"></canvas>
            <div id="g-over" class="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center rounded bg-surface-container-lowest/95" aria-live="polite"></div>
          </div>
          <div class="flex w-full max-w-xs gap-2">
            <button type="button" data-gm="left" aria-label="Geser piring ke kiri" class="${btn} flex-1 bg-surface-container-low touch-none"><span class="material-symbols-outlined" aria-hidden="true">arrow_back</span>Kiri</button>
            <button type="button" data-gm="right" aria-label="Geser piring ke kanan" class="${btn} flex-1 bg-surface-container-low touch-none">Kanan<span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></button>
          </div>
          <p id="g-live" class="sr-only" aria-live="polite"></p>
        </section>

        <div class="flex flex-col gap-4">
          <section aria-label="Syarat gizi" class="${panel} flex flex-col gap-2">
            <h3 class="font-title text-title-lg">Syarat Gizi Seimbang</h3>
            <p class="font-body text-body-md text-on-surface-variant">Tangkap minimal satu pokok, lauk, sayur, buah, dan dua air putih untuk bonus +50.</p>
            <ul id="g-check" class="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">${checkHtml()}</ul>
          </section>
          <section aria-label="Aturan poin" class="${panel} flex flex-col gap-3">
            <h3 class="font-title text-title-lg">Aturan Poin</h3>
            <ul class="font-body text-body-md flex flex-col gap-1">
              <li>Makanan bergizi pertama dari tiap kelompok: <strong>+15</strong></li>
              <li>Tambahan dalam porsi wajar: <strong>+8</strong></li>
              <li>Berlebihan (lewat batas porsi kelompok): <strong>-5</strong></li>
              <li>Jajanan tidak sehat: <strong>-15</strong></li>
            </ul>
            <div><span class="font-label text-label-sm text-secondary block mb-1.5">TANGKAP</span><div class="flex flex-wrap gap-1.5">${goodStrip()}</div></div>
            <div><span class="font-label text-label-sm text-error block mb-1.5">HINDARI: es teh manis, donat gula, permen, mi instan</span><div class="flex flex-wrap gap-1.5">${badStrip()}</div></div>
          </section>
        </div>
      </div>`;
    S.canvas = $('gcanvas'); S.ctx = S.canvas.getContext('2d');
    const move = (e) => { const r = S.canvas.getBoundingClientRect(); S.tx = ((e.clientX - r.left) / r.width) * W; };
    S.canvas.addEventListener('pointermove', move);
    S.canvas.addEventListener('pointerdown', (e) => { try { S.canvas.setPointerCapture(e.pointerId); } catch { /* abaikan */ } move(e); });
    draw(); setOverlay(idleHtml());
  };

  /* ---------- Input global (dipasang sekali) ---------- */
  const KEYMAP = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
  document.addEventListener('keydown', (e) => {
    const k = KEYMAP[e.key]; if (!k || S.mode !== 'play') return;
    S.keys[k] = true; e.preventDefault();
  });
  document.addEventListener('keyup', (e) => { const k = KEYMAP[e.key]; if (k) S.keys[k] = false; });
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest && e.target.closest('[data-gm="left"],[data-gm="right"]');
    if (b) { S.keys[b.dataset.gm] = true; e.preventDefault(); }
  });
  ['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, () => { S.keys.left = false; S.keys.right = false; }));
  window.addEventListener('blur', () => { S.keys.left = false; S.keys.right = false; });
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-gm="start"]')) startGame(); });
})();
