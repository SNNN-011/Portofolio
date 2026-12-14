# Portofolio Yasin Anr

[Portofolio di GitHub Pages](https://snnn-011.github.io/Portofolio/)

Situs ini memakai React, TypeScript, dan Vite. Proses build menulis HTML lengkap untuk setiap halaman. Nama, isi proyek, dan tautan kontak bisa dibaca sejak respons pertama. React mengaktifkan demo, navigasi, galeri, dan kontrol gerak.

## Menjalankan di komputer lokal

Gunakan Node 22.12 atau lebih baru. Jalankan `npm ci --offline` jika paket di cache sudah lengkap. Perintah ini memerlukan semua paket yang tercatat di `package-lock.json`.

```sh
npm run dev
npm run typecheck
npm run build
npm test
npm run preview
```

`npm test` memeriksa hasil build di `dist/`. Jalankan kembali build setelah mengubah kode, konten, atau nilai `PAGES_BASE`. Untuk memeriksa URL seperti di GitHub Pages dengan PowerShell, gunakan terminal terpisah.

```powershell
$env:PAGES_BASE = "/Portofolio/"
npm run build
npm test
npm run preview
```

## Halaman dan konten

| URL relatif | Isi |
| --- | --- |
| `/` | Beranda dengan bagian karya, profil, foto, dan kontak |
| `/karya/nano-money/` | Pencatatan pengeluaran dan pemasukan, tiga contoh pesan |
| `/karya/slang-ledger/` | Contoh ekstraksi transaksi |
| `/karya/promptgenweb/` | Foto dan contoh deskripsi |
| `/karya/model-authenticity-verifier/` | Ilustrasi laporan pemeriksaan model |
| `/karya/sistem-cuti-dishub/` | Alur pengajuan sampai dokumen cuti |
| `/foto/` | Album 23 foto dan empat perbandingan olah warna |
| `/404.html` | Halaman untuk alamat yang tidak ditemukan |

Tautan lama ke `#atas`, `#karya`, `#nano-money-card`, `#profil`, `#foto`, dan `#kontak` tetap tersedia di beranda.

- `src/pages.ts` menentukan rute dan metadata. `scripts/prerender.mjs` membuat HTML statis. Jika menambah halaman, perbarui `public/sitemap.xml` dan pemeriksaan di `scripts/pages.test.mjs`.
- `src/data/projects.ts` memuat informasi proyek dan kontak. Isi `repo` hanya untuk repositori yang dapat dibuka publik. Jika kosong, tombol mengarahkan pengunjung untuk bertanya lewat email dengan subjek sesuai proyek.
- `src/data/stories.ts` memuat ringkasan, konteks, dan cara kerja. Ilustrasi di `src/components/ui/ProjectVisual.tsx` memakai contoh lokal tanpa mengirim data ke layanan AI.
- `src/data/photos.ts` dan `src/data/grading.ts` mengatur galeri. Gambar kecil berasal dari `public/assets/photos/forweb/small/`.
- `src/components/sections/` berisi susunan halaman. Navigasi, ikon, dan tautan bersama ada di `src/components/ui/shared.tsx`. Gaya masing-masing bagian ada di `src/styles/`.
- Fraunces dan Inter Tight disajikan dari `public/fonts/`.

## Interaksi dan performa

Poster black hole tersedia segera. Kanvas WebGPU dimuat terpisah ketika hero terlihat dan kemampuan perangkat mencukupi. Saat tab tersembunyi, hero di luar layar, atau Orbit Karya terbuka, proses render berhenti. Resolusi adaptif dan batas laju bingkai diatur di `src/components/ui/black-hole/`.

Pada layar hingga 767 piksel, kamera dan bintang merespons sentuhan. Tanpa WebGPU, versi HP memakai poster di belakang bintang, sementara desktop menggunakan animasi WebGL atau gerakan CSS. Pengaturan `prefers-reduced-motion` mempertahankan gambar diam, mematikan transisi dan gulir halus, serta menonaktifkan pemutaran otomatis.

Pilih **Orbit Karya** dari navbar, lalu geser, pilih nomor, atau gunakan tombol panah untuk melihat lima proyek. Home dan End memilih proyek pertama dan terakhir. Escape menutup orbit. Tekstur di `public/assets/orbit/` dimuat sesuai pilihan, dan dapat dibuat ulang secara lokal dengan `node scripts/render-orbits.mjs`.

Di bagian Karya, ketuk layar Nano-Money untuk mengganti contoh transaksi. Empat baris berikutnya punya tombol **Coba demo** sendiri. Judul dan gambar tetap membuka studi kasus.

Demo berjalan lokal. Slang-Ledger membaca pola nominal seperti `25rb` atau `3,5jt` dengan aturan sederhana. promptGenWeb menggunakan tiga pasang deskripsi dan prompt yang sudah ditulis. Laporan verifier dan surat cuti adalah simulasi. Demo tidak meminta kunci API atau mengirim input pengunjung.

Alihkan profil antara Kode dan Fotografi. Geser koleksi foto beranda atau pilih tampilan **Pita film** di album. Di penampil foto, gunakan tombol panah, geser, atau tekan Home dan End. Escape mengembalikan fokus ke tombol pembuka. **Bandingkan warna** menampilkan empat pasang foto. Seret garis pembagi atau gunakan tombol Sebelum, Bagi dua, dan Sesudah.

Gaya animasi berada di `src/styles/motion.css`, `src/styles/orbit.css`, dan `src/styles/demos.css`. Efek masuk saat digulir menggunakan `IntersectionObserver`. Teks dan tautan tetap terlihat tanpa animasi.

## Publikasi dan lisensi

Workflow `.github/workflows/deploy.yml` membangun versi GitHub Pages dengan `PAGES_BASE=/Portofolio/` setiap kali ada push ke `main`. Build tanpa variabel itu memakai jalur dasar `/`. Alamat canonical tetap menunjuk ke domain GitHub Pages.

Kode bebas dipakai sebagai referensi. Teks, foto, dan logo di dalamnya milik Yasin Anr.
