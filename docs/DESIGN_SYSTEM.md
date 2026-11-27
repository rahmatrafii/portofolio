# Acuan desain portofolio

Desain yang berjalan memakai langit biru pucat, teks navy, dan portrait asli.
Seluruh antarmuka serta label aksesibilitas berbahasa Inggris. Nama orang,
organisasi, dan teknologi mengikuti nama resmi.

## Tipografi dan warna

- Geist untuk teks antarmuka, dengan fallback `system-ui` dan `sans-serif`.
- Token utama berada di awal `src/styles.css`. Teks utama `--ink` memakai
  `#10263b`, teks sekunder `--muted` memakai `#506477`, permukaan dasar
  `--surface` memakai `#f8fbfd`, dan transisi Projects–Galeri memakai
  `--projects-gallery-sky` dengan `#e6f1fc`.
- Fokus keyboard memakai indikator yang terlihat. Tombol dominan memakai warna
  navy. Kartu koleksi memakai panel biru muda `#e1f2fc` dan gambar 16:9.

## Komposisi halaman

| Bagian | Komposisi yang dipertahankan |
| --- | --- |
| Navbar | Home, About, Projects, Contact dengan ikon dan label |
| Hero | Judul AI Engineer, portrait, enam logo teknologi, dan dua lapisan awan |
| About | Identitas dan CV di kiri, portrait tengah, Bio di kanan pada desktop. Pada mobile, portrait berada di atas teks |
| Journey | Education lalu Experience. Jalur horizontal pada desktop yang muat dan rail vertikal pada mobile |
| My Projects | Tiga folder lanskap untuk koleksi Web Apps, Mobile Apps, dan AI Integration |
| Galeri | Foto berbingkai 4:5 dengan kedalaman saat scroll. Satu foto atau reduced motion memakai tampilan statis |
| Contact | Email bisnis, tombol Copy email, tiga tautan sosial, serta Back to top |

Folder tersusun tiga pada layar lebar, dua lalu satu pada tablet, dan satu
kolom pada ponsel. Koleksi memakai dua kolom kartu seragam dan satu kolom
pada lebar 760 px ke bawah. Screenshot serta tombol proyek membuka dialog
native. Dialog menyediakan satu area scroll dengan kontrol tutup yang terlihat.

## Gerak dan aksesibilitas

- Hero dan About berbagi satu langit. Gerak logo mengikuti perjalanan portrait.
  Burung dekoratif memakai satu sprite SVG dan berhenti saat scene tidak aktif.
- Lenis menghaluskan wheel dan trackpad. Touch tetap native.
  Perjalanan Hero dan Journey mengikuti posisi scroll bersama. Perubahan
  komposisi mengikuti ruang aktual pada responsive layout.
- Hover dekoratif berlaku pada pointer yang presisi. Fokus, akses ke tautan,
  dan tindakan utama tetap tersedia dengan keyboard. Gerak reduced motion
  menampilkan komposisi statis yang dapat dibaca.
- Portrait utama memiliki alt. Salinan dan ornamen dekoratif tidak
  mengulang pengumuman. Foto Galeri memiliki alt yang mendeskripsikan foto.
- Tautan Contact memakai tujuan nyata. **Copy email** tampil sebagai tombol
  terpisah dengan umpan balik aksesibel.

Rujukan implementasi ada di [arsitektur](ARCHITECTURE.md). Sampel dan parameter
historis dicatat di audit [folder](audit-animasi-interaksi-folder.md) dan
[galeri](audit-animasi-interaksi-galeri.md).
