# Rencana implementasi AI agent portofolio Rafi

> Untuk pelaksana, kerjakan tahap secara berurutan dan ikuti `AGENTS.md`. Jika implementasi diminta, gunakan alur `executing-plans` atau `subagent-driven-development` sesuai cara kerja yang dipilih pengguna.

**Tujuan** — Pengunjung bisa bertanya tentang Rafi dalam bahasa Indonesia atau Inggris dan mendapatkan jawaban singkat dengan tautan sumber dari portofolio.

**Arsitektur** — React dan Vite tetap di Vercel. Panel chat mengirim pertanyaan ke Cloudflare Worker. Gemma memilih data yang perlu dibaca, Worker menjalankan pencarian dari katalog publik, lalu menyusun jawaban dan tautan dari catatan yang ditemukan.

**Teknologi** — JavaScript, React, Vite, Vercel, Cloudflare Workers AI Free, Gemma 4 26B, dan tes bawaan Node.

**Spesifikasi** — Bagian keputusan, alur, dan kriteria rilis di dokumen ini mendefinisikan versi pertama. [Rencana chatbot sebelumnya](2026-11-27-portfolio-chat.md)

## Keputusan dan kondisi saat ini

| Topik | Keputusan Rafi |
| --- | --- |
| Kemampuan agen | Jawab berdasarkan data portofolio dan cantumkan sumber. Tool hanya membaca data. |
| Model | Gemma 4 26B, ID `@cf/google/gemma-4-26b-a4b-it`, lewat Cloudflare Workers AI Free. |
| Hosting | Website tetap di Vercel. Cloudflare Worker melayani agen melalui endpoint terpisah. |
| Target akhir | Siap dirilis untuk pengunjung portofolio publik setelah uji inferensi nyata dan uji Vercel Preview. |

