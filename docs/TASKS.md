# Status proyek

## Aktif di Vercel

- **Home** mencakup Hero, About, Education & Experience, Projects, Galeri, dan
  Contact. Koleksi dan URL detail lama dapat dibuka secara langsung.
- **Sanity** mengelola Education, Experience, Bio, Galeri hingga 12 foto, serta
  empat kanal Contact. Data cadangan lokal tersedia untuk kegagalan per bagian.
- **Galeri** memakai urutan, alt text, crop, dan titik fokus dari CMS.
  Chrome desktop dan mobile 375 px diuji dengan jumlah 1, 9, dan 12 foto,
  reduced motion, serta rute keyboard menuju Contact. Tujuh foto publik
  juga diperiksa dari API Sanity.
- **Contact** telah diuji pengguna secara lokal. Sesudah deploy, Chrome desktop
  membaca empat kanal dari Sanity. Uji browser mobile memakai bundle produksi
  yang sama dengan simulasi perubahan email dan penyalinan alamat baru.

## Dalam antrean

- [x] Isi Web Apps dengan konsep Sesi Coffee dan Rafniture pada data lokal.
  Mobile Apps dan AI Integration menunggu proyek.
- [x] Siapkan skema dan menu Projects di Sanity Studio untuk tiga koleksi,
  dua tujuan proyek, serta detail khusus AI.
- [x] Hubungkan Projects ke Sanity dan publikasikan Sesi Coffee serta Rafniture
  sebagai dua prototipe desain dalam koleksi Web Apps.
- [ ] Jika eksperimen chat dilanjutkan, verifikasi inferensi Gemma melalui
  Cloudflare Workers. Panel chat di Home sedang dijeda.
- [ ] Saat ada perubahan animasi berikutnya, cek kenyamanan gerak dengan mouse,
  trackpad, dan ponsel nyata serta keterbacaan dalam landscape dan zoom.

## Referensi

- [Pengelolaan Sanity dan perintah lokal](../README.md)
- [Daftar aset aktif, master, dan arsip](ASSETS.md)
- [Arsitektur](ARCHITECTURE.md) dan [acuan desain](DESIGN_SYSTEM.md)
- [Riwayat implementasi dan verifikasi](../CHANGELOG.md)
