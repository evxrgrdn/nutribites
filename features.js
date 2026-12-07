/* NutriBites: Beranda, Tantangan drag-and-drop, Materi tambahan + Kuis. Dimuat setelah app.js. */
(() => {
  'use strict';
  const NB = window.NB, PIX = window.PIX; if (!NB || !PIX) return;
  const { $, MENU, CHALLENGES, calc, persisted, store, formatRp, panel, routes } = NB;
  const btn = 'arcade-press inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded border-2 border-ink arcade-shadow-sm font-label text-label-lg';
  const G = { id: null, plate: {}, water: 0, armed: false };

  /* ---------- Beranda ---------- */
  const TIPS = [
    'Isi Piringku: sekitar 1/3 pokok, 1/3 sayur, sisanya lauk dan buah.',
    'Batas harian: gula 4 sdm, garam 1 sdt, lemak 5 sdm.',
    'Ganti es teh manis dengan air putih untuk menurunkan asupan gula.',
    'Serat dari sayur dan nasi merah membantu energi belajar lebih stabil.',
    'Aktif bergerak minimal 60 menit per hari.',
  ];
  routes.beranda = () => {
    const cards = [
      ['simulator', ['nasi_putih', 'sayur_bayam', 'pisang'], 'Simulator Piring', 'Susun piring dan lihat diagram bundar gizi naik dari 0.', 'bg-secondary-container'],
      ['takaran', ['air_putih', 'es_teh', 'permen'], 'Lab Takaran', 'Geser slider gula, garam, lemak, dan cairan.', 'bg-tertiary-container'],
      ['tantangan', ['ayam_goreng', 'tempe_goreng', 'tumis_kangkung'], 'Tantangan Piring', 'Seret makanan ke piring untuk menyelesaikan misi.', 'bg-primary-container'],
      ['game', ['donat', 'pisang', 'mie_instan'], 'Tangkap Menu', 'Game 30 detik: tangkap menu bergizi, hindari jajanan.', 'bg-secondary-container'],
      ['materi', ['ikan', 'ubi_jalar', 'kacang_hijau'], 'Materi dan Kuis', 'Pelajari gizi, lalu uji dengan kuis.', 'bg-surface-variant'],
    ];
    const done = CHALLENGES.filter((c) => persisted.done[c.id]).length;
    $('view').innerHTML = `
      <section class="${panel} bg-primary-container text-on-primary-container flex flex-col gap-3 lg:p-8">
        <span class="font-label text-label-sm">SELAMAT DATANG</span>
        <h2 class="font-display text-display-lg-mobile lg:text-display-lg">Makan seimbang, mulai dari piringmu.</h2>
        <p class="font-body text-body-lg lg:max-w-2xl">NutriBites mengajak remaja mengenal gizi seimbang dan pangan lokal lewat simulasi, tantangan, dan kuis.</p>
        <div class="flex flex-wrap gap-2" aria-hidden="true">${['nasi_merah', 'ayam_goreng', 'tempe_goreng', 'sayur_bayam', 'pisang', 'ikan', 'ubi_jalar', 'air_putih'].map((id, i) => `<span class="rounded border-2 border-ink bg-surface-container-lowest p-1 arcade-shadow-sm">${PIX.img(id, 'w-10 h-10 bob" style="animation-delay:' + i * 0.15 + 's;image-rendering:pixelated')}</span>`).join('')}</div>
        <a href="#simulator" class="${btn} self-start bg-ink text-on-primary">Mulai dari Simulator</a>
      </section>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:gap-gutter-lg">${cards.map(([r, ic, t, d, bg]) => `
        <a href="#${r}" class="arcade-press ${panel} ${bg} flex flex-col gap-2"><span class="flex gap-1.5" aria-hidden="true">${ic.map((s, i) => PIX.img(s, 'w-10 h-10 bob" style="animation-delay:' + i * 0.25 + 's;image-rendering:pixelated')).join('')}</span><h3 class="font-title text-title-lg">${t}</h3><p class="font-body text-body-md">${d}</p></a>`).join('')}</div>
      <div class="grid gap-3 lg:grid-cols-2 lg:gap-gutter-lg">
        <section class="${panel} flex flex-col gap-2"><span class="font-label text-label-sm text-secondary">TIPS HARI INI</span><p class="font-body text-body-lg">${TIPS[new Date().getDate() % TIPS.length]}</p></section>
        <section class="${panel} flex flex-col gap-2"><span class="font-label text-label-sm text-tertiary">PROGRESMU</span>
          <p class="font-mono text-mono-md">Tantangan: ${done}/${CHALLENGES.length} selesai</p><p class="font-mono text-mono-md">Skor kuis terbaik: ${persisted.quiz == null ? '-' : persisted.quiz + '/' + QUIZ.length}</p><p class="font-mono text-mono-md">Rekor game: ${persisted.game == null ? '-' : persisted.game + ' poin'}</p></section>
      </div>`;
  };

  /* ---------- Tantangan drag-and-drop ---------- */
  const resHtml = (ch, r) => ch.rules.map((ru) => {
    const ok = ru.ok(r.t, G.plate, G.water);
    return `<li class="flex items-center gap-1.5 font-body text-body-md"><span class="material-symbols-outlined text-base ${ok ? 'text-secondary' : 'text-outline'}" aria-hidden="true">${ok ? 'check_circle' : 'radio_button_unchecked'}</span><span>${ru.label} <span class="font-mono text-mono-sm text-on-surface-variant">(sekarang: ${ru.now(r.t, G.plate, G.water)})</span></span></li>`;
  }).join('');

  function missionsHtml() {
    return CHALLENGES.map((c) => `
      <article class="${panel} flex flex-col gap-2 justify-between ${G.id === c.id ? 'bg-surface-variant' : ''}">
        <div class="flex items-center justify-between gap-2"><span class="font-label text-label-sm px-2.5 py-0.5 rounded-full border border-ink ${c.chip}">#${c.id} ${c.tag}</span>${persisted.done[c.id] ? '<span class="font-label text-label-sm">Selesai</span>' : ''}</div>
        <h3 class="font-headline text-title-lg">${c.title}</h3>
        <p class="font-body text-body-md text-on-surface-variant">${c.desc}</p>
        <button type="button" data-g="start" data-id="${c.id}" class="${btn} bg-ink text-on-primary w-full">${G.id === c.id ? 'Mulai Ulang' : persisted.done[c.id] ? 'Main Lagi' : 'Pilih Misi'}</button>
      </article>`).join('');
  }

  function renderGame() {
    const area = $('g-area'); if (!area) return;
    const ch = CHALLENGES.find((c) => c.id === G.id);
    if (!ch) { area.innerHTML = '<p class="font-body text-body-md text-on-surface-variant text-center py-4">Pilih satu misi di atas untuk mulai.</p>'; return; }
    const r = calc(G.plate, G.water);
    const solved = Boolean(G.solved), fx = G.fx; G.fx = null;
    const tray = MENU.map((m) => `<div data-drag="${m.id}" role="button" tabindex="0" aria-label="Tambah ${m.name}" class="touch-none select-none cursor-grab arcade-press rounded border-2 border-ink bg-surface-container-low p-2 text-center flex flex-col items-center">${PIX.img(m.id, 'w-10 h-10')}<span class="font-label text-label-sm leading-tight">${m.name}</span><span class="font-mono text-mono-sm text-on-surface-variant">${formatRp(m.harga)}</span></div>`).join('')
      + `<div data-drag="water" role="button" tabindex="0" aria-label="Tambah air putih" class="touch-none select-none cursor-grab arcade-press rounded border-2 border-ink bg-tertiary-container p-2 text-center flex flex-col items-center">${PIX.img('air_putih', 'w-10 h-10')}<span class="font-label text-label-sm leading-tight">Air Putih</span><span class="font-mono text-mono-sm">gratis</span></div>`;
    const chips = MENU.filter((m) => G.plate[m.id] > 0).map((m) => `<button type="button" data-g="del" data-id="${m.id}" aria-label="Kurangi ${m.name}" class="arcade-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border-2 border-ink bg-surface-container-lowest font-body text-body-md">${PIX.img(m.id, 'w-6 h-6')}${G.plate[m.id]}x ${m.name}<span class="material-symbols-outlined text-base" aria-hidden="true">close</span></button>`).join('')
      + (G.water > 0 ? `<button type="button" data-g="del" data-id="water" aria-label="Kurangi air putih" class="arcade-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border-2 border-ink bg-tertiary-container font-body text-body-md">${PIX.img('air_putih', 'w-6 h-6')}${G.water}x Air<span class="material-symbols-outlined text-base" aria-hidden="true">close</span></button>` : '');
    area.innerHTML = `
      <section class="${panel} ${solved ? '!bg-secondary-container' : G.msg ? '!bg-error-container' : ''} ${fx === 'shake' ? 'shake' : ''} flex flex-col gap-2.5" aria-live="polite">
        <div class="flex items-center justify-between gap-2"><h2 class="font-headline text-title-lg lg:text-headline-md">${solved ? 'Tantangan Berhasil!' : ch.title}</h2>
          <span class="font-mono text-mono-md px-2.5 py-1 rounded bg-ink text-secondary-container tabular-nums">Skor ${r.skor}/100</span></div>
        <ul class="grid gap-1 lg:grid-cols-3">${resHtml(ch, r)}</ul>
        <p class="font-mono text-mono-sm text-on-surface-variant">Total: ${formatRp(r.t.harga)} | ${r.t.kcal} kkal</p>
        ${solved ? '<p class="font-body text-body-md" role="status"><strong>Selamat!</strong> Semua syarat misi terpenuhi.</p>' : G.msg ? `<p class="font-body text-body-md" role="alert"><strong>Belum tepat.</strong> ${G.msg}</p>` : ''}
        <button type="button" data-g="submit" ${solved ? 'disabled' : ''} class="${btn} bg-ink text-on-primary self-start ${solved ? 'opacity-60' : ''}"><span class="material-symbols-outlined text-lg" aria-hidden="true">${solved ? 'check_circle' : 'send'}</span>${solved ? 'Misi Selesai' : 'Kirim Jawaban'}</button>
      </section>
      <div class="grid gap-4 lg:grid-cols-2 lg:gap-gutter-lg">
        <section class="${panel} flex flex-col gap-2"><h3 class="font-title text-title-md">Bahan (seret ke piring, atau ketuk)</h3><div class="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2">${tray}</div></section>
        <section class="${panel} flex flex-col gap-2"><h3 class="font-title text-title-md">Piringmu</h3>
          <div id="g-plate" class="min-h-40 rounded-lg border-2 border-dashed border-ink bg-surface-container-lowest p-3 flex flex-wrap gap-2 content-start">${chips || '<span class="font-body text-body-md text-on-surface-variant m-auto">Lepaskan makanan di sini</span>'}</div>
          <button type="button" data-g="clear" class="${btn} bg-surface-container-low self-start">Kosongkan Piring</button></section>
      </div>`;
    if (fx === 'win') confetti();
  }

  const touch = () => { G.solved = false; G.msg = ''; };

  function confetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas');
    c.width = window.innerWidth; c.height = window.innerHeight;
    c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none';
    document.body.appendChild(c);
    const x = c.getContext('2d'), cols = ['#FF6B2C', '#86FAA7', '#00A6D6', '#FFD23F', '#A83900', '#F28DB2'];
    const ribbons = Array.from({ length: 160 }, () => ({
      x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5, vx: (Math.random() - 0.5) * 2.5, vy: 2 + Math.random() * 3.5,
      w: 6 + Math.random() * 5, h: 14 + Math.random() * 14, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.25, ph: Math.random() * 6.28,
      col: cols[Math.floor(Math.random() * cols.length)],
    }));
    const t0 = performance.now();
    const tick = (now) => {
      const el = now - t0; let alive = 0;
      x.clearRect(0, 0, c.width, c.height);
      ribbons.forEach((p) => {
        p.x += p.vx + Math.sin(p.ph + el / 300) * 0.8; p.y += p.vy; p.a += p.va;
        if (p.y < c.height + 30) alive += 1;
        x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(Math.cos(p.ph + el / 150), 1);
        x.fillStyle = p.col; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        x.strokeStyle = '#1B1C19'; x.lineWidth = 1; x.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore();
      });
      if (alive && el < 5000) requestAnimationFrame(tick); else c.remove();
    };
    requestAnimationFrame(tick);
  }

  function submit() {
    const ch = CHALLENGES.find((c) => c.id === G.id); if (!ch) return;
    const r = calc(G.plate, G.water);
    const unmet = ch.rules.filter((ru) => !ru.ok(r.t, G.plate, G.water)).map((ru) => ru.label);
    if (r.total > 0 && !unmet.length) {
      G.solved = true; G.msg = ''; G.fx = 'win';
      if (!persisted.done[ch.id]) { persisted.done[ch.id] = true; store.save(persisted); }
      $('g-missions').innerHTML = missionsHtml();
      $('g-count').textContent = `${CHALLENGES.filter((c) => persisted.done[c.id]).length}/${CHALLENGES.length} selesai`;
    } else {
      G.solved = false; G.fx = 'shake';
      G.msg = r.total === 0 ? 'Piringmu masih kosong.' : `Belum terpenuhi: ${unmet.join('; ')}.`;
    }
    renderGame();
  }

  routes.tantangan = () => {
    $('view').innerHTML = `
      <div class="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
        <div><h2 class="font-headline text-headline-md lg:text-headline-lg">Tantangan Piring</h2><p class="font-body text-body-md text-on-surface-variant">Seret bahan makanan ke piring sampai semua syarat misi terpenuhi, lalu tekan Kirim Jawaban.</p></div>
        <span id="g-count" class="self-start font-mono text-mono-md px-3 py-1.5 rounded-full bg-ink text-on-primary border-2 border-ink">${CHALLENGES.filter((c) => persisted.done[c.id]).length}/${CHALLENGES.length} selesai</span></div>
      <div id="g-missions" class="grid gap-4 lg:grid-cols-3 lg:gap-gutter-lg">${missionsHtml()}</div>
      <div id="g-area" class="flex flex-col gap-4"></div>
      <div><button type="button" data-g="rp" class="arcade-press min-h-10 px-3 rounded border-2 border-ink font-label text-label-sm ${G.armed ? 'bg-error-container' : 'bg-surface-container-low'}">${G.armed ? 'Yakin? Ketuk lagi untuk hapus progres' : 'Reset progres tantangan'}</button></div>`;
    renderGame();
  };

  const addItem = (id) => { touch(); if (id === 'water') G.water += 1; else G.plate[id] = (G.plate[id] || 0) + 1; renderGame(); };
  let drag = null;
  const overPlate = (e) => { const p = $('g-plate'); if (!p) return false; const b = p.getBoundingClientRect(); return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom; };
  const endDrag = () => { if (drag) { drag.ghost.remove(); const p = $('g-plate'); if (p) p.classList.remove('bg-secondary-container'); drag = null; } };
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-drag]'); if (!el || e.button !== 0) return;
    endDrag();
    drag = { id: el.dataset.drag, x: e.clientX, y: e.clientY, moved: false, ghost: el.cloneNode(true), w: el.offsetWidth };
    drag.ghost.style.cssText = `position:fixed;z-index:50;pointer-events:none;width:${drag.w}px;opacity:.9;transform:rotate(-4deg);left:0;top:0`;
  });
  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) { drag.moved = true; document.body.appendChild(drag.ghost); }
    if (drag.moved) {
      drag.ghost.style.left = `${e.clientX - drag.w / 2}px`; drag.ghost.style.top = `${e.clientY - 30}px`;
      const p = $('g-plate'); if (p) p.classList.toggle('bg-secondary-container', overPlate(e));
    }
  });
  document.addEventListener('pointerup', (e) => {
    if (!drag) return;
    const id = drag.id, ok = drag.moved ? overPlate(e) : true;
    endDrag(); if (ok) addItem(id);
  });
  document.addEventListener('pointercancel', endDrag);
  document.addEventListener('keydown', (e) => {
    const el = e.target.closest && e.target.closest('[data-drag]');
    if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); addItem(el.dataset.drag); }
  });

  /* ---------- Materi tambahan + Kuis ---------- */
  const FOODS = [
    ['Tempe', 'Protein nabati dari kedelai fermentasi, juga mengandung serat. Lauk hemat yang bergizi.'],
    ['Bayam', 'Sayur hijau sumber serat dan zat besi nabati. Padukan dengan lauk dan buah agar gizi seimbang.'],
    ['Pisang', 'Buah sumber karbohidrat dan kalium, praktis sebagai camilan sebelum ekskul.'],
    ['Ikan', 'Lauk hewani sumber protein yang baik untuk pertumbuhan dan daya tahan tubuh.'],
    ['Ubi jalar', 'Karbohidrat kompleks berserat; bisa menjadi pengganti sebagian nasi.'],
    ['Kacang hijau', 'Sumber protein nabati dan serat; cocok diolah menjadi bubur atau tumisan.'],
  ];
  /* Isi bab mini merujuk Pedoman Gizi Seimbang (PMK 41/2014), AKG 2019 (Permenkes 28/2019), Isi Piringku Kemenkes, dan anjuran WHO. */
  const BAB = [
    { sprite: 'nasi_putih', title: 'Kenapa Remaja Butuh Gizi Ekstra',
      intro: 'Masa remaja adalah salah satu masa pertumbuhan tercepat dalam hidup. Tinggi badan, otot, dan tulang bertambah pesat sehingga tubuh membutuhkan energi dan zat gizi yang cukup.',
      points: ['Kebutuhan energi remaja kira-kira 1.900 sampai 2.650 kkal per hari menurut AKG 2019, tergantung usia, jenis kelamin, dan aktivitas.', 'Kalsium, zat besi, dan protein termasuk zat gizi penting di masa ini.', 'Kebiasaan makan yang baik sekarang membantu kesehatan sampai dewasa.'],
      fact: 'Sebagian besar massa tulang puncak terbentuk selama masa remaja, jadi kebiasaan makan sekarang ikut menentukan kekuatan tulang di masa depan.',
      tip: 'Mulai dari satu kebiasaan kecil: makan tiga kali sehari dengan menu yang beragam.' },
    { sprite: 'tumis_kangkung', title: 'Isi Piringku: Porsi Sekali Makan',
      intro: 'Isi Piringku adalah panduan porsi sekali makan dari Kementerian Kesehatan, sebagai penerapan Pedoman Gizi Seimbang.',
      points: ['Sekitar separuh piring berisi makanan pokok dan lauk-pauk; separuh lainnya sayur dan buah.', 'Dalam praktik: pokok sekitar 1/3, sayur sekitar 1/3, lauk sekitar 1/6, dan buah sekitar 1/6 piring.', 'Variasikan warna sayur dan buah agar vitamin dan mineralnya beragam.'],
      fact: 'Pedoman Gizi Seimbang menggantikan slogan lama 4 Sehat 5 Sempurna, dan Isi Piringku membantu menerapkan porsinya di meja makan.',
      tip: 'Lihat piringmu hari ini: apakah sayurnya sudah mengisi sekitar sepertiga piring?' },
    { sprite: 'nasi_merah', title: 'Karbohidrat: Bahan Bakar Utama',
      intro: 'Karbohidrat dipecah tubuh menjadi glukosa yang menjadi sumber energi utama otak dan otot.',
      points: ['Pilih sumber yang berserat seperti nasi merah, ubi, jagung, atau kentang.', 'Karbohidrat berserat dicerna lebih lambat, sehingga gula darah naik lebih perlahan dibanding minuman manis.', 'Nasi putih tetap boleh, asalkan porsinya seimbang dan dipadukan dengan lauk serta sayur.'],
      fact: 'Otak memakai glukosa sebagai bahan bakar utamanya, sehingga makan teratur membantu konsentrasi belajar.',
      tip: 'Sesekali ganti sebagian nasi putih dengan ubi rebus atau nasi merah.' },
    { sprite: 'ayam_goreng', title: 'Protein: Pembangun Tubuh',
      intro: 'Protein dipakai untuk membangun dan memperbaiki otot serta jaringan tubuh, dan membentuk enzim serta antibodi.',
      points: ['Sumber hewani: telur, ikan, ayam, daging, susu.', 'Sumber nabati: tempe, tahu, dan kacang-kacangan.', 'Menggabungkan sumber hewani dan nabati membuat asupan lebih beragam.'],
      fact: 'Tempe dibuat dari fermentasi kedelai, khas Indonesia, kaya protein, dan harganya terjangkau.',
      tip: 'Lebih sering pilih lauk yang dipanggang, direbus, atau dikukus daripada digoreng.' },
    { sprite: 'ikan', title: 'Lemak: Perlu, tapi Dibatasi',
      intro: 'Tubuh memerlukan lemak, tetapi jumlahnya perlu dijaga agar tidak berlebihan.',
      points: ['Lemak menjadi sumber energi dan membantu penyerapan vitamin A, D, E, dan K.', 'Anjuran G4-G1-L5: lemak maksimal sekitar 67 gram (5 sendok makan) per hari.', 'Ikan dan kacang-kacangan termasuk sumber lemak yang lebih baik; batasi gorengan dan makanan berlemak jenuh berlebihan.'],
      fact: 'Lemak tidak perlu dihindari total; yang perlu dibatasi adalah jumlah yang berlebihan.',
      tip: 'Selang-seling gorengan dengan lauk rebus atau kukus.' },
    { sprite: 'sayur_bayam', title: 'Zat Besi, Kalsium, dan Yodium',
      intro: 'Tiga zat gizi mikro ini sering kurang pada remaja, padahal perannya besar untuk darah, tulang, dan tiroid.',
      points: ['Zat besi membantu membentuk sel darah merah. Remaja putri lebih rentan anemia karena menstruasi; tablet tambah darah mingguan disediakan lewat program sekolah dan puskesmas.', 'Sumber zat besi: hati, daging, ikan, telur, tempe, kacang-kacangan, dan sayur hijau. Vitamin C dari buah membantu penyerapan zat besi dari nabati.', 'Teh dan kopi sebaiknya tidak diminum bersamaan saat makan karena dapat menghambat penyerapan zat besi.', 'Kalsium untuk tulang: susu dan olahannya, ikan teri, tahu, dan sayur hijau.', 'Yodium: gunakan garam beryodium, tetap dalam batas 1 sendok teh (5 gram) per hari.'],
      fact: 'Anemia dapat membuat tubuh cepat lelah dan sulit berkonsentrasi.',
      tip: 'Tambahkan buah segar setelah makan sebagai sumber vitamin C.' },
    { sprite: 'air_putih', title: 'Air Putih dan Hidrasi',
      intro: 'Air membantu mengatur suhu tubuh, pencernaan, dan kerja otak.',
      points: ['Panduan praktis: sekitar 8 gelas sehari, lebih banyak saat berolahraga atau cuaca panas.', 'Urine berwarna kuning pucat umumnya tanda cairan cukup; kuning pekat bisa tanda perlu minum lebih banyak.', 'Minuman manis kemasan menambah gula harian dengan cepat, sedangkan air putih tidak menambah gula.'],
      fact: 'Kekurangan cairan ringan saja sudah dapat menurunkan konsentrasi dan membuat cepat lelah.',
      tip: 'Bawa botol minum ke sekolah dan isi ulang saat istirahat.' },
    { sprite: 'pisang', title: 'Sarapan dan Jajan Sehat',
      intro: 'Sarapan membantu menyediakan energi untuk belajar, dan pilihan jajan menentukan asupan gula, garam, dan lemak harianmu.',
      points: ['Sarapan sebaiknya menyumbang sekitar seperempat kebutuhan energi harian.', 'Contoh sarapan sederhana: nasi atau roti gandum, telur atau tempe, dan buah.', 'Saat jajan, baca label: takaran saji, jumlah sajian per kemasan, serta gula, garam, dan lemaknya.', 'Gorengan, minuman manis, dan mi instan sebaiknya menjadi pilihan sesekali, bukan harian.'],
      fact: 'Satu kemasan sering berisi lebih dari satu sajian, jadi angka pada label harus dikalikan jumlah sajian yang kamu habiskan.',
      tip: 'Bawa buah atau bekal dari rumah sebagai camilan.' },
    { sprite: 'ubi_jalar', title: 'Aktif Bergerak dan Makan untuk Olahraga',
      intro: 'Gizi dan aktivitas fisik saling melengkapi untuk menjaga kebugaran.',
      points: ['WHO menganjurkan anak dan remaja aktif bergerak minimal 60 menit per hari.', 'Makan utama sekitar 2 sampai 3 jam sebelum olahraga; camilan ringan seperti pisang sekitar 30 sampai 60 menit sebelumnya.', 'Minum air sebelum, selama, dan sesudah beraktivitas.', 'Setelah olahraga, kombinasi karbohidrat dan protein membantu pemulihan.'],
      fact: 'Tidur cukup juga bagian dari gaya hidup sehat; remaja umumnya membutuhkan sekitar 8 sampai 10 jam per malam.',
      tip: 'Jalan kaki atau bersepeda ke sekolah bila rutenya aman.' },
  ];
  const babHtml = () => BAB.map((b, i) => `
    <details class="rounded border-2 border-ink bg-surface-container-low p-3" ${i === 0 ? 'open' : ''}>
      <summary class="cursor-pointer flex items-center gap-2.5 list-none">${PIX.img(b.sprite, 'w-9 h-9 shrink-0')}<span class="flex flex-col"><span class="font-label text-label-sm text-on-surface-variant">BAB ${i + 1}</span><span class="font-title text-title-md leading-tight">${b.title}</span></span></summary>
      <div class="flex flex-col gap-2.5 mt-2.5">
        <p class="font-body text-body-md">${b.intro}</p>
        <ul class="flex flex-col gap-1.5 list-disc pl-5 font-body text-body-md text-on-surface-variant">${b.points.map((p) => `<li>${p}</li>`).join('')}</ul>
        <div class="rounded border-2 border-ink bg-tertiary-container text-on-tertiary-container p-2.5"><span class="font-label text-label-sm block">TAHUKAH KAMU?</span><p class="font-body text-body-md">${b.fact}</p></div>
        <div class="rounded border-2 border-ink bg-secondary-container text-on-secondary-container p-2.5"><span class="font-label text-label-sm block">COBA HARI INI</span><p class="font-body text-body-md">${b.tip}</p></div>
      </div>
    </details>`).join('');
  const FOOD_SPRITES = ['tempe_goreng', 'sayur_bayam', 'pisang', 'ikan', 'ubi_jalar', 'kacang_hijau'];
  const QUIZ = [
    ['Batas konsumsi gula tambahan per hari menurut anjuran G4-G1-L5?', ['2 sendok makan', '4 sendok makan (50 g)', '8 sendok makan', 'Tidak ada batas'], 1, 'Gula maksimal 4 sdm atau sekitar 50 g per hari.'],
    ['Batas garam per hari?', ['1 sendok teh (5 g)', '1 sendok makan', '3 sendok teh', 'Sebanyak selera'], 0, 'Garam maksimal 1 sdt atau 5 g per hari.'],
    ['Dalam Isi Piringku, porsi sayur yang ideal kira-kira?', ['Sekitar 1/10 piring', 'Sekitar 1/3 piring', 'Lebih dari separuh piring', 'Tidak perlu sayur'], 1, 'Pokok dan sayur masing-masing sekitar 1/3 piring, sisanya lauk dan buah.'],
    ['Aktivitas fisik minimal untuk remaja per hari?', ['10 menit', '30 menit', '60 menit', '3 jam'], 2, 'Dianjurkan aktif bergerak minimal 60 menit per hari.'],
    ['Mana contoh karbohidrat kompleks?', ['Es teh manis', 'Nasi merah', 'Permen', 'Sirup'], 1, 'Nasi merah dicerna perlahan sehingga energi lebih stabil.'],
    ['Kemasan berisi 3 sajian, gula 18 g per sajian. Jika dihabiskan sendiri, total gulanya?', ['18 g', '36 g', '54 g', '72 g'], 2, '18 g x 3 = 54 g, sudah melewati batas harian 50 g.'],
    ['Pernyataan yang benar tentang sarapan?', ['Melewatkan sarapan selalu menurunkan berat badan', 'Melewatkan sarapan dapat menyulitkan fokus belajar', 'Sarapan hanya untuk atlet', 'Sarapan harus manis'], 1, 'Melewatkan sarapan bisa membuat sulit fokus dan makan berlebih saat siang.'],
    ['Kapan sebaiknya cuci tangan pakai sabun?', ['Hanya saat tangan kotor', 'Sebelum makan dan setelah buang air', 'Seminggu sekali', 'Setelah makan saja'], 1, 'Cuci tangan dengan sabun dan air mengalir sebelum makan dan setelah buang air.'],
  ];
  const Q = { i: 0, score: 0, pick: null };
  function renderQuiz() {
    const el = $('quiz'); if (!el) return;
    if (Q.i >= QUIZ.length) {
      if (persisted.quiz == null || Q.score > persisted.quiz) { persisted.quiz = Q.score; store.save(persisted); }
      el.innerHTML = `<p class="font-headline text-headline-md">Skor kamu: ${Q.score}/${QUIZ.length}</p><p class="font-body text-body-md text-on-surface-variant">Terbaik: ${persisted.quiz}/${QUIZ.length}</p><button type="button" data-g="qreset" class="${btn} bg-ink text-on-primary self-start">Ulangi Kuis</button>`; return;
    }
    const [q, opts, ans, why] = QUIZ[Q.i];
    el.innerHTML = `<span class="font-label text-label-sm text-on-surface-variant">Soal ${Q.i + 1} dari ${QUIZ.length}</span>
      <h3 class="font-title text-title-md">${q}</h3>
      <div class="grid gap-2">${opts.map((o, k) => {
        const cls = Q.pick === null ? 'bg-surface-container-lowest' : k === ans ? 'bg-secondary-container' : k === Q.pick ? 'bg-error-container' : 'bg-surface-container-lowest';
        return `<button type="button" data-g="ans" data-k="${k}" ${Q.pick !== null ? 'disabled' : ''} class="arcade-press text-left rounded border-2 border-ink p-3 font-body text-body-md ${cls}">${o}</button>`;
      }).join('')}</div>
      ${Q.pick === null ? '' : `<p class="font-body text-body-md rounded border-2 border-ink p-3 bg-surface-variant" aria-live="polite"><strong>${Q.pick === ans ? 'Benar.' : 'Kurang tepat.'}</strong> ${why}</p><button type="button" data-g="next" class="${btn} bg-ink text-on-primary self-start">${Q.i + 1 === QUIZ.length ? 'Lihat Skor' : 'Soal Berikutnya'}</button>`}`;
  }
  const baseMateri = routes.materi;
  routes.materi = () => {
    baseMateri();
    $('view').insertAdjacentHTML('beforeend', `
      <section aria-label="Bab Mini Gizi Remaja" class="${panel} flex flex-col gap-3"><span class="font-label text-label-sm text-primary">BAB MINI • GIZI REMAJA</span><h2 class="font-headline text-headline-md">Sembilan Bab Mini</h2>
        <p class="font-body text-body-md text-on-surface-variant">Ketuk satu bab untuk membaca ringkasan, fakta, dan tantangan kecil hari ini. Rujukan: Pedoman Gizi Seimbang (PMK 41/2014), AKG 2019, Isi Piringku Kemenkes, dan WHO.</p>
        <div class="grid gap-2 lg:grid-cols-2 lg:items-start">${babHtml()}</div></section>
      <section aria-label="Pangan Lokal Bergizi" class="${panel} flex flex-col gap-3"><span class="font-label text-label-sm text-secondary">MODUL 5 • PANGAN LOKAL BERGIZI</span><h2 class="font-headline text-headline-md">Kenali Pangan Lokal</h2>
        <p class="font-body text-body-md text-on-surface-variant">Ketuk nama pangan untuk melihat manfaat utamanya.</p>
        <div class="grid gap-2 lg:grid-cols-2">${FOODS.map(([n, d], i) => `<details class="rounded border-2 border-ink bg-surface-container-low p-3"><summary class="font-title text-title-md cursor-pointer flex items-center gap-2 list-none">${PIX.img(FOOD_SPRITES[i], 'w-9 h-9 shrink-0')}${n}</summary><p class="font-body text-body-md text-on-surface-variant mt-1.5">${d}</p></details>`).join('')}</div></section>
      <section aria-label="Kuis" class="${panel} flex flex-col gap-3"><span class="font-label text-label-sm text-error">MODUL 6 • KUIS CEPAT</span><h2 class="font-headline text-headline-md">Uji Pemahamanmu</h2><div id="quiz" class="flex flex-col gap-3"></div></section>`);
    Q.i = 0; Q.score = 0; Q.pick = null; renderQuiz();
  };

  /* ---------- Aksi ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-g]'); if (!el || el.disabled) return;
    const d = el.dataset;
    if (d.g === 'start') { touch(); G.id = Number(d.id); G.plate = {}; G.water = 0; $('g-missions').innerHTML = missionsHtml(); renderGame(); }
    else if (d.g === 'submit') submit();
    else if (d.g === 'del') { touch(); if (d.id === 'water') G.water = Math.max(0, G.water - 1); else G.plate[d.id] = Math.max(0, (G.plate[d.id] || 0) - 1); renderGame(); }
    else if (d.g === 'clear') { touch(); G.plate = {}; G.water = 0; renderGame(); }
    else if (d.g === 'rp') { if (!G.armed) { G.armed = true; routes.tantangan(); return; } G.armed = false; persisted.done = {}; store.save(persisted); routes.tantangan(); }
    else if (d.g === 'ans') { if (Q.pick !== null) return; Q.pick = Number(d.k); if (Q.pick === QUIZ[Q.i][2]) Q.score += 1; renderQuiz(); }
    else if (d.g === 'next') { Q.i += 1; Q.pick = null; renderQuiz(); }
    else if (d.g === 'qreset') { Q.i = 0; Q.score = 0; Q.pick = null; renderQuiz(); }
  });

  window.addEventListener('hashchange', () => { G.armed = false; }, true);
  NB.route();
})();
