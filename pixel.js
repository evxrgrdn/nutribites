/* NutriBites: sprite pixel 16x16 yang digambar dari teks (tanpa berkas gambar). Dimuat sebelum app.js. */
(() => {
  'use strict';
  const PAL = {
    k: '#1B1C19', w: '#FFFFFF', W: '#E4DCCB', r: '#D93B2B', R: '#8E1F17', o: '#FF6B2C', y: '#FFD23F', Y: '#C99A12',
    g: '#3BB55A', G: '#1B6B34', l: '#86FAA7', b: '#A9743F', B: '#5A3A1E', c: '#F3E3C3', p: '#F28DB2', m: '#C98B7A',
    M: '#9C5A4B', u: '#00A6D6', U: '#BDEBFA', s: '#9AA0A6', t: '#E0A458', a: '#B5651D', v: '#8E5BC4', V: '#5B2F8F',
  };

  /* Setiap baris ditulis dari kiri; baris/kolom yang kurang diisi transparan ('.'). */
  const RAW = {
    nasi_putih: ['', '', '', '....kkkkkkkk', '...kwwwwwwwwk', '..kwwWwwwwwWwk', '..kwwwwwWwwwwk', '..kkkkkkkkkkkk', '..krrrrrrrrrrk', '...krrrrrrrrk', '...krrrrrrrrk', '....kkrrrrkk', '.....kkkkkk'],
    ayam_goreng: ['', '........kkkk', '.......kttttk', '......ktaatttk', '......ktttttak', '......ktattttk', '.....kttttttk', '....ktattttk', '...kttttttk', '..ktaattk', '.kwkkttk', '.kwwkkk', '..kwwk', '...kk'],
    tempe_goreng: ['', '', '', '..kkkkkkkkkkkk', '..kbbcbbbcbbbk', '..kbcbbbbbbcbk', '..kbbbbcbbbbbk', '..kcbbbcbbbcbk', '..kbbbbbbbcbbk', '..kkkkkkkkkkkk'],
    sayur_bayam: ['', '', '....kkk..kkk', '...kgggk.kggk', '..kgGgggkgggk', '..kgggGgggGgk', '..kggGgggggggk', '...kggggGgggk', '....kkgggggk', '.....kgggGk', '......kbbk', '......kbk', '......kkk'],
    tumis_kangkung: ['', '', '', '', '....g.gg.g', '...gGggggGg', '..kgggGggggk', '.kkkkkkkkkkkkk', '.kwwwwwwwwwwwk', '..kkwwwwwwkk', '....kkkkkk'],
    pisang: ['', '', '.............kk', '............kyyk', '...........kyyYk', '..........kyyyYk', '.........kyyyYk', '..kk....kyyyyYk', '.kyyk..kyyyyYk', '.kyyykkyyyyYk', '..kyyyyyyyyYk', '..kyyyyyyyYk', '...kkyyyyYk', '.....kkkkk'],
    es_teh: ['', '..........kr', '.........kr', '...kkkkkkkkkk', '...kUUUUUUUUk', '...kaaWWaaaak', '...kaWWaaaWak', '...kaaaaaWWak', '....kaaaaaak', '....kaaaaaak', '....kkkkkkkk'],
    donat: ['', '', '', '....kkkkkkkk', '..kkppyppppykk', '.kppppppppppppk', '.kpppkkkkkkpppk', '.kppk......kppk', '.kpppkkkkkkpppk', '.kpyppppppyppk', '..kkppppppppkk', '....kkkkkkkk'],
    permen: ['', '', '', '', '..kk...kkk...kk', '.kuuk.krrrk.kuuk', '.kuuukrrwrrkuuuk', '.kuuukrrrrrkuuuk', '.kuuk.krrrk.kuuk', '..kk...kkk...kk'],
    mie_instan: ['', '', '....twtwttwt', '...ktwtttwtwtk', '..kkkkkkkkkkkkk', '..krrrrrrrrrrk', '..kryyyyyyyyrk', '...krrwwwwrrk', '...krrrrrrrrk', '....krrrrrrk', '....kkkkkkkk'],
    air_putih: ['', '', '.......kk', '......kuuk', '......kuuk', '.....kuUuuk', '....kuUuuuuk', '...kuUuuuuuuk', '...kuUuuuuuuk', '...kuuuuuuuuk', '....kuuuuuuk', '.....kkkkkk'],
    ikan: ['', '', '', '', '....kkkkkk', '..kkuuuuuukk..k', '.kuuuuUUuuuukkuk', 'kuukuuUUuuuuuuuk', 'kuuuuuuuuuuuukuk', '.kuuuuuuuuuukkuk', '..kkuuuuuukk..k', '....kkkkkk'],
    ubi_jalar: ['', '', '', '', '......kkkk', '....kkvvvvkk', '..kkvvvVvvvvkk', '.kvvvvvvvvvVvvk', '..kkvvVvvvvvkk', '....kkkkvvvkk', '........kkk'],
    kacang_hijau: ['', '', '', '', '...g.g.gg.g', '..gGggGgggGg', '.kgggGgggGggk', '.kkkkkkkkkkkkk', '.kbbbbbbbbbbbk', '..kbbbbbbbbbk', '...kkkkkkkkk'],
    piring: ['', '', '', '', '', '', '', '', '..kkkkkkkkkkkk', '.kwwwwwwwwwwwwk', 'kwwWWWWWWWWWWwwk', 'kkwwwwwwwwwwwwkk', '.kkkkkkkkkkkkkk', '...kkkkkkkkkk'],
    bintang: ['', '.......kk', '......kyyk', '......kyyk', '..kkkkkyykkkkk', '..kyyyyyyyyyyk', '...kyyyyyyyyk', '....kyyyyyyk', '....kyyykyyk', '...kyyk..kyyk', '...kkk....kkk'],
  };
  RAW.nasi_merah = RAW.nasi_putih.map((row) => row.replace(/w/g, 'm').replace(/W/g, 'M'));

  const cache = {};
  const ids = Object.keys(RAW);
  const has = (id) => Boolean(RAW[id]);

  function canvas(id) {
    if (cache[id]) return cache[id];
    const c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    const ctx = c.getContext('2d');
    const rows = RAW[id] || [];
    for (let y = 0; y < 16; y += 1) {
      const row = rows[y] || '';
      for (let x = 0; x < 16; x += 1) {
        const color = PAL[row[x]];
        if (color) { ctx.fillStyle = color; ctx.fillRect(x, y, 1, 1); }
      }
    }
    cache[id] = c;
    return c;
  }

  const urls = {};
  const url = (id) => urls[id] || (urls[id] = canvas(id).toDataURL('image/png'));
  const img = (id, cls = 'w-10 h-10', alt = '') =>
    `<img src="${url(id)}" width="16" height="16" draggable="false" alt="${alt}" ${alt ? '' : 'aria-hidden="true"'} class="${cls}" style="image-rendering:pixelated">`;

  window.PIX = { ids, has, canvas, url, img };
})();
