# Arsitektur portofolio

React, JavaScript, Vite, dan CSS biasa. Entry website adalah `index.html`
serta `src/main.jsx`. Vercel menyajikan hasil build Vite. Baseline
`portfolio-parallax.html` disimpan untuk referensi dan tes migrasi.

## Home, koleksi, dan navigasi

- `PortfolioRouter.jsx` dan `projectNavigation.js` menangani Home, koleksi,
  dan URL detail lama memakai History API. Home yang sudah terpasang disembunyikan
  dan dibuat inert selama koleksi aktif. Navigasi kembali memulihkan posisi
  scroll dan folder asal jika tersedia.
- Home merender Hero → About → Education & Experience → Projects → Galeri.
  Contact menjadi footer setelah `main`. Navbar menautkan Home, About, Projects,
  dan Contact. URL `/#journey` dapat membuka timeline secara langsung.
- Tiga kategori aktif berada di `/web-app`, `/mobile-app`, dan
  `/ai-integration`. URL AI lama tetap mengarah ke kategori gabungan.
  `vercel.json` meneruskan rute langsung tersebut ke aplikasi.
- Folder Projects memakai transisi lembar yang dikelola
  `projectNavigation.js` dan `projectTransition.js`. Koleksi membuka
  `ProjectModal.jsx` dengan dialog native tanpa mengubah URL. URL detail lama
  tetap dikenali saat dibuka langsung. Data kartu dan screenshot berasal dari
  Sanity, dengan cadangan di `src/data/projects.js`.

## Konten Sanity

`App.jsx` mengambil satu respons publik untuk Home via `sanityPortfolio.js`.
Query memakai dataset `production` dan perspektif `published`. Permintaan
dibatalkan saat Home tidak aktif sebelum selesai. Data terbaru dibaca saat
Home dimuat ulang.

| Bagian | Skema | Cadangan |
| --- | --- | --- |
| Education dan Experience | Dokumen per entri | `src/data/career.js` |
| Bio About | Singleton `profile` | `src/data/portfolio.js` |
| Galeri | Singleton `gallery` | `src/data/gallery.js` dan WebP lokal |
| Contact | Singleton `contact` | `src/data/portfolio.js`, per kanal |

Studio memakai konfigurasi dan skema di `studio/`. Galeri mengikuti urutan CMS
dan membangun URL gambar Sanity dari asset, crop, dan hotspot. Daftar published
kosong menyembunyikan Galeri. Satu foto memakai tampilan statis. Untuk lebih
dari satu, panjang ruang scroll mengikuti jumlah foto sampai batas 12.

Studio Projects memakai dokumen `project`. Kategori mengatur koleksi, sementara
tujuan menentukan apakah editor menampilkan `problemStory` atau `practiceStory`.
`aiDetails` melengkapi kedua format untuk AI Integration. Router mengambil
daftar Published melalui `sanityProjects.js` untuk Home maupun URL langsung.
Data yang tiba saat transisi folder dipasang setelah transisi selesai. Respons
kosong berlaku sebagai daftar kosong. Respons gagal atau tidak valid memakai
`src/data/projects.js`. Renderer memilih cerita aktif berdasarkan `purpose`,
karena menyembunyikan field di Studio mempertahankan nilai lama pada dokumen.

Contact memvalidasi nilai sebelum menyusun tautan. Tombol salin membaca teks
alamat yang terpasang di DOM. `contactCopy.js` memakai perintah native atau
fallback klik dan memberi umpan balik lewat satu status aksesibel. Lihat
[petunjuk Studio](../README.md#mengelola-konten-di-sanity).

## Scroll dan animasi

- `smoothScroll.js` mengirim posisi scroll aktual ke satu MotionValue yang
  dibagi komponen Home. Lenis berjalan di fase baca Framer Motion dan
  menghaluskan wheel serta trackpad. Touch dan keyboard tetap memakai kontrol
  native. `prefers-reduced-motion` melepas Lenis.
- `portraitJourney.js` dan `heroSkills.js` mengatur intro logo dan foto yang
  turun dari Hero ke tengah About. Pengukuran berasal dari anchor nyata.
  Desktop yang muat dapat memakai stage sticky, sedangkan touch, zoom,
  atau ruang sempit memakai flow. Fokus keyboard menampilkan panel About
  beserta foto statis.
- `careerTimeline.js` mengatur timeline horizontal desktop, rail vertikal
  mobile, dan flow saat preferensi gerak atau geometri membutuhkan. Progres
  dihitung dari pusat node, dengan kurva di `careerRoute.js`.
- `GalleryMotion.jsx` dimuat ketika Galeri mendekati viewport.
  `gallery.js` mengukur stage dan memakai posisi scroll bersama untuk kedalaman
  foto. Grid statis tersedia untuk reduced motion dan fallback geometri.
  Jika respons CMS mengubah posisi Contact saat navigasi sedang berjalan,
  `smoothScroll.js` mengukur ulang tujuannya sebelum pemindahan fokus.
- `cloudMotion.js` menjalankan siklus CSS dekoratif dengan jeda saat offscreen,
  tab tersembunyi, atau Home tidak aktif. `parallax.js` menangani gerak dekoratif
  Hero. Bersihkan listener, observer, dan callback frame pada teardown.

## Eksperimen chat yang dijeda

`PortfolioChat` masih dapat ditinjau dengan mengaktifkan import dan render
yang dikomentari di `src/App.jsx`. FAQ memakai data publik bilingual dari
`src/data/chat.js` dan tidak memerlukan akun Cloudflare. Pertanyaan bebas
memakai endpoint `/api/chat` di `worker/chat.js` dan binding Workers AI.
Model memilih ID catatan. Jawaban dan tautannya berasal dari data repo.
Riwayat percakapan tersimpan di memori halaman.

Untuk preview Worker dengan akun Cloudflare yang tersedia, jalankan
`npm run build`, `npx wrangler@4 login`, lalu `npx wrangler@4 dev` dan buka URL
lokal yang dicetak. Permintaan model memakai kuota akun. Untuk memeriksa paket
secara lokal, gunakan `npx wrangler@4 deploy --dry-run --outdir output/chat-worker-dry-run`.

## Pemeriksaan

`npm run check` menjalankan tes dan build website. `npm test --prefix studio`
menguji validasi skema. Lihat [alur kerja](WORKFLOW.md) untuk pemeriksaan UI dan
[daftar aset](ASSETS.md) untuk regenerasi. Detail keputusan historis tersedia
pada [catatan perubahan](../CHANGELOG.md) serta audit
[folder](audit-animasi-interaksi-folder.md) dan [galeri](audit-animasi-interaksi-galeri.md).
