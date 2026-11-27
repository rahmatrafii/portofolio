# Aset portofolio

`public/` berisi aset yang disalin Vite ke `dist/`. Simpan master regenerasi
di `assets/`. Berkas historis yang disisihkan berada di `.archive/` pada mesin
lokal. Ukuran direktori publik berbeda dari jumlah data yang diunduh saat
halaman dibuka.

## Gambar utama dan sumbernya

| Aset | Sumber | Aset yang disajikan |
| --- | --- | --- |
| Portrait Rafi | `assets/source/portrait.png` | `public/images/portrait-500.webp`, `portrait-800.webp` |
| Awan Hero | `assets/source/hero-cloud-bank.png` | `public/images/hero-cloud-bank-1000.webp`, `hero-cloud-bank-2000.webp` |
| Awan koleksi Projects | `assets/source/cloud-bank.png` | `public/images/cloud-bank-1000.webp`, `cloud-bank-2000.webp` |
| Burung About dan Journey | SVG yang dapat diedit langsung | `public/images/bird-flight.svg` dengan 12 frame |
| Latar Galeri | SVG lokal | `public/images/gallery-contours.svg`, `gallery-grain.svg` |
| Logo organisasi | `assets/logo/` dan hasil ekstraksi SMKN di `assets/source/` | `public/images/logos/*.webp` |
| CV asli | PDF yang diberikan pengguna | `public/documents/Rahmat-Rafi-Indrayani-CV.pdf` |
| Font Geist | Font dari versi awal proyek | `public/fonts/geist.woff2` |

Sumber portrait tetap identik dengan PNG yang tertanam di
`portfolio-parallax.html`. Awan Hero dan awan koleksi dibuat dengan ImageGen.
Prompt [awan Hero aktif](prompts/hero-clouds-natural.md) dan
[catatan pengolahan logo](../assets/source/logo-processing.md) masih tersedia.
URL dan nama unduhan CV diatur sebagai `resume` di `src/data/portfolio.js`.

## Galeri kegiatan

Sanity **Gallery** menyediakan urutan, alt text, crop, dan titik fokus hingga
12 foto. Website memakai varian CDN 480×600 dan 960×1200 untuk bingkai 4:5.
Berkas di `public/images/gallery/` menjadi cadangan saat isi Gallery dari Sanity
gagal dimuat. Master cadangan berada di `assets/gallery/`.

| Master | Awalan nama WebP cadangan |
| --- | --- |
| `IMG_0815.JPG` | `award` |
| `1000277882.jpg` | `community` |
| `gambar wa.jpeg` | `poster` |
| `IMG_2836.JPG` | `workshop` |
| `IMG_0985.JPG` | `gathering` |
| `IMG_3464.JPG` | `gdg` |
| `IMG_3417.JPG` | `team` |

Pemetaan dan alt text cadangan ada di `src/data/gallery.js`. Optimizer membaca
orientasi EXIF dan menghasilkan varian 480 serta 960 px. Foto tim memakai titik
fokus ke kiri agar anggota di tepi tetap terlihat pada bingkai vertikal.

## Screenshot Projects

PNG hasil audit lokal Sesi Coffee dan Rafniture ada di `assets/projects/<slug>/`.
`npm run images:optimize` membaca daftar screenshot dari `src/data/projects.js`
dan menghasilkan WebP di `public/images/projects/<slug>/`. Sampul desktop memakai bingkai
960 × 540 dan mempertahankan seluruh screenshot. Gambar detail lain
mempertahankan rasio layar asli dengan lebar maksimal 960 px.

## Ikon dan lisensi

- Hero memakai Next.js, React, Flutter, TypeScript, VS Code, dan Node.js dari
  `public/icons/`. Sumbernya mencakup [Vercel Brands](https://vercel.com/geist/brands),
  [React](https://react.dev/), [Flutter Brand](https://flutter.dev/brand),
  [VS Code Brand](https://code.visualstudio.com/brand), dan
  [Node.js Branding](https://nodejs.org/en/about/branding/). TypeScript berasal
  dari versi awal proyek.
- Teknologi Projects dipetakan di `src/data/projects.js`. Ikon tambahan berasal
  dari [Devicon](https://github.com/devicons/devicon),
  [Supabase](https://supabase.com/brand), [Laravel](https://github.com/laravel/art),
  [Firebase](https://firebase.google.com/brand-guidelines/), dan
  [Lobe Icons](https://github.com/lobehub/lobe-icons).
- Ikon GSAP berasal dari [Simple Icons](https://github.com/simple-icons/simple-icons/blob/develop/icons/gsap.svg),
  CSS dari [CSS Next Community Group](https://github.com/CSS-Next/logo.css/blob/main/css.square.svg),
  dan React Icons dari [repositori React Icons](https://github.com/react-icons/react-icons/blob/master/react-icons.svg).
- Contact memakai [Primer Octicons](https://github.com/primer/octicons) untuk
  GitHub dan [Simple Icons](https://github.com/simple-icons/simple-icons) untuk
  Instagram serta WhatsApp. Amplop dirakit dari SVG inline di `Contact.jsx`.
- Lihat [notice ikon](../public/icons/THIRD_PARTY_NOTICES.txt) dan
  [lisensi font](../public/fonts/OFL.txt).

## Regenerasi dan arsip lokal

Jalankan `npm run images:optimize` bila master portrait, awan, screenshot, atau
foto cadangan Galeri berubah. Jalankan `npm run check` untuk memeriksa aset yang
dibutuhkan situs dan hasil build.

`.archive/` menyimpan awan samping, burung raster lama, screenshot cadangan,
ikon yang sudah tidak direferensikan, dan salinan dokumen lama. Struktur
path arsip mengikuti lokasi sebelumnya. Daftar pemindahan dan checksum ada
di `.archive/manifest.json`. Folder ini diabaikan Git dan tidak ikut build.
Versi yang pernah dicatat di Git tetap tersedia pada commit lama.