Prototipe chatbot punya komponen panel, FAQ, endpoint `/api/chat`, dan pembatasan permintaan. Pemasangan panel di Home dikomentari selama eksperimen dijeda. Worker saat ini memberikan daftar fakta sekaligus ke Gemma, lalu meminta model memilih ID. Perubahan yang direncanakan adalah pencarian saat dibutuhkan melalui tool, pemahaman pertanyaan lintas topik, dan penanganan pertanyaan lanjutan dengan konteks yang lebih jelas. Uji inferensi menggunakan akun Cloudflare masih terbuka. [Arsitektur sekarang](../../ARCHITECTURE.md#chat-portofolio-dengan-gemma-2026-11-27) · [Status pengujian](../../TASKS.md#chat-portofolio-2026-11-27)

### Pengalaman yang ditargetkan

- **“kapan rafi kuliah”** → Rafi mulai kuliah Informatika di UIN Maulana Malik Ibrahim Malang pada 2024. Tautan **Education & Experience** mengarah ke `/#journey`.
- **“terus pengalamannya sejak itu apa?”** → Gunakan konteks tahun 2024 dari giliran sebelumnya. Sebutkan pengalaman komunitas yang tercatat pada 2025. Jika tahun yang dimaksud belum jelas, minta klarifikasi singkat.
- **“Apa hasil proyek AI Rafi?”** → Jelaskan bahwa koleksi AI Integration yang tersedia berisi *Preview*. Detail kontribusi atau hasil yang belum dipublikasikan disebut belum tersedia. Sertakan tautan ke koleksi.
- **“Bisa unduh CV?”** → Berikan tautan unduh asli. Kontak dan CV tetap bisa diakses ketika kuota AI habis.

## Cara agen bekerja

1. **Panel Home.** Pertanyaan umum seperti CV atau kontak dapat memakai FAQ. Pertanyaan bebas menuju Worker bersama maksimal dua pertanyaan sebelumnya. Percakapan ada di memori sesi halaman.
2. **Gemma memilih pencarian.** Model menerima pertanyaan, konteks singkat, dan definisi `search_portfolio`. Satu panggilan tool boleh meminta hingga tiga topik, misalnya pendidikan dan pengalaman sekaligus. Worker memvalidasi argumen sebelum menjalankan pencarian. [Dokumentasi model](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/) · [Function calling](https://developers.cloudflare.com/workers-ai/features/function-calling/traditional/)
3. **Worker mengambil fakta.** Tool mencari dari katalog terstruktur dengan ID tetap, status, fakta bilingual, dan sumber. Katalog mengambil profil, pendidikan, pengalaman, teknologi, proyek, CV, dan tautan kontak dari data repo. CV hanya diberikan sebagai tautan. Hasil pratinjau tetap membawa `temporary: true`. [Data profil](../../../src/data/portfolio.js) · [Data karier](../../../src/data/career.js) · [Data proyek](../../../src/data/projects.js)
4. **Worker menyusun jawaban.** Jika hasil perlu dipersempit, satu inferensi tambahan memilih ID dari hasil tool dan menandai apakah jawabannya lengkap. Worker merender teks bilingual dan tautan kanonis. ID di luar hasil pencarian ditolak. FAQ tetap melayani aksi langsung. Status `partial` atau `unknown` menyampaikan kekurangan data.
5. **Panel menampilkan sumber.** Tautan memakai fragmen Home, rute proyek, atau berkas CV yang sudah ada. Label kontrol mengikuti bahasa Inggris situs. Isi jawaban mengikuti bahasa pertanyaan. Panel menangani loading, info yang belum tersedia, dan layanan yang sementara tidak tersedia.

### Kontrak versi pertama

| Bagian | Kontrak yang direncanakan |
| --- | --- |
| Permintaan | `POST /api/chat` dengan `{ question, history }`. Pertahankan 500 karakter per pesan, dua pertanyaan sebelumnya, dan batas body 8.192 byte. |
| Tool | `search_portfolio({ topics, organization?, fromYear? })`. `topics` berisi satu sampai tiga nilai dari `profile`, `education`, `experience`, `skills`, `projects`, `cv`, `contact`. Organisasi opsional dicocokkan ke nama yang ada. Tahun hanya memfilter catatan dengan tahun mulai yang tercatat. |
| Bukti | Hasil tool mengandung maksimal enam catatan dari katalog. Setiap catatan punya ID stabil, fakta, status *Preview* bila berlaku, dan sumber. Worker merender maksimal tiga catatan terpilih per jawaban. |
| Respons | Pertahankan `{ status, language, text, sources }`. Status `answered`, `partial`, `unknown`, dan `unavailable` tetap didukung. Sumber berupa `{ label, href, download? }` dari katalog. |
| Batas agen | Usulan awal satu eksekusi tool dan maksimal dua panggilan Gemma per pertanyaan. Keduanya berbagi target deadline awal 8 detik di Worker. Timeout atau output invalid mengembalikan fallback. |
| Data dan aksi | Gunakan data publik di repo. Katalog menyediakan tautan resmi. Agen tidak mengakses akun, mengirim pesan, membuka URL yang diberikan pengunjung, atau mengubah data. |

Tidak diperlukan database vektor, akun pengunjung, atau framework agent baru untuk katalog sekecil ini. Pencarian bisa memakai alias, topik, nama organisasi, dan tahun dari data yang sudah ada. Prioritasnya ketepatan fakta dan keterlacakan sumber.

## Sambungkan Vercel dan Cloudflare

Gunakan endpoint HTTPS Worker dari frontend Vercel. Ini menjaga pemisahan hosting yang dipilih Rafi dan memungkinkan Worker menerima permintaan langsung untuk rate limiting. Atur `VITE_CHAT_API_URL` untuk **Preview** dan **Production** di Vercel. Nilainya hanya URL endpoint karena variabel `VITE_` masuk ke bundle browser. Cloudflare menyediakan Gemma melalui binding `AI`. [Environment variables Vercel](https://vercel.com/docs/environment-variables) · [Environment variables Vite](https://vite.dev/guide/env-and-mode) · [Binding Workers AI](https://developers.cloudflare.com/workers-ai/configuration/bindings/)

Worker memakai daftar origin yang tepat untuk URL Vercel Preview dan domain produksi. `OPTIONS` menerima preflight dari origin yang terdaftar, dan respons berikutnya termasuk 429 atau 503 menyertakan header CORS yang sesuai. Permintaan browser memakai JSON tanpa kredensial. Gunakan `Vary: Origin` bila origin dipantulkan dari daftar. Pemisahan ini mengatur akses dari browser, sedangkan batas frekuensi dan kuota mengendalikan konsumsi endpoint publik. [Standar Fetch dan CORS](https://fetch.spec.whatwg.org/#http-cors-protocol)

**Data sebelum rilis** — catat domain produksi Vercel, origin preview yang akan diuji, dan akun Cloudflare Workers Free. Nama platform sudah diketahui. URL produksi belum diberikan. Isi dari dashboard ketika menyiapkan preview, tanpa mengganti domain portofolio atau project Vercel.

## Tahapan pengerjaan dan verifikasi

### 1. Uji Gemma dengan akun Free

**File yang dirujuk** — `wrangler.jsonc`, `worker/chat.js`, dan `README.md`.

- [ ] Periksa paket akun Cloudflare memakai Workers Free dan otorisasi Wrangler untuk akun yang tepat.
- [ ] Jalankan `npm run build`, lalu `npx wrangler@4 dev` dengan binding AI aktif. Verifikasi inferensi teks yang ada pada satu pertanyaan bebas di luar FAQ. `npm run dev` saat ini hanya menunjukkan FAQ lokal.
- [ ] Pada uji terbatas, kirim contoh pertanyaan Indonesia dan Inggris lewat binding dengan definisi tool. Catat bentuk respons nyata, hasil parsing argumen, latensi, dan penggunaan token. Uji balasan tanpa panggilan tool. Lanjutkan setelah panggilan tool benar-benar keluar dari model. Jika gagal, catat error dan tinjau integrasi Gemma sebelum memilih tindak lanjut. [Preview Wrangler dengan binding nyata](https://developers.cloudflare.com/workers-ai/get-started/workers-wrangler/)

### 2. Siapkan katalog fakta yang bisa dirujuk

**File** — `src/data/chat.js`, `src/data/portfolio.js`, `src/data/career.js`, `src/data/projects.js`, dan `tests/portfolio-agent.test.js`.

- [ ] Tulis tes pencarian untuk `kapan rafi kuliah`, pendidikan dan pengalaman sekaligus, filter tahun, serta proyek *Preview*. Jalankan tes dan pastikan perilaku baru belum terpenuhi.
- [ ] Tambahkan `searchPortfolio(args)` pada data chat. Pisahkan catatan sekolah dan kuliah agar tool bisa memilih entri yang tepat. Pertahankan nama resmi, tahun, status proyek, dan rute yang ada. Gunakan alias Indonesia dan Inggris yang bisa diuji.
- [ ] Pastikan katalog menjaga detail yang belum tersedia sebagai kosong dan merender sumber dari daftar yang dimiliki aplikasi. Uji bahwa tanggal, gelar, capaian, dan penggunaan teknologi di proyek nyata hanya dipakai saat tercantum pada sumber yang sesuai.

### 3. Ubah Worker menjadi agen baca-saja

**File** — `worker/chat.js`, `worker/portfolioAgent.js`, `tests/portfolio-agent.test.js`, dan `tests/portfolio-chat.test.js`.

- [ ] Tambah tes alur tool tunggal, pertanyaan lanjutan, argumen invalid, ID rekaan, model tanpa tool, timeout, kuota habis, dan kegagalan parsing. Pastikan tes baru gagal sebelum integrasi.
- [ ] Implementasikan `answerPortfolioQuestion({ ai, question, history, deadline })` dengan satu tool terdaftar. Gabungkan topik dalam satu pembacaan, deduplikasikan ID, lalu batasi seleksi akhir pada hasil tool. Terapkan deadline total yang sama pada kedua inferensi.
- [ ] Ganti pemilihan ID langsung dengan orkestrasi agen di `/api/chat`. Pertahankan validasi input, `Cache-Control: no-store`, FAQ, dan fallback. Permintaan yang gagal validasi atau kena limit berhenti sebelum pemanggilan model.
- [ ] Jalankan `node --test tests/portfolio-agent.test.js tests/portfolio-chat.test.js`. Buktikan juga bahwa ketika tool tidak memberi bukti, respons mengakuinya dengan sumber yang sesuai.

### 4. Hubungkan panel ke Worker

**File** — `src/components/PortfolioChat.jsx`, `worker/chat.js`, `wrangler.jsonc`, dan `tests/portfolio-chat-ui.test.js`.

- [ ] Pisahkan konfigurasi Worker API dari konfigurasi hosting aset produksi. Gunakan endpoint lokal saat mengetes integrasi dan URL Worker HTTPS di Vercel. Dokumentasikan konfigurasi origin Preview dan Production secara terpisah.
- [ ] Uji preflight serta POST dari origin yang diizinkan dan yang ditolak. Pastikan status 429 dan 503 terbaca oleh browser. Pastikan proses build tidak memuat token Cloudflare.
- [ ] Hubungkan fetch panel ke `VITE_CHAT_API_URL` jika terisi. Dengan variabel kosong, pertahankan FAQ yang bisa dibuka tanpa akun. Selaraskan timeout klien dengan deadline Worker dan tetap batalkan permintaan saat panel ditutup.
- [ ] Periksa panel di Chrome desktop dan pada 375 px. Verifikasi Enter, fokus kembali setelah Escape, reduced motion, sumber yang bisa diklik, `Back to top`, unduhan CV, dan panel yang tetap bisa digunakan saat layanan gagal.

### 5. Uji kesiapan rilis

**File** — tes agen, `README.md`, `docs/ARCHITECTURE.md`, dan `docs/TASKS.md`.

- [ ] Siapkan 24 pertanyaan Indonesia dan Inggris dengan jawaban atau status yang diharapkan. Cakup pendidikan, pengalaman, CV, kontak, pratinjau, pertanyaan lanjutan, dan informasi yang belum tersedia. Jalankan lewat preview lokal yang terhubung ke Workers AI nyata.
- [ ] Target awal pengujian adalah minimal 90% pertanyaan yang faktanya ada mendapat jawaban yang benar. Semua jawaban faktual punya sumber yang tepat. Hentikan rilis bila pengujian menemukan klaim yang tidak tercatat, tautan yang tidak valid, atau hilangnya label *Preview*.
- [ ] Ukur latensi, jumlah panggilan model, token masukan dan keluaran, serta respons 429 dan 503. Periksa bahwa waktu tunggu memiliki batas dan fallback tetap berguna. Jalankan `npm run check` serta `npx wrangler@4 deploy --dry-run --outdir output/agent-dry-run` setelah konfigurasi Worker API siap.
- [ ] Setelah tersedia preview yang diotorisasi, uji Vercel Preview dengan Worker preview. Periksa Home, kunjungan langsung rute proyek, endpoint, sumber `/#journey`, PDF CV, dan fallback. Kualitas model live dan integrasi lintas origin perlu bukti di sini sebelum rilis.

### 6. Rilis dan pantau

- [ ] Simpan versi Worker dan deployment Vercel yang bisa dipakai untuk pemulihan. Periksa nilai URL dan origin produksi serta status Free sebelum perubahan produksi.
- [ ] Setelah rilis diotorisasi, publikasikan Worker API terlebih dahulu. Uji responsnya. Lalu rilis frontend melalui project Vercel yang sama. Jalankan smoke test dari URL produksi dan ulangi kasus pertanyaan “kapan rafi kuliah”.
- [ ] Pantau dashboard Cloudflare selama 24–48 jam pertama. Perhatikan kuota, 429, 503, dan perubahan waktu respons. Log aplikasi cukup berisi durasi, status, jumlah panggilan model, serta penggunaan token jika tersedia. Hindari menyimpan isi chat.
- [ ] Jika rilis bermasalah, pulihkan versi terakhir yang stabil pada lapisan yang terdampak. Jika ini deployment Worker pertama, kembalikan frontend ke deployment Vercel sebelumnya atau mode FAQ sampai Worker diperbaiki. Setelah pemulihan, uji lagi Home, CV, kontak, dan rute koleksi. [Rollback Worker](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/) · [Rollback Vercel](https://vercel.com/docs/instant-rollback)

## Biaya dan penggunaan data

- **Target biaya model Rp0.** Cloudflare Workers AI menyediakan 10.000 Neurons per hari di paket Free. Saat kuota habis, layanan AI mengembalikan error. Panel harus tetap melayani FAQ, CV, dan kontak. Pengembangan dengan binding nyata juga memakai kuota akun. [Harga dan kuota](https://developers.cloudflare.com/workers-ai/platform/pricing/)
- **Hitung total per giliran.** Satu pertanyaan agen bisa memakai dua inferensi. Sebagai perkiraan, jika keduanya memakai total 2.400 token input dan 300 token output, konsumsi Gemma sekitar 30 Neurons per giliran. Jika seluruh kuota dipakai untuk pola itu, kapasitas teoritisnya sekitar 330 giliran per hari. Ukur penggunaan sebenarnya sebelum memperkirakan kapasitas rilis. [Tarif per model](https://developers.cloudflare.com/workers-ai/platform/pricing/#llm-model-pricing)
- **Batasi laju pemakaian.** Gunakan binding rate limit untuk permintaan AI sebelum inference. Batasnya berlaku per lokasi Cloudflare dan bersifat perkiraan, sehingga kuota Free tetap menjadi batas pemakaian akun. [Rate limiting Worker](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
- **Gunakan data seperlunya.** Beri penjelasan singkat agar pengunjung tidak menulis data sensitif. Kirim hanya pertanyaan, konteks terbatas, dan fakta yang sudah disetujui publik. Cloudflare menyatakan konten Workers AI tidak digunakan untuk pelatihan, dengan ketentuan tersendiri untuk penyimpanan dan pengecualian operasional. [Penggunaan data Workers AI](https://developers.cloudflare.com/workers-ai/platform/data-usage/)

## Selesai ketika

Pertanyaan bebas di Vercel Preview menghasilkan jawaban dari inferensi Gemma yang benar-benar diuji, setiap klaim bisa ditelusuri ke data publik, penanganan kuota habis tetap dapat digunakan, dan pengujian lokal serta browser lulus. Setelah itu, dokumentasikan endpoint preview dan produksi, hasil evaluasi, dan cara pemulihan sebelum publikasi.
