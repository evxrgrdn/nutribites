# NutriBites — Pangan Lokal SMP

Aplikasi edukasi gizi responsif (mobile + desktop): HTML + Tailwind CDN + JavaScript biasa. Tanpa build step.

## Halaman
- **Simulator Piring**: katalog 8 menu lokal, harga, kalori, skor gizi, Isi Piringku, Smart Swap, kurva energi, batas GGL.
- **Lab Takaran**: slider G4-G1-L5, hidrasi & energi, kurva glikemik.
- **Mode Tantangan**: 3 misi yang dikerjakan di Simulator, progres tersimpan di browser.
- **Materi Gizi**: 4 modul (pilar, zat gizi, tabel nilai gizi, mitos vs fakta).

## Deploy ke Netlify
Netlify: drag & drop folder ini ke https://app.netlify.com/drop. Vercel: push ke GitHub lalu import di vercel.com (Framework "Other", build kosong), atau jalankan `vercel` dari folder ini.

## Catatan
- Foto menu memakai URL gambar dari ekspor Stitch. Jika kedaluwarsa, aplikasi otomatis menampilkan emoji.
  Untuk permanen: simpan fotonya ke folder `images/` dan ganti objek `IMGS` di `app.js`.
- Butuh internet untuk memuat Tailwind CDN dan font Google.
