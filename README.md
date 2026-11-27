# Rafi Portfolio

Portofolio AI Engineer karya Rahmat Rafi Indrayani. Home memuat Hero, About,
Education & Experience, My Projects, Galeri, dan Contact. Tiga koleksi proyek
tersedia di `/web-app`, `/mobile-app`, dan `/ai-integration`. [Buka portofolio](https://rahmat-rafi-indrayani.vercel.app/)

## Menjalankan secara lokal

Gunakan Node.js 22.12+ dan npm.

```sh
npm ci
npm run dev
```

Vite biasanya membuka <http://127.0.0.1:5173>. Jalankan `npm run check` untuk
tes dan build produksi, atau `npm run preview` untuk membuka hasil build.

## Mengelola konten di Sanity

```sh
npm ci --prefix studio
npm run dev --prefix studio
```

Masuk dengan akun proyek di [Sanity Studio lokal](http://localhost:3333).
Studio menggunakan dataset `production`. Website membaca dokumen Published
dari Sanity. Konten lokal menyediakan cadangan jika sumber CMS gagal dimuat.

| Menu Structure | Yang dapat diedit |
| --- | --- |
| Education dan Experience | Riwayat, tahun, logo, dan status Present |
| Profile | Judul dan paragraf Bio di About |
| Gallery | Hingga 12 foto, urutan, alt text, crop 4:5, dan titik fokus |
| Contact | Email bisnis, nomor WhatsApp internasional, serta username GitHub dan Instagram |
| Projects | Web Apps, Mobile Apps, dan AI Integration dengan formulir proyek berdasarkan tujuan |

Klik **Publish** lalu muat ulang portofolio untuk membaca perubahan.
Kode situs dihosting di Vercel. `vercel.json` meneruskan URL koleksi, detail
proyek, dan alias lama ke aplikasi React. Origin produksi dan dev
`http://127.0.0.1:5173` sudah diizinkan di Sanity.

### Struktur Projects

Di Studio buka **Projects** lalu pilih koleksi. Membuat proyek dari koleksi
langsung mengisi kategorinya. Gunakan **Web Apps** untuk landing page dan
aplikasi web, **Mobile Apps** untuk aplikasi mobile, atau **AI Integration**
jika fungsi AI yang ingin ditonjolkan. Pilihan kategori dan tujuan proyek berdiri
sendiri. Prototipe mobile, misalnya, bisa menjadi studi kasus atau latihan skill.

| Tab | Isi |
| --- | --- |
| Overview | Judul, slug, kategori, tujuan, status, ringkasan Inggris untuk kartu, peran, audiens, teknologi, dan urutan |
| Story · Problem-solving | Masalah dan siapa yang mengalaminya, solusi yang dibuat, serta hasil opsional dengan bukti |
| Story · Skill practice | Sasaran belajar, eksplorasi desain atau teknis, dan refleksi opsional |
| AI | Input, fungsi AI, output, dan keterbatasan opsional. Muncul untuk AI Integration pada kedua jenis cerita |
| Media | Sampul 16:9 dan hingga 11 screenshot tambahan berurutan. Semua gambar membutuhkan alt text dan screenshot tambahan membutuhkan nama layar |
| Links | Tautan live, demo, repositori, dan file desain jika tersedia |

Sesi Coffee dan Rafniture memakai **Skill practice or design exploration**
dengan status **Interactive prototype** dan peran **UI/UX Design**. Folder Home,
koleksi, popup, dan detail membaca daftar Published yang sama. Koleksi yang
kosong ditampilkan sebagai kosong. Data lokal hanya dipakai saat permintaan
gagal atau respons CMS tidak valid. Nama teknologi yang cocok memakai ikon lokal.

## Peta repositori

| Lokasi | Isi |
| --- | --- |
| `src/` | Komponen, data cadangan, navigasi, dan animasi |
| `studio/` | Konfigurasi, skema, dan tes Sanity Studio |
| `public/` | Aset yang disajikan oleh website |
| `assets/` | Aset master untuk regenerasi WebP dan pengolahan logo |
| `scripts/optimize-images.mjs` | Regenerasi aset gambar dengan Sharp |
| `tests/` | Tes render, data, aset, lifecycle, serta navigasi |
| `worker/` | Eksperimen chat portofolio yang sedang dijeda |
| `portfolio-parallax.html` | Baseline historis sebelum migrasi React |

## Dokumentasi

- [Arsitektur dan pengelolaan konten](docs/ARCHITECTURE.md)
- [Acuan desain](docs/DESIGN_SYSTEM.md)
- [Aset, regenerasi, dan arsip lokal](docs/ASSETS.md)
- [Status proyek](docs/TASKS.md) dan [riwayat perubahan](CHANGELOG.md)
- [Alur kerja](docs/WORKFLOW.md), [aturan proyek](AGENTS.md), dan [routing skill](docs/SKILLS.md)
