/* NutriBites — aplikasi statis tanpa build step (mobile + desktop). */
(() => {
  'use strict';

  /* ---------- Penyimpanan kecil (aman jika localStorage diblokir) ---------- */
  const KEY = 'nutribites.v2';
  const store = {
    load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } },
    save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* abaikan */ } },
  };
  const persisted = Object.assign({ done: {} }, store.load());
  const $ = (id) => document.getElementById(id);
  const formatRp = (n) => 'Rp' + n.toLocaleString('id-ID');
  const fmt1 = (n) => (Math.round(n * 10) / 10).toFixed(1);

  /* ---------- Data pangan lokal (dari desain) ---------- */
  const IMGS = {
  "nasi_putih": "https://lh3.googleusercontent.com/aida/ALJJyrBV-pWWV9sqh_30UuuhUyup2ogP9-4IWaEBTDMp_dju0qm8L2wvSCyiwWGta7nptulRxKYGFYhRaAlv0Mwh62SXFx2NNsr0myaTfKV68gjQIWp4GOPc2Mhssdc7CDhOjOjbwG86nLYpo5BeZbRU5aqjTGZI-mipEvV0WISKr2JVU1w15RR-B1iIXi7BMjJRtM_8elzUryJ-FA1q-Lj2iB6km1nxsutsB4_lefrLilQZ4ZItwMEnBRAyNA",
  "nasi_merah": "https://lh3.googleusercontent.com/aida/ALJJyrC_-Ns36KvubvpN1iQu8d2rmBV5eMTY055WOexOjHZy5Rieos41Z0St4Paft7v2zBOuJvkM-o3vEk8addoeGX3RI-Vpg-Evxgqa3-RA-aosaMohJEFCmcy52tAA5Ytl_swHyT16TozbGqKp7D15fGMsGUMYhYVZbDSeMr5z91PuJhKF23AWwzc020zAlslDMp76vz2ugrtESjdQ-nL1tCPQ6QbymbBOjgLVW-pbO6Zhs3TiN0Vqa9rCmQ",
  "ayam_goreng": "https://lh3.googleusercontent.com/aida/ALJJyrBMG-Ls01hrM0vuHZXd48aA-tkSNu0-naWcXxRqjmnmEOotNl8doPWARbdqNUHSTB2Mi4jok8ccCpio914ndKvpTu3TKW3wxGqd9Ke3SN56vEaNVUJTmY5LDH171FBH20sDnR1gAoCjASL76fcIbWFejhAzMyWoMIsluvkH3Zo5KyfVAnGJoq0fFRcLex9YR3urndaBGA-XOTcXypZSh8LZbAD6oApF7AHqaOr3NV44ukot7s5sL9negZQ",
  "tempe_goreng": "https://lh3.googleusercontent.com/aida/ALJJyrBnLiaJNu75nsncTILhBZvMGxr0etV4MYw9i2HPFOfFTuERfDJ0pVft4z9I4HD-1NMme_nC4mQBHSv4bitqJw-rVBlYXR5G6SlM5ETGQbIIdfNWtxqrKT4qFYw7L5nLeF4C4Mx_96CUMhkNrfPlBZE3pZrxr0pNT9ZKH-q5TLDvo7m3nIfdhqv2h4nEzF6Isi8lL3So6UV_JKxffeOw1hB29XnhkSvy40I00zmXc5b8002470opCNJv78c",
  "sayur_bayam": "https://lh3.googleusercontent.com/aida/ALJJyrB7n7iwt7jjesQEj_slbZCcUM-Oj8_p97vUYTlKXA2Ycy8VBjkPZscMW-fzZgLnglnSBYEQkDkUPIi3dZms5glcHYHCgfZHoTwlpVc5iWFEn1v7XNeOTZ-g2uOW7YK703gxaa-Y-ZUNoMkIA6Y1y3fbbhA6EXWFKg_UCpMxeU1ZYvb8Y7The1AxbmrXeKcsFs1VdB_pqiib9t1DyVnK3IVvIGXUfT7deMy9XR8Hq8V5xjGiKm8JA1ARlNk",
  "tumis_kangkung": "https://lh3.googleusercontent.com/aida/ALJJyrBhrS47yclSUEb8Nyl9fTe5lOS1fQGhK8RijV-0rSlzTtqb3ub3egZplGypYV5hBykrEbhvR7Xc1exYwcXZ06n9hM9MwFtGpVo91ouqZjpnbYRTJsSOEgJtmiRf_4m15bXoiNQW-BDNDx75DBX3164nPkiPHqtAVzU4WwIvAFvLP_LlpiJD-f7TsUgf0AQ-B72a7G0NiICNvtDx3A1IPra4NkPVYX2NxYOXd70O9GTXY_UOwXeyxJt17iNbKX0",
  "pisang": "https://lh3.googleusercontent.com/aida/ALJJyrDUogmMSAO7WE1sl2oHH76q5BQxowTpA77qcFwR1LcSAq1zz-GIiNxHcYfbd7OLJ0mWlpjJHOVwhziBbuP8LTb8t30tdoqRx3QYMMRBGGtE7W31wX28VSdFBTYIDKcsiVH1cFKh6LnaadH39vzpBfArjw2HXZFV7encrn-XHJRiymMR3MPVmARjszysd6GKkuxIt4u9NcyXNVlBDC4HyzUfeWe4yAK6W3p3JFEJtk_gupyiNQ",
  "es_teh": "https://lh3.googleusercontent.com/aida/ALJJyrBv8sgVoRaTcIAREQLfJdqDvCqBLtYRp7ee7vn11fVjUy6x0gtUsLrcm18KMrk9PlJTMOraL2RgJEi1uMz5vcAjLtkZSs-T5vlBacl75gvQf7tFtYJLYkTCCB_0nDrkOxasCRSBzXgac8334ELgsdTmDUfeNs4c7p2W-DmyQP8t_mhJY6Y684sdSnjtnpxcChnPiT9_t2i_TPtCXsI1SMievCl69SCpMf_y_XNEvRsS6vi-83k"
};
  const MENU = [
    { id: 'nasi_putih', name: 'Nasi Putih', cat: 'pokok', unit: '1 porsi (150g)', harga: 4000, kcal: 204, karbo: 44, protein: 4.2, lemak: 0.4, serat: 0.6, gula: 0.2, garam: 0.0, tag: '', e: '🍚' },
    { id: 'nasi_merah', name: 'Nasi Merah', cat: 'pokok', unit: '1 porsi (150g)', harga: 5000, kcal: 165, karbo: 35, protein: 3.8, lemak: 1.2, serat: 2.8, gula: 0.3, garam: 0.0, tag: 'Tinggi Serat', e: '🍙' },
    { id: 'ayam_goreng', name: 'Ayam Goreng', cat: 'lauk', unit: '1 potong sdg', harga: 8000, kcal: 240, karbo: 2, protein: 18.0, lemak: 14.5, serat: 0.0, gula: 0.0, garam: 0.8, tag: 'Tinggi Protein', e: '🍗' },
    { id: 'tempe_goreng', name: 'Tempe Goreng', cat: 'lauk', unit: '2 potong', harga: 3000, kcal: 150, karbo: 8, protein: 10.5, lemak: 8.2, serat: 3.2, gula: 0.5, garam: 0.4, tag: 'Hemat', e: '🟫' },
    { id: 'sayur_bayam', name: 'Sayur Bayam', cat: 'sayur', unit: '1 mangkuk', harga: 3500, kcal: 50, karbo: 7, protein: 3.1, lemak: 0.5, serat: 3.0, gula: 1.0, garam: 0.6, tag: '', e: '🥬' },
    { id: 'tumis_kangkung', name: 'Tumis Kangkung', cat: 'sayur', unit: '1 porsi', harga: 4000, kcal: 75, karbo: 6, protein: 2.6, lemak: 4.2, serat: 3.4, gula: 1.2, garam: 0.7, tag: '', e: '🥗' },
    { id: 'pisang', name: 'Pisang Segar', cat: 'buah', unit: '1 buah sdg', harga: 2500, kcal: 105, karbo: 27, protein: 1.3, lemak: 0.4, serat: 3.1, gula: 14.0, garam: 0.0, tag: '', e: '🍌' },
    { id: 'es_teh', name: 'Es Teh Manis', cat: 'minuman', unit: '1 gelas', harga: 3000, kcal: 110, karbo: 28, protein: 0.0, lemak: 0.0, serat: 0.0, gula: 24.0, garam: 0.0, tag: 'Tinggi Gula', e: '🥤' },
  ];
  MENU.forEach((m) => { m.img = IMGS[m.id]; });
  const CATS = [['all', 'Semua'], ['pokok', 'Pokok'], ['lauk', 'Lauk'], ['sayur', 'Sayur'], ['buah', 'Buah'], ['minuman', 'Minuman']];

  /* ---------- Tantangan ---------- */
  const CHALLENGES = [
    { id: 1, tag: 'Hemat & Gizi', title: 'Jajan Hemat Kantin', icon: 'savings', chip: 'bg-secondary-container text-on-secondary-container', iconCls: 'text-secondary',
      desc: 'Uang saku terbatas bukan alasan makan asal kenyang! Susun menu makan siang lokal yang ramah di kantong tapi tetap tinggi protein dan seimbang.',
      rules: [
        { label: 'Total Harga ≤ Rp15.000', ok: (t) => t.harga <= 15000, now: (t) => formatRp(t.harga) },
        { label: 'Protein Minimal ≥ 18g', ok: (t) => t.protein >= 18, now: (t) => `${fmt1(t.protein)}g` },
        { label: 'Skor Gizi ≥ 80', ok: (t) => t.skor >= 80, now: (t) => `${t.skor}` },
      ] },
    { id: 2, tag: 'Fokus Kelas', title: 'Fokus Belajar & Anti-Ngantuk', icon: 'psychology', chip: 'bg-tertiary-container text-on-tertiary-container', iconCls: 'text-tertiary',
      desc: 'Hindari jebakan minuman manis yang bikin ngantuk saat jam pelajaran! Rancang menu rendah gula dan kaya serat agar energi stabil.',
      rules: [
        { label: 'Tanpa Minuman Manis', ok: (t, p) => !(p.es_teh > 0), now: (t, p) => (p.es_teh > 0 ? 'ada es teh' : 'aman') },
        { label: 'Kaya Serat (≥ 8g)', ok: (t) => t.serat >= 8, now: (t) => `${fmt1(t.serat)}g` },
        { label: 'Skor Gizi ≥ 85', ok: (t) => t.skor >= 85, now: (t) => `${t.skor}` },
      ] },
    { id: 3, tag: 'Ekskul & Olahraga', title: 'Anak SMP Aktif Ekskul', icon: 'local_fire_department', chip: 'bg-surface-variant text-on-surface-variant', iconCls: 'text-primary',
      desc: 'Setelah latihan basket atau pramuka, tubuh butuh pemulihan otot, energi cukup, dan hidrasi air putih yang optimal.',
      rules: [
        { label: 'Energi 500 – 700 kkal', ok: (t) => t.kcal >= 500 && t.kcal <= 700, now: (t) => `${t.kcal} kkal` },
        { label: 'Tinggi Protein (≥ 24g)', ok: (t) => t.protein >= 24, now: (t) => `${fmt1(t.protein)}g` },
        { label: 'Air Putih (≥ 2 gelas)', ok: (t, p, w) => w >= 2, now: (t, p, w) => `${w} gelas` },
      ] },
  ];

  /* ---------- State ---------- */
  const state = {
    plate: { nasi_putih: 1, tempe_goreng: 1, sayur_bayam: 1, pisang: 1 },
    water: 1, cat: 'all', q: '', challenge: null,
    lab: { gula: 25, garam: 3, lemak: 35, bb: 45, sport: 30, temp: 200, karbo: 150, serat: 35, gulaT: 5 },
    pilar: 1, mitos: [], resetArmed: false,
  };
  const LAB_DEFAULT = Object.assign({}, state.lab);

  /* ---------- Perhitungan ---------- */
  function calc() {
    const t = { harga: 0, kcal: 0, karbo: 0, protein: 0, lemak: 0, serat: 0, gula: 0, garam: 0 };
    const c = { pokok: 0, lauk: 0, sayur: 0, buah: 0 };
    MENU.forEach((m) => {
      const q = state.plate[m.id] || 0; if (!q) return;
      ['harga', 'kcal', 'karbo', 'protein', 'lemak', 'serat', 'gula', 'garam'].forEach((k) => { t[k] += m[k] * q; });
      if (c[m.cat] !== undefined) c[m.cat] += q;
    });
    const total = c.pokok + c.lauk + c.sayur + c.buah;
    const pct = {}; Object.keys(c).forEach((k) => { pct[k] = Math.round((c[k] / (total || 1)) * 100); });
    let skor = 0;
    if (c.pokok > 0) skor += 25; if (c.lauk > 0) skor += 25; if (c.sayur > 0) skor += 25; if (c.buah > 0) skor += 15;
    if (state.water >= 1) skor += 10;
    if ((state.plate.es_teh || 0) > 0) skor = Math.max(0, skor - 10);
    t.skor = skor; t.kcal = Math.round(t.kcal);
    return { t, c, pct, total, skor };
  }

  function statusOf(r) {
    const names = { pokok: 'makanan pokok', lauk: 'lauk', sayur: 'sayur', buah: 'buah' };
    const missing = Object.keys(names).filter((k) => r.c[k] === 0);
    if (!Object.keys(state.plate).some((k) => state.plate[k] > 0)) return { tone: 'bg-error-container text-on-error-container', icon: 'info', title: 'Piring masih kosong', desc: 'Pilih menu dari katalog untuk mulai menyusun piringmu.' };
    if ((state.plate.es_teh || 0) > 0) return { tone: 'bg-surface-variant text-on-surface-variant', icon: 'warning', title: 'Awas minuman manis', desc: 'Es teh manis menambah 24 g gula, hampir separuh batas harian. Coba Smart Swap ke air putih!' };
    if (missing.length) return { tone: 'bg-surface-variant text-on-surface-variant', icon: 'info', title: 'Piring belum lengkap', desc: `Tambahkan ${missing.map((k) => names[k]).join(', ')} agar gizinya seimbang.` };
    if (r.pct.pokok > 45) return { tone: 'bg-surface-variant text-on-surface-variant', icon: 'info', title: 'Pokok terlalu banyak', desc: 'Isi Piringku menganjurkan pokok sekitar 1/3 piring. Tambah sayur atau lauk.' };
    if (r.pct.sayur < 25) return { tone: 'bg-surface-variant text-on-surface-variant', icon: 'info', title: 'Sayur masih kurang', desc: 'Sayur sebaiknya sekitar 1/3 piring. Tambah satu porsi sayur lagi!' };
    if (r.skor >= 90) return { tone: 'bg-secondary-container text-on-secondary-container', icon: 'check_circle', title: 'Porsi Seimbang!', desc: 'Pokok, lauk, sayur, buah, dan air putih sudah lengkap. Mantap!' };
    return { tone: 'bg-secondary-container text-on-secondary-container', icon: 'check_circle', title: 'Porsi Hampir Seimbang', desc: 'Kombinasi sudah bagus. Jangan lupa minum air putih untuk skor penuh.' };
  }

  function smooth(pts) {
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`;
    }
    return d;
  }
  const clampY = (y) => Math.max(14, Math.min(72, y));
  function energyCurve(t) {
    const y1 = t.kcal ? 65 - Math.min(45, t.kcal / 14) : 65;
    const crash = Math.max(0, Math.min(40, t.gula * 0.9 - t.serat * 2.2));
    const ys = [65, y1, y1 + crash * 0.35 + 4, y1 + crash * 0.7 + 8, y1 + crash + 12].map(clampY);
    const xs = [15, 78, 142, 206, 270];
    const pts = xs.map((x, i) => [x, Math.round(ys[i])]);
    return { pts, d: smooth(pts), stable: crash <= 10 };
  }

  /* ---------- Komponen ---------- */
  const panel = 'rounded bg-surface-container-lowest border-2 border-ink arcade-shadow p-3.5 lg:p-5 lg:rounded-md';
  const navClass = {
    base: 'nav-link arcade-press inline-flex items-center justify-center gap-1 min-h-10 px-2 py-1.5 rounded-full border-2 border-ink font-label text-label-sm lg:min-h-11 lg:px-4 lg:py-2 lg:gap-2 lg:text-label-lg lg:arcade-shadow-sm',
    on: ' bg-ink text-on-primary', off: ' bg-surface-container-low text-on-surface',
  };
  const foodImg = (m, size) => `<img src="${m.img}" alt="" referrerpolicy="no-referrer" loading="lazy" data-emoji="${m.e}" class="${size} rounded object-cover border-2 border-ink shrink-0 bg-surface-container">`;
  const meter = (label, valId, barId, tone) => `
    <div><div class="flex items-center justify-between gap-2"><span class="font-label text-label-sm text-on-surface-variant">${label}</span><span id="${valId}" class="font-mono text-mono-sm tabular-nums"></span></div>
    <div class="h-3 mt-1 rounded-full bg-surface-container-high border border-ink overflow-hidden"><div id="${barId}" class="h-full ${tone}" style="width:0%"></div></div></div>`;

  /* =====================================================================
     SIMULATOR PIRING
     ===================================================================== */
  function renderSimulator() {
    $('view').innerHTML = `
      <div id="sim-challenge" class="empty:hidden"></div>
      <div class="grid gap-4 lg:grid-cols-[1.1fr_1fr_1fr] lg:gap-gutter-lg lg:items-start">

        <section aria-label="Visualisasi Isi Piringku" class="${panel} order-1 lg:order-2 flex flex-col gap-3 lg:gap-4">
          <header class="flex items-center justify-between gap-2">
            <div><h2 class="font-title text-title-lg lg:text-headline-md">Visualisasi Isi Piringku</h2><p class="hidden lg:block font-body text-body-md text-on-surface-variant">Standar Gizi Seimbang Kemenkes RI</p></div>
            <button type="button" data-action="water" class="lg:hidden arcade-press inline-flex items-center gap-1 px-2.5 py-1 min-h-9 rounded-full bg-tertiary-container text-on-tertiary-container border border-ink font-label text-label-sm"><span class="material-symbols-outlined text-sm" aria-hidden="true">water_drop</span><span data-water-text>+1 Air</span></button>
            <div class="hidden lg:block rounded bg-ink text-on-primary border-2 border-ink px-3 py-1.5 text-center shrink-0" aria-live="polite"><span class="font-label text-label-sm block leading-none">SKOR GIZI</span><span data-score="desktop" class="font-mono text-mono-lg text-secondary-container tabular-nums"></span></div>
          </header>
          <div id="sim-viz" class="flex flex-col gap-3 lg:gap-4"></div>
        </section>

        <section aria-label="Katalog Pangan Lokal" class="${panel} order-2 lg:order-1 flex flex-col gap-3">
          <header class="flex items-center justify-between gap-2"><div><h2 class="font-title text-title-lg lg:text-headline-md">Katalog Pangan Lokal</h2><p class="hidden lg:block font-body text-body-md text-on-surface-variant">Pilih menu untuk ditambahkan ke piringmu</p></div><span id="sim-count" class="font-label text-label-sm text-on-surface-variant shrink-0"></span></header>
          <label class="relative block"><span class="sr-only">Cari menu lokal</span>
            <span class="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-outline" aria-hidden="true">search</span>
            <input id="sim-search" type="search" value="${state.q}" placeholder="Cari nasi, ayam, bayam, es teh..." class="w-full min-h-10 pl-9 pr-3 rounded border-2 border-ink bg-surface-container-lowest font-body text-body-md focus:ring-0 focus:border-ink"></label>
          <div id="sim-chips" class="flex items-center gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Kategori makanan"></div>
          <div id="sim-list" class="flex flex-col gap-2.5"></div>
        </section>

        <section aria-label="Ringkasan Gizi dan Energi" class="${panel} order-3 flex flex-col gap-3 lg:gap-4">
          <header><h2 class="font-title text-title-lg lg:text-headline-md">Ringkasan Gizi &amp; Energi</h2><p class="hidden lg:block font-body text-body-md text-on-surface-variant">Estimasi total harga, kalori &amp; respons energi</p></header>
          <div id="sim-sum" class="flex flex-col gap-3 lg:gap-4"></div>
        </section>
      </div>

      <div id="sim-bar" class="lg:hidden fixed bottom-0 left-0 right-0 z-20 max-w-md mx-auto bg-surface-container-lowest border-t-2 border-ink px-4 py-3 flex items-center justify-between gap-2"></div>`;
    updateSim(true);
  }

  function chipsHtml() {
    return CATS.map(([k, l]) => `<button type="button" data-action="cat" data-cat="${k}" aria-pressed="${state.cat === k}" class="shrink-0 min-h-9 px-3 py-1 rounded-full border-2 border-ink font-label text-label-sm ${state.cat === k ? 'bg-ink text-on-primary' : 'bg-surface-container-lowest text-on-surface'}">${l}</button>`).join('');
  }
  function listHtml() {
    const q = state.q.trim().toLowerCase();
    const items = MENU.filter((m) => (state.cat === 'all' || m.cat === state.cat) && m.name.toLowerCase().includes(q));
    $('sim-count').textContent = `${items.length} Menu`;
    if (!items.length) return `<p class="font-body text-body-md text-on-surface-variant py-4 text-center">Menu tidak ditemukan. Coba kata kunci lain.</p>`;
    return items.map((m) => {
      const n = state.plate[m.id] || 0;
      return `<article class="rounded bg-surface-container-low border-2 border-ink p-2.5 flex items-center justify-between gap-2.5">
        <div class="flex items-center gap-2.5 min-w-0">${foodImg(m, 'w-12 h-12')}
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap"><h3 class="font-body text-title-md leading-tight">${m.name}</h3>${m.tag ? `<span class="font-label text-label-sm px-1.5 py-0.5 rounded bg-surface-variant text-on-surface-variant border border-ink">${m.tag}</span>` : ''}</div>
            <p class="font-label text-label-sm text-on-surface-variant">${m.unit} • <span class="text-secondary font-mono">${formatRp(m.harga)}</span></p>
            <p class="font-mono text-mono-sm text-on-surface-variant tabular-nums">${m.kcal} kkal • P: ${m.protein}g • L: ${m.lemak}g</p>
          </div></div>
        <div class="flex items-center gap-1.5 shrink-0">
          ${n > 0 ? `<button type="button" data-action="qty" data-id="${m.id}" data-d="-1" aria-label="Kurangi ${m.name}" class="arcade-press w-9 h-9 rounded bg-surface-container-lowest border-2 border-ink flex items-center justify-center"><span class="material-symbols-outlined text-base" aria-hidden="true">remove</span></button><span class="font-mono text-mono-md tabular-nums w-4 text-center" aria-label="${n} porsi">${n}</span>` : ''}
          <button type="button" data-action="qty" data-id="${m.id}" data-d="1" aria-label="Tambah ${m.name}" class="arcade-press w-10 h-10 rounded bg-secondary text-on-secondary border-2 border-ink arcade-shadow-sm flex items-center justify-center"><span class="material-symbols-outlined text-lg" aria-hidden="true">add</span></button>
        </div></article>`;
    }).join('');
  }

  function vizHtml(r) {
    const waterTxt = `${state.water} gls`;
    const items = MENU.filter((m) => state.plate[m.id] > 0).map((m) => `<li class="flex items-center justify-between gap-2 bg-surface-container-low border border-ink rounded px-2.5 py-1.5"><span class="font-body text-body-md">${state.plate[m.id]}x ${m.name}</span><span class="font-mono text-mono-sm text-on-surface-variant tabular-nums">${formatRp(m.harga * state.plate[m.id])}</span></li>`).join('');
    const q = (cls, lab, id, val, valCls) => `<div class="${cls}"><span class="font-label text-label-sm">${lab}</span><span class="font-mono text-mono-md tabular-nums ${valCls}">${val}%</span></div>`;
    return `
      <div class="grid grid-cols-4 gap-1.5 text-center lg:hidden">
        <div class="rounded bg-surface-variant border border-ink p-1.5"><span class="font-label text-label-sm text-on-surface-variant block">Pokok</span><span class="font-mono text-mono-sm text-primary tabular-nums">${r.pct.pokok}%</span></div>
        <div class="rounded bg-secondary-container border border-ink p-1.5"><span class="font-label text-label-sm text-on-secondary-container block">Sayur</span><span class="font-mono text-mono-sm text-secondary tabular-nums">${r.pct.sayur}%</span></div>
        <div class="rounded bg-surface-container-low border border-ink p-1.5"><span class="font-label text-label-sm block">Lauk</span><span class="font-mono text-mono-sm tabular-nums">${r.pct.lauk}%</span></div>
        <div class="rounded bg-tertiary-container border border-ink p-1.5"><span class="font-label text-label-sm text-on-tertiary-container block">Buah</span><span class="font-mono text-mono-sm text-on-tertiary-container tabular-nums">${r.pct.buah}%</span></div>
      </div>

      <div class="hidden lg:flex items-center gap-gutter-md">
        <div class="relative w-48 h-48 rounded-full border-2 border-ink bg-surface-container-lowest arcade-shadow-sm grid grid-cols-2 grid-rows-2 overflow-hidden shrink-0" role="img" aria-label="Isi piring: pokok ${r.pct.pokok}%, sayur ${r.pct.sayur}%, lauk ${r.pct.lauk}%, buah ${r.pct.buah}%">
          ${q('border-r border-b border-ink bg-surface-variant p-2 flex flex-col items-center justify-center text-center text-on-surface-variant', 'POKOK', '', r.pct.pokok, 'text-primary')}
          ${q('border-b border-ink bg-secondary-container p-2 flex flex-col items-center justify-center text-center text-on-secondary-container', 'SAYUR', '', r.pct.sayur, 'text-secondary')}
          ${q('border-r border-ink bg-surface-container-low p-2 flex flex-col items-center justify-center text-center', 'LAUK', '', r.pct.lauk, '')}
          ${q('bg-tertiary-container p-2 flex flex-col items-center justify-center text-center text-on-tertiary-container', 'BUAH', '', r.pct.buah, '')}
          <div class="absolute inset-0 flex items-center justify-center pointer-events-none"><div class="w-14 h-14 rounded-full bg-surface-container-lowest border-2 border-ink flex items-center justify-center text-center"><span class="font-label text-label-sm leading-tight">ISI<br>PIRING</span></div></div>
        </div>
        <div class="flex-1 rounded bg-surface-container-lowest border-2 border-ink p-3 flex flex-col items-center gap-2 text-center">
          <span class="material-symbols-outlined text-tertiary text-3xl" aria-hidden="true">water_drop</span>
          <span class="font-mono text-mono-md tabular-nums">${waterTxt}</span>
          <span class="font-label text-label-sm text-on-surface-variant">Air Putih</span>
          <button type="button" data-action="water" class="arcade-press min-h-9 px-3 rounded bg-tertiary-container text-on-tertiary-container border-2 border-ink arcade-shadow-sm font-label text-label-sm">+1 Gelas</button>
        </div>
      </div>

      <div class="hidden lg:grid grid-cols-2 gap-1.5 font-label text-label-sm text-on-surface-variant">
        <span>● Pokok: ideal ~33%</span><span>● Sayur: ideal ~33%</span><span>● Lauk: ideal ~17%</span><span>● Buah: ideal ~17%</span>
      </div>

      <div class="hidden lg:flex flex-col gap-2"><h3 class="font-title text-title-md">Isi Piringmu Saat Ini</h3>
        <ul class="flex flex-col gap-1.5">${items || '<li class="font-body text-body-md text-on-surface-variant">Piring masih kosong. Tambahkan menu dari katalog!</li>'}</ul></div>

      <div class="hidden lg:flex gap-2">
        <button type="button" data-action="swap" class="arcade-press flex-1 inline-flex items-center justify-center gap-1.5 min-h-11 px-3 rounded bg-primary-container text-on-primary-container border-2 border-ink arcade-shadow-sm font-label text-label-lg"><span class="material-symbols-outlined text-lg" aria-hidden="true">auto_fix_high</span>Smart Swap</button>
        <button type="button" data-action="reset" class="arcade-press inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded bg-surface-container-low border-2 border-ink arcade-shadow-sm font-label text-label-lg"><span class="material-symbols-outlined text-lg" aria-hidden="true">restart_alt</span>Reset</button>
      </div>`;
  }

  function sumHtml(r) {
    const s = statusOf(r), cv = energyCurve(r.t);
    const grid = [15, 78, 142, 206, 270].map((x) => `<line x1="${x}" y1="10" x2="${x}" y2="75" stroke="#8D7167" stroke-width="1" stroke-dasharray="3 3"/>`).join('');
    const dots = cv.pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 0 ? 4 : 3.5}" fill="${i === 0 ? '#FF6B2C' : '#006685'}" stroke="#1B1C19" stroke-width="2"/>`).join('');
    const labels = ['0j', '1j', '2j', '3j', '4j'].map((l, i) => `<text x="${[10, 72, 136, 200, 260][i]}" y="90" font-size="10" fill="#594139" font-family="JetBrains Mono">${l}</text>`).join('');
    const ggl = (lab, id, val, max, tone) => { const p = Math.min(100, Math.round((val / max) * 100)); const over = val > max;
      return `<div><div class="flex items-center justify-between gap-2"><span class="font-label text-label-sm">${lab}</span><span class="font-mono text-mono-sm tabular-nums ${over ? 'text-error' : ''}">${fmt1(val)}g / ${max}g</span></div>
        <div class="h-3 mt-1 rounded-full bg-surface-container-high border border-ink overflow-hidden"><div class="h-full ${over ? 'bg-error' : tone}" style="width:${p}%"></div></div></div>`; };
    const macro = (l, v, cls) => `<div class="rounded ${cls} border border-ink p-1.5 text-center"><span class="font-label text-label-sm block">${l}</span><span class="font-mono text-mono-sm tabular-nums">${fmt1(v)}g</span></div>`;
    return `
      <div class="hidden lg:grid grid-cols-2 gap-2">
        <div class="rounded bg-secondary-container text-on-secondary-container border-2 border-ink p-3"><span class="font-label text-label-sm block">Total Harga</span><span class="font-mono text-mono-lg tabular-nums">${formatRp(r.t.harga)}</span></div>
        <div class="rounded bg-primary-container text-on-primary-container border-2 border-ink p-3"><span class="font-label text-label-sm block">Total Energi</span><span class="font-mono text-mono-lg tabular-nums">${r.t.kcal} kkal</span></div>
      </div>
      <div class="rounded ${s.tone} border-2 border-ink p-3 flex items-start gap-2.5" aria-live="polite"><span class="material-symbols-outlined text-2xl shrink-0" aria-hidden="true">${s.icon}</span><div><span class="font-body text-title-md block">${s.title}</span><p class="font-body text-body-md">${s.desc}</p></div></div>
      <div class="rounded bg-surface-container-low border-2 border-ink p-3 flex flex-col gap-2">
        <div class="flex items-center justify-between"><span class="font-title text-title-md">Kurva Energi Belajar (0–4 Jam)</span><span class="font-label text-label-sm ${cv.stable ? 'text-tertiary' : 'text-error'}">${r.total ? (cv.stable ? 'Stabil' : 'Rawan Ngantuk') : '-'}</span></div>
        <svg viewBox="0 0 280 96" class="w-full h-24 overflow-visible" role="img" aria-label="Grafik energi 4 jam">${grid}<line x1="15" y1="75" x2="270" y2="75" stroke="#1B1C19" stroke-width="2"/><path d="${cv.d}" fill="none" stroke="${cv.stable ? '#006685' : '#BA1A1A'}" stroke-width="4" stroke-linecap="round"/>${dots}${labels}</svg>
      </div>
      <div class="rounded bg-surface-container-low border-2 border-ink p-3 flex flex-col gap-2.5">
        <div class="flex items-center justify-between"><span class="font-title text-title-md">Batas Harian GGL</span><span class="font-label text-label-sm text-on-surface-variant">Permenkes RI</span></div>
        ${ggl('Gula (maks 50g)', '', r.t.gula, 50, 'bg-primary-container')}${ggl('Garam (maks 5g)', '', r.t.garam, 5, 'bg-tertiary-container')}${ggl('Lemak (maks 67g)', '', r.t.lemak, 67, 'bg-secondary')}
      </div>
      <div class="grid grid-cols-4 gap-1.5">${macro('Karbo', r.t.karbo, 'bg-surface-variant')}${macro('Protein', r.t.protein, 'bg-secondary-container')}${macro('Lemak', r.t.lemak, 'bg-surface-container-low')}${macro('Serat', r.t.serat, 'bg-tertiary-container')}</div>`;
  }

  function barHtml(r) {
    return `<div><span class="font-label text-label-sm text-on-surface-variant block">Total Harga &amp; Kalori</span>
        <div class="flex items-baseline gap-2"><span class="font-mono text-mono-md text-secondary tabular-nums">${formatRp(r.t.harga)}</span><span class="font-mono text-mono-sm text-primary tabular-nums">${r.t.kcal} kkal</span></div></div>
      <div class="flex gap-1.5">
        <button type="button" data-action="swap" aria-label="Smart Swap" class="arcade-press inline-flex items-center gap-1 min-h-10 px-3 rounded bg-primary-container text-on-primary-container border-2 border-ink arcade-shadow-sm font-label text-label-lg"><span class="material-symbols-outlined text-base" aria-hidden="true">auto_fix_high</span>Swap</button>
        <button type="button" data-action="reset" class="arcade-press inline-flex items-center gap-1 min-h-10 px-3 rounded bg-surface-container-low border-2 border-ink arcade-shadow-sm font-label text-label-lg"><span class="material-symbols-outlined text-base" aria-hidden="true">restart_alt</span>Reset</button>
      </div>`;
  }

  function challengeHtml(r) {
    const ch = CHALLENGES.find((c) => c.id === state.challenge); if (!ch) return '';
    const res = ch.rules.map((ru) => ({ ru, ok: ru.ok(r.t, state.plate, state.water) }));
    const won = res.every((x) => x.ok) && r.total > 0;
    if (won && !persisted.done[ch.id]) { persisted.done[ch.id] = true; store.save(persisted); }
    return `<section class="${won ? 'bg-secondary-container' : 'bg-surface-container-lowest'} rounded border-2 border-ink arcade-shadow p-3.5 lg:p-4 flex flex-col gap-2.5 pop" aria-label="Tantangan aktif">
      <div class="flex items-center justify-between gap-2"><span class="font-label text-label-sm px-2.5 py-0.5 rounded-full border border-ink ${ch.chip}">Tantangan #${ch.id} • ${ch.tag}</span>
        <button type="button" data-action="leave" class="font-label text-label-sm underline min-h-8 px-1">Keluar</button></div>
      <h2 class="font-headline text-title-lg lg:text-headline-md">${won ? '🎉 Tantangan Berhasil!' : ch.title}</h2>
      <ul class="grid gap-1 lg:grid-cols-3">${res.map(({ ru, ok }) => `<li class="flex items-center gap-1.5 font-body text-body-md"><span class="material-symbols-outlined text-base ${ok ? 'text-secondary' : 'text-outline'}" aria-hidden="true">${ok ? 'check_circle' : 'radio_button_unchecked'}</span><span>${ru.label} <span class="font-mono text-mono-sm text-on-surface-variant">(sekarang: ${ru.now(r.t, state.plate, state.water)})</span></span></li>`).join('')}</ul>
      ${won ? `<a href="#tantangan" class="arcade-press self-start inline-flex items-center min-h-10 px-4 rounded bg-ink text-on-primary border-2 border-ink arcade-shadow-sm font-label text-label-lg">Pilih tantangan lain</a>` : ''}
    </section>`;
  }

  function updateSim(full) {
    const r = calc();
    if (full) { $('sim-chips').innerHTML = chipsHtml(); }
    $('sim-list').innerHTML = listHtml();
    $('sim-viz').innerHTML = vizHtml(r);
    $('sim-sum').innerHTML = sumHtml(r);
    $('sim-bar').innerHTML = barHtml(r);
    $('sim-challenge').innerHTML = challengeHtml(r);
    document.querySelectorAll('[data-water-text]').forEach((el) => { el.textContent = `+1 Air (${state.water} gls)`; });
    updateScore(r.skor);
  }
  function updateScore(skor) {
    const s = skor === undefined ? calc().skor : skor;
    document.querySelectorAll('[data-score]').forEach((el) => { el.textContent = `${s}/100`; });
  }

  /* =====================================================================
     LAB TAKARAN
     ===================================================================== */
  function sliderCard(o) {
    return `<article class="rounded bg-surface-container-low border-2 border-ink p-3.5 flex flex-col gap-2.5">
      <div class="flex items-center justify-between gap-2"><span class="font-title text-title-md">${o.title}</span><span id="badge-${o.k}" class="font-label text-label-sm px-2.5 py-0.5 rounded-full border border-ink"></span></div>
      <div class="flex items-end justify-between gap-2"><div><span id="val-${o.k}" class="font-mono text-mono-lg tabular-nums"></span> <span class="font-label text-label-sm text-on-surface-variant">gram/hari</span></div><span id="eq-${o.k}" class="font-mono text-mono-md text-${o.tone} tabular-nums"></span></div>
      <input id="slider-${o.k}" data-lab="${o.k}" type="range" min="0" max="${o.max}" step="${o.step}" value="${state.lab[o.k]}" aria-label="${o.title}" class="accent-${o.tone}">
      <p id="note-${o.k}" class="font-body text-body-md text-on-surface-variant"></p></article>`;
  }
  function rangeRow(label, valId, key, min, max, step, aria) {
    return `<div><div class="flex items-center justify-between font-label text-label-lg"><span>${label}</span><span id="${valId}" class="font-mono text-mono-md tabular-nums"></span></div>
      <input type="range" data-lab="${key}" min="${min}" max="${max}" step="${step}" value="${state.lab[key]}" aria-label="${aria}" class="accent-primary"></div>`;
  }
  function renderTakaran() {
    const temps = [['Sejuk', 0], ['Normal', 200], ['Panas', 450]];
    const gl = [20, 88, 156, 224, 292, 345].map((x) => `<line x1="${x}" y1="10" x2="${x}" y2="85" stroke="#8D7167" stroke-width="1" stroke-dasharray="3 3"/>`).join('');
    const gt = [['0m', 12], ['30m', 78], ['60m', 146], ['120m', 212], ['180m', 280], ['240m', 330]].map(([l, x]) => `<text x="${x}" y="102" font-size="10" fill="#594139" font-family="JetBrains Mono">${l}</text>`).join('');
    $('view').innerHTML = `
      <section class="rounded bg-secondary-container text-on-secondary-container border-2 border-ink arcade-shadow p-3.5 lg:p-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:rounded-md">
        <div><span class="hidden lg:block font-label text-label-sm">EKSPERIMEN GIZI REAL-TIME</span><h2 class="font-headline text-headline-md lg:text-headline-lg">Lab Takaran &amp; Simulasi Gizi</h2>
          <p class="font-body text-body-md lg:max-w-2xl">Geser slider untuk melihat konversi sendok G4-G1-L5, kebutuhan cairan harian, dan kurva energi (glikemik) secara langsung.</p></div>
        <button type="button" data-action="lab-reset" class="arcade-press self-start inline-flex items-center gap-1.5 min-h-11 px-4 rounded bg-surface-container-lowest text-on-surface border-2 border-ink arcade-shadow-sm font-label text-label-lg"><span class="material-symbols-outlined text-lg" aria-hidden="true">restart_alt</span>Reset Semua Slider</button>
      </section>

      <section aria-label="Simulator Takaran G4-G1-L5" class="${panel} flex flex-col gap-3">
        <header class="flex flex-wrap items-center justify-between gap-2"><div><h3 class="font-title text-title-lg lg:text-headline-md">1. Takaran G4 – G1 – L5 &amp; Ekuivalensi</h3><p class="font-body text-body-md text-on-surface-variant">Bandingkan asupanmu dengan batas harian Permenkes RI.</p></div>
          <span class="font-mono text-mono-sm px-2.5 py-1 rounded-full bg-surface-variant border border-ink">Gula 50g • Garam 5g • Lemak 67g</span></header>
        <div class="grid gap-3 lg:grid-cols-3">
          ${sliderCard({ k: 'gula', title: 'Asupan Gula Harian', max: 120, step: 1, tone: 'primary' })}
          ${sliderCard({ k: 'garam', title: 'Asupan Garam Harian', max: 12, step: 0.5, tone: 'tertiary' })}
          ${sliderCard({ k: 'lemak', title: 'Asupan Lemak Harian', max: 120, step: 1, tone: 'secondary' })}
        </div>
      </section>

      <div class="grid gap-4 lg:grid-cols-2 lg:gap-gutter-lg">
        <section aria-label="Simulator Hidrasi dan Energi" class="${panel} flex flex-col gap-4">
          <header><h3 class="font-title text-title-lg lg:text-headline-md">2. Hidrasi &amp; Energi</h3><p class="font-body text-body-md text-on-surface-variant">Estimasi kebutuhan cairan &amp; kalori harian anak SMP (perkiraan kasar, bukan hasil pemeriksaan).</p></header>
          ${rangeRow('Berat Badan', 'val-bb', 'bb', 30, 85, 1, 'Berat badan dalam kg')}
          ${rangeRow('Durasi Olahraga / Ekskul', 'val-sport', 'sport', 0, 120, 15, 'Durasi olahraga harian')}
          <div><span class="font-label text-label-lg block mb-1.5">Kondisi Suhu Lingkungan</span>
            <div class="grid grid-cols-3 gap-2" role="group" aria-label="Suhu">${temps.map(([l, v]) => `<button type="button" data-action="temp" data-temp="${v}" class="temp-btn min-h-10 rounded border-2 border-ink font-label text-label-sm">${l}</button>`).join('')}</div></div>
          <div class="grid grid-cols-2 gap-2">
            <div class="rounded bg-tertiary-container text-on-tertiary-container border-2 border-ink p-3"><span class="font-label text-label-sm block">TARGET CAIRAN</span><span id="target-cairan" class="font-mono text-mono-lg tabular-nums"></span><span id="target-gelas" class="font-body text-body-md block"></span></div>
            <div class="rounded bg-primary-container text-on-primary-container border-2 border-ink p-3"><span class="font-label text-label-sm block">ESTIMASI ENERGI</span><span id="target-energi" class="font-mono text-mono-lg tabular-nums"></span><span class="font-body text-body-md block">kebutuhan/hari</span></div>
          </div>
        </section>

        <section aria-label="Kurva Glikemik" class="${panel} flex flex-col gap-4">
          <header class="flex flex-wrap items-start justify-between gap-2"><div><h3 class="font-title text-title-lg lg:text-headline-md">3. Kurva Glikemik (0–240 Menit)</h3><p class="font-body text-body-md text-on-surface-variant">Lihat bagaimana serat sayur menahan lonjakan gula darah.</p></div><span id="glikemik-status" class="font-label text-label-sm px-3 py-1 rounded-full border border-ink"></span></header>
          ${rangeRow('Karbohidrat', 'val-karbo', 'karbo', 50, 250, 10, 'Karbohidrat gram')}
          ${rangeRow('Proporsi Serat', 'val-serat', 'serat', 0, 50, 5, 'Proporsi sayur dan serat')}
          ${rangeRow('Gula Tambahan', 'val-gulaT', 'gulaT', 0, 50, 5, 'Gula tambahan gram')}
          <div class="rounded bg-surface-container-low border-2 border-ink p-3"><svg viewBox="0 0 360 110" class="w-full h-32 overflow-visible" role="img" aria-label="Kurva glikemik 0 sampai 240 menit">${gl}<line x1="20" y1="85" x2="345" y2="85" stroke="#1B1C19" stroke-width="2"/><path id="glikemik-path" d="" fill="none" stroke="#006D37" stroke-width="4" stroke-linecap="round"/>${gt}</svg></div>
          <p id="glikemik-note" class="font-body text-body-md border-2 border-ink rounded p-3"></p>
        </section>
      </div>`;
    updateLab();
  }

  function badge(id, ok) {
    const el = $(id); el.textContent = ok ? 'Zona Aman' : 'Melebihi Batas!';
    el.className = `font-label text-label-sm px-2.5 py-0.5 rounded-full border border-ink ${ok ? 'bg-secondary-container text-on-secondary-container' : 'bg-error-container text-on-error-container'}`;
  }
  function updateLab() {
    const L = state.lab, set = (id, v) => { $(id).textContent = v; };
    set('val-gula', L.gula); set('eq-gula', `≈ ${(L.gula / 12.5).toFixed(1)} sdm`); badge('badge-gula', L.gula <= 50);
    set('note-gula', `Setara ${(L.gula / 24).toFixed(1)} gelas es teh manis. Batas aman: 50g/hari (4 sdm).`);
    set('val-garam', L.garam.toFixed(1)); set('eq-garam', `≈ ${(L.garam / 5).toFixed(1)} sdt`); badge('badge-garam', L.garam <= 5);
    set('note-garam', `Setara garam dalam ${(L.garam / 2.7).toFixed(1)} bungkus mi instan. Batas aman: 5g/hari (1 sdt).`);
    set('val-lemak', L.lemak); set('eq-lemak', `≈ ${(L.lemak / 13.4).toFixed(1)} sdm`); badge('badge-lemak', L.lemak <= 67);
    set('note-lemak', `Setara lemak dalam ${(L.lemak / 8.5).toFixed(1)} potong gorengan. Batas aman: 67g/hari (5 sdm).`);

    const ml = Math.round(L.bb * 35 + L.sport * 5 + L.temp), gls = Math.ceil(ml / 250), kkal = Math.round(L.bb * 32 + L.sport * 6 + 200);
    set('val-bb', `${L.bb} kg`); set('val-sport', `${L.sport} menit/hari`);
    set('target-cairan', `${ml.toLocaleString('id-ID')} ml`); set('target-gelas', `≈ ${gls} gelas (250 ml)`); set('target-energi', `${kkal.toLocaleString('id-ID')} kkal`);
    document.querySelectorAll('.temp-btn').forEach((b) => { const on = +b.dataset.temp === L.temp; b.setAttribute('aria-pressed', on); b.className = `temp-btn min-h-10 rounded border-2 border-ink font-label text-label-sm ${on ? 'bg-ink text-on-primary' : 'bg-surface-container-low'}`; });

    set('val-karbo', `${L.karbo}g`); set('val-serat', `${L.serat}%`); set('val-gulaT', `${L.gulaT}g`);
    const spike = Math.max(15, Math.min(55, 45 - L.serat * 0.6 + L.gulaT * 0.7)), peakY = Math.round(70 - spike);
    $('glikemik-path').setAttribute('d', `M 20 68 Q 95 ${peakY}, 156 ${peakY + 6} T 345 64`);
    const stable = L.serat >= 25 && L.gulaT <= 15;
    const st = $('glikemik-status'); st.textContent = stable ? 'Kenyang Tahan Lama' : 'Rawan Sugar Crash';
    st.className = `font-label text-label-sm px-3 py-1 rounded-full border border-ink ${stable ? 'bg-secondary-container text-on-secondary-container' : 'bg-error-container text-on-error-container'}`;
    const note = $('glikemik-note');
    note.className = `font-body text-body-md border-2 border-ink rounded p-3 ${stable ? 'bg-secondary-container' : 'bg-surface-variant'}`;
    note.innerHTML = stable
      ? '<strong>Analisis Respons Glikemik:</strong> Proporsi sayur/serat yang cukup (≥25%) dan gula tambahan rendah memperlambat penyerapan glukosa, sehingga energi belajar stabil hingga 240 menit.'
      : '<strong>Analisis Respons Glikemik:</strong> Serat rendah atau gula tambahan tinggi membuat gula darah naik cepat lalu turun (sugar crash), yang bisa bikin ngantuk di kelas. Tambah sayur, kurangi gula.';
  }

  /* =====================================================================
     MODE TANTANGAN
     ===================================================================== */
  function renderTantangan() {
    const doneN = CHALLENGES.filter((c) => persisted.done[c.id]).length;
    $('view').innerHTML = `
      <div class="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
        <div><h2 class="font-headline text-headline-md lg:text-headline-lg">Mode Tantangan Gizi${''}</h2>
          <p class="font-body text-body-md text-on-surface-variant lg:max-w-3xl">Pilih misi menu lokal sesuai budget dan target gizimu, lalu racik menunya di Simulator Piring!</p></div>
        <span class="self-start font-mono text-mono-md px-3 py-1.5 rounded-full bg-ink text-on-primary border-2 border-ink">${doneN}/${CHALLENGES.length} selesai</span>
      </div>
      <div class="grid gap-4 lg:grid-cols-3 lg:gap-gutter-lg">
        ${CHALLENGES.map((c) => `
          <article class="${panel} flex flex-col gap-3 justify-between">
            <div class="flex flex-col gap-3">
              <div class="flex items-center justify-between gap-2"><span class="font-label text-label-sm px-2.5 py-0.5 rounded-full border border-ink ${c.chip}">Tantangan #${c.id} • ${c.tag}</span><span class="material-symbols-outlined ${c.iconCls} text-xl" aria-hidden="true">${c.icon}</span></div>
              <h3 class="font-headline text-title-lg lg:text-headline-md">${c.title}${persisted.done[c.id] ? ' <span class="font-label text-label-sm align-middle px-2 py-0.5 rounded-full bg-secondary-container border border-ink">Selesai ✓</span>' : ''}</h3>
              <p class="font-body text-body-md text-on-surface-variant">${c.desc}</p>
              <div><span class="font-label text-label-sm text-on-surface-variant">SYARAT KEMENANGAN:</span>
                <ul class="flex flex-col gap-1 mt-1 font-body text-body-md">${c.rules.map((ru) => `<li class="flex items-center gap-1.5"><span class="material-symbols-outlined text-secondary text-base" aria-hidden="true">check_circle</span>${ru.label}</li>`).join('')}</ul></div>
            </div>
            <button type="button" data-action="start" data-id="${c.id}" class="arcade-press w-full inline-flex items-center justify-center gap-1.5 min-h-11 px-4 py-2 rounded bg-ink text-on-primary border-2 border-ink arcade-shadow-sm font-label text-label-lg"><span class="material-symbols-outlined text-lg" aria-hidden="true">play_arrow</span>${persisted.done[c.id] ? 'Main Lagi' : 'Mulai Tantangan Ini'}</button>
          </article>`).join('')}
      </div>
      <div><button type="button" data-action="reset-progress" class="arcade-press min-h-10 px-3 rounded border-2 border-ink font-label text-label-sm ${state.resetArmed ? 'bg-error-container' : 'bg-surface-container-low'}">${state.resetArmed ? 'Yakin? Ketuk lagi untuk hapus progres' : 'Reset progres tantangan'}</button></div>`;
  }

  /* =====================================================================
     MATERI GIZI
     ===================================================================== */
  const PILARS = {
    1: ['PILAR 1', 'Anekaragam Pangan', 'Pilar 1: Mengonsumsi Anekaragam Pangan', 'Terapkan aturan Isi Piringku: padukan makanan pokok, lauk hewani & nabati, sayuran berwarna, dan buah-buahan setiap kali makan, serta batasi Gula (4 sdm), Garam (1 sdt), dan Lemak (5 sdm).'],
    2: ['PILAR 2', 'Perilaku Hidup Bersih', 'Pilar 2: Membiasakan Perilaku Hidup Bersih', 'Cuci tangan pakai sabun dengan air mengalir sebelum makan dan setelah buang air agar tubuh terhindar dari diare dan infeksi yang mengganggu penyerapan gizi.'],
    3: ['PILAR 3', 'Aktivitas Fisik', 'Pilar 3: Melakukan Aktivitas Fisik', 'Siswa SMP dianjurkan aktif bergerak minimal 60 menit/hari (seperti jalan kaki, bersepeda, atau ekskul olahraga) untuk menjaga kebugaran dan metabolisme.'],
    4: ['PILAR 4', 'Pantau Berat Badan', 'Pilar 4: Memantau Berat Badan Normal', 'Cek berat dan tinggi badan secara berkala di UKS sekolah untuk memastikan pertumbuhan remaja berjalan sehat sesuai kurva IMT/U.'],
  };
  const MITOS = [
    ['Makan malam di atas jam 7 malam pasti langsung bikin gemuk.', 'Kenaikan berat badan dipengaruhi total kalori harian yang berlebih, bukan jam makan semata.'],
    ['Gula aren dan madu boleh dikonsumsi bebas karena alami.', 'Keduanya tetap dihitung sebagai gula tambahan dalam batas maksimal 50g/hari.'],
    ['Minum air es setelah makan membekukan lemak di dalam perut.', 'Tubuh menghangatkan air ke 37°C dengan cepat; lemak dicerna oleh enzim pencernaan.'],
    ['Melewatkan sarapan adalah cara paling efektif menurunkan berat badan.', 'Melewatkan sarapan justru membuat siswa SMP sulit fokus di kelas dan makan berlebih saat siang.'],
    ['Makanan yang tidak terasa asin pasti rendah garam (natrium).', 'Roti, saus, dan camilan manis sering mengandung natrium tersembunyi.'],
    ['Nasi putih harus dihindari total agar pola makan menjadi sehat.', 'Nasi putih aman dikonsumsi dalam porsi seimbang (sekitar 1/3 piring) bersama lauk dan sayur berserat.'],
  ];
  function pilarHtml() {
    const p = PILARS[state.pilar];
    return `<div class="grid grid-cols-2 lg:grid-cols-4 gap-2">${Object.keys(PILARS).map((k) => `<button type="button" data-action="pilar" data-k="${k}" aria-pressed="${+k === state.pilar}" class="arcade-press text-left rounded border-2 border-ink p-3 min-h-14 ${+k === state.pilar ? 'bg-secondary text-on-secondary arcade-shadow-sm' : 'bg-surface-container-low'}"><span class="font-label text-label-sm block">${PILARS[k][0]}</span><span class="font-body text-title-md leading-tight">${PILARS[k][1]}</span></button>`).join('')}</div>
      <div class="rounded bg-secondary-container text-on-secondary-container border-2 border-ink p-3.5 pop"><h3 class="font-title text-title-md">${p[2]}</h3><p class="font-body text-body-md">${p[3]}</p></div>`;
  }
  function mitosHtml() {
    return MITOS.map((m, i) => `<button type="button" data-action="mitos" data-i="${i}" aria-pressed="${!!state.mitos[i]}" class="arcade-press text-left rounded border-2 border-ink arcade-shadow-sm p-3.5 flex flex-col gap-1.5 min-h-28 ${state.mitos[i] ? 'bg-secondary-container' : 'bg-surface-variant'}">
      <div class="flex items-center justify-between gap-2 w-full"><span class="font-label text-label-sm">${state.mitos[i] ? 'FAKTA ILMIAH #' + (i + 1) : 'MITOS #' + (i + 1)}</span><span class="font-label text-label-sm text-on-surface-variant">Ketuk untuk balik</span></div>
      <p class="font-body text-body-md">${state.mitos[i] ? m[1] : '“' + m[0] + '”'}</p></button>`).join('');
  }
  function renderMateri() {
    const zat = [['Karbohidrat Kompleks vs Sederhana', 'Karbohidrat kompleks (nasi merah, kentang, ubi) dicerna perlahan sehingga energi belajar stabil. Gula sederhana (es teh manis) cepat menaikkan gula darah dan memicu ngantuk.'],
      ['Protein Hewani & Nabati', 'Membangun otot, enzim, dan daya tahan tubuh. Kombinasikan protein hewani (ayam, telur, ikan) dan nabati (tempe, tahu) setiap hari.'],
      ['Lemak Sehat, Serat & Air Putih', 'Sayur & buah memasok serat (target 25–30g/hari) serta vitamin, dilengkapi minimal 8 gelas air putih per hari.']];
    $('view').innerHTML = `
      <aside class="rounded bg-primary-container text-on-primary-container border-2 border-ink arcade-shadow p-3 lg:p-4 flex items-start gap-2.5">
        <span class="material-symbols-outlined text-2xl shrink-0" aria-hidden="true">warning</span>
        <div><span class="font-label text-label-sm block">PENAFIAN MEDIS</span><p class="font-body text-body-md">NutriBites dirancang murni sebagai media edukasi literasi gizi untuk siswa SMP. Bukan alat diagnosis medis atau pengganti konsultasi dokter/ahli gizi.</p></div></aside>

      <section aria-label="4 Pilar Gizi Seimbang" class="${panel} flex flex-col gap-3">
        <header class="flex flex-col gap-0.5 lg:flex-row lg:items-end lg:justify-between"><div><span class="font-label text-label-sm text-secondary">MODUL 1 • PEDOMAN GIZI SEIMBANG (PMK NO. 41/2014)</span><h2 class="font-headline text-headline-md">4 Pilar Gizi Seimbang</h2></div><span class="font-label text-label-sm text-on-surface-variant">Ketuk pilar untuk lihat contoh praktik</span></header>
        <div id="pilar-region" class="flex flex-col gap-3">${pilarHtml()}</div>
      </section>

      <div class="grid gap-4 lg:grid-cols-2 lg:gap-gutter-lg">
        <section aria-label="Fungsi Zat Gizi" class="${panel} flex flex-col gap-3"><span class="font-label text-label-sm text-tertiary">MODUL 2 • FUNGSI ZAT GIZI</span><h2 class="font-headline text-headline-md">Makronutrien &amp; Mikronutrien</h2>
          ${zat.map(([t, d]) => `<div class="rounded bg-surface-container-low border border-ink p-3"><h3 class="font-title text-title-md">${t}</h3><p class="font-body text-body-md text-on-surface-variant">${d}</p></div>`).join('')}</section>

        <section aria-label="Literasi Kemasan" class="${panel} flex flex-col gap-3"><span class="font-label text-label-sm text-primary">MODUL 3 • LITERASI KEMASAN</span><h2 class="font-headline text-headline-md">Cara Membaca Tabel Informasi Nilai Gizi</h2>
          <div class="rounded bg-surface-container-lowest border-2 border-ink p-3 font-mono text-mono-sm flex flex-col gap-1">
            <span class="font-label text-label-sm">INFORMASI NILAI GIZI</span><span class="text-on-surface-variant">Takaran Saji: 100 ml • 3 Sajian/Kemasan</span>
            <div class="flex justify-between border-t border-ink pt-1"><span>Energi Total</span><span>110 kkal</span></div>
            <div class="flex justify-between border-t border-ink pt-1"><span>Lemak Total</span><span>2g (3%)</span></div>
            <div class="flex justify-between border-t border-ink pt-1"><span>Gula</span><span>18g</span></div>
            <div class="flex justify-between border-t border-ink pt-1"><span>Garam</span><span>150mg (10%)</span></div></div>
          <div class="rounded bg-secondary-container text-on-secondary-container border border-ink p-3"><strong class="font-title text-title-md block">1. Cek “Sajian per Kemasan”</strong><span class="font-body text-body-md">Jika 3 sajian dan dihabiskan sendiri, kalikan gula (18g × 3 = 54g). Sudah lewat batas harian 50g!</span></div>
          <div class="rounded bg-surface-variant border border-ink p-3"><strong class="font-title text-title-md block">2. Perhatikan % AKG</strong><span class="font-body text-body-md">≤5% tergolong rendah; ≥20% tergolong tinggi (bagus untuk serat, waspada untuk natrium/gula).</span></div></section>
      </div>

      <section aria-label="Mitos vs Fakta Gizi" class="${panel} flex flex-col gap-3">
        <header class="flex flex-col gap-0.5 lg:flex-row lg:items-end lg:justify-between"><div><span class="font-label text-label-sm text-error">MODUL 4 • CEK FAKTA KESEHATAN</span><h2 class="font-headline text-headline-md">Mitos vs Fakta Seputar Gizi</h2></div><span class="font-label text-label-sm text-on-surface-variant">Ketuk kartu untuk melihat fakta ilmiah</span></header>
        <div id="mitos-grid" class="grid gap-2.5 lg:grid-cols-3">${mitosHtml()}</div>
      </section>`;
  }

  /* =====================================================================
     Aksi & routing
     ===================================================================== */
  const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };
  const actions = {
    cat(d) { state.cat = d.cat; $('sim-chips').innerHTML = chipsHtml(); $('sim-list').innerHTML = listHtml(); },
    qty(d) { state.plate[d.id] = Math.max(0, (state.plate[d.id] || 0) + Number(d.d)); updateSim(); },
    water() { state.water += 1; updateSim(); },
    reset() { state.plate = {}; state.water = 0; updateSim(); },
    swap() {
      const p = state.plate;
      if (p.nasi_putih) { p.nasi_merah = (p.nasi_merah || 0) + p.nasi_putih; delete p.nasi_putih; }
      if (p.es_teh) { delete p.es_teh; state.water += 1; }
      updateSim();
    },
    leave() { state.challenge = null; updateSim(); },
    start(d) { state.challenge = Number(d.id); state.plate = {}; state.water = 0; go('#simulator'); },
    temp(d) { state.lab.temp = Number(d.temp); updateLab(); },
    'lab-reset'() { Object.assign(state.lab, LAB_DEFAULT); renderTakaran(); },
    pilar(d) { state.pilar = Number(d.k); $('pilar-region').innerHTML = pilarHtml(); },
    mitos(d) { state.mitos[d.i] = !state.mitos[d.i]; $('mitos-grid').innerHTML = mitosHtml(); },
    'reset-progress'() {
      if (!state.resetArmed) { state.resetArmed = true; renderTantangan(); return; }
      state.resetArmed = false; persisted.done = {}; store.save(persisted); renderTantangan();
    },
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const fn = actions[el.dataset.action]; if (fn) fn(el.dataset);
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'sim-search') { state.q = t.value; $('sim-list').innerHTML = listHtml(); return; }
    if (t.dataset && t.dataset.lab) { state.lab[t.dataset.lab] = Number(t.value); updateLab(); }
  });
  // Foto menu gagal dimuat (offline/URL kedaluwarsa): ganti dengan emoji.
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img && img.tagName === 'IMG' && img.dataset.emoji) {
      const span = document.createElement('span');
      span.className = 'w-12 h-12 rounded border-2 border-ink shrink-0 bg-surface-container flex items-center justify-center text-2xl';
      span.setAttribute('aria-hidden', 'true'); span.textContent = img.dataset.emoji; img.replaceWith(span);
    }
  }, true);

  const routes = { simulator: renderSimulator, takaran: renderTakaran, tantangan: renderTantangan, materi: renderMateri };
  const titles = { simulator: 'Simulator Piring', takaran: 'Lab Takaran', tantangan: 'Mode Tantangan', materi: 'Materi Gizi' };
  function route() {
    const name = (location.hash || '#simulator').slice(1);
    const key = routes[name] ? name : 'simulator';
    state.resetArmed = false;
    routes[key]();
    document.querySelectorAll('[data-route]').forEach((a) => {
      const on = a.dataset.route === key;
      a.className = navClass.base + (on ? navClass.on : navClass.off);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (key !== 'simulator') updateScore();
    document.title = `NutriBites — ${titles[key]}`;
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
