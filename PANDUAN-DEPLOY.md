# Panduan deploy situs ke https://fzahmd.github.io/

Panduan ini mulai dari nol. Ikuti berurutan, dan jangan lanjut sebelum bagian **Berhasil kalau** terpenuhi.

Anda tidak perlu memasang aplikasi. Semua dikerjakan di browser.

| Istilah | Artinya |
| --- | --- |
| Organisasi | Akun bersama di GitHub, di sini bernama `fzahmd` |
| Repo | Folder proyek di GitHub |
| Commit | Menyimpan perubahan ke repo |
| Build | Memeriksa dan menyiapkan file situs |
| Deploy | Menayangkan situs ke internet |

Siapkan:

- Akun GitHub `Mihonk`.
- Browser Chrome atau Edge. Di HP, nyalakan **Situs desktop** di menu browser.
- File **situs-baru.zip** yang terbaru, tersimpan di perangkat. Jangan diekstrak.

## Langkah 1: Buat organisasi

1. Buka [github.com](https://github.com) dan masuk.
2. Tekan **+** di kanan atas, lalu **New organization**.
3. Di paket **Free**, tekan **Create a free organization**.
4. Isi **Organization account name** dengan `fzahmd`, isi email, lalu pilih **My personal account**.
5. Selesaikan verifikasi, centang persetujuan, lalu tekan **Next**.
6. Di layar tambah anggota, tekan **Complete setup**. Survei boleh dilewati.

**Berhasil kalau** `github.com/fzahmd` menampilkan halaman organisasi Anda.

## Langkah 2: Buat repo

1. Buka `github.com/fzahmd`.
2. Tekan **+** di kanan atas, lalu **New repository**.
3. Isi **Owner** dengan `fzahmd`.
4. Isi **Repository name** dengan `fzahmd.github.io`.
5. Pilih **Public**, nyalakan **Add a README file**, lalu tekan **Create repository**.

**Berhasil kalau** judulnya `fzahmd / fzahmd.github.io`. Nama `fzahmd` muncul dua kali di GitHub, tetapi alamat situsnya tetap `https://fzahmd.github.io/`.

## Langkah 3: Nyalakan GitHub Pages

1. Di repo tadi, tekan tab **Settings**.
2. Di menu kiri, tekan **Pages**.
3. Pada **Source**, pilih **GitHub Actions**. Pilihan ini langsung tersimpan.

**Berhasil kalau** kotak **Source** menampilkan **GitHub Actions**.

## Langkah 4: Unggah dan bongkar ZIP

1. Tekan tab **Code**, lalu **Add file**, lalu **Upload files**.
2. Pilih **situs-baru.zip**. Tunggu selesai, lalu tekan **Commit changes**.
3. Di tab **Code**, tekan tombol hijau **Code**, pilih **Codespaces**, lalu **Create codespace on main**.
4. Tunggu 1–2 menit sampai **Terminal** muncul di bawah. Kalau tidak muncul, tekan menu ☰, **Terminal**, **New Terminal**.
5. Salin baris di bawah seluruhnya, tempel di Terminal, lalu tekan **Enter**.

```bash
unzip -o situs-baru.zip && cp -a situs/. . && rm -rf situs situs-baru.zip && git add -A && git commit -m "Situs awal" && git push
```

**Berhasil kalau** tidak ada tulisan `error`, `fatal`, atau `rejected`. Tab Codespaces boleh ditutup.

## Langkah 5: Tunggu build dan deploy

1. Kembali ke repo, lalu tekan tab **Actions**.
2. Tekan baris paling atas. Ada dua kotak: **build** dan **deploy**.
3. Tunggu sampai keduanya bercentang hijau.

**Berhasil kalau** kotak **deploy** menampilkan `https://fzahmd.github.io/`.

## Langkah 6: Cek di HP

- [ ] Buka `https://fzahmd.github.io/`. Nama dan jadwal salat muncul.
- [ ] Tekan tombol waktu di kanan atas, lalu coba kelima pilihan di **Lihat tampilan**.
- [ ] Buka `https://fzahmd.github.io/cek.html` dan jalankan pemeriksaan. Baris komentar masih gagal selama komentar belum dinyalakan.
- [ ] Kirim satu pesan dari halaman **Kontak**, lalu pastikan masuk ke Admin.
- [ ] Bagikan alamat situs ke chat WhatsApp Anda sendiri. Gambar dan judul preview muncul.

Menu Karya, Blog, dan Toko tersembunyi selama belum ada isinya.

## Pemakaian sehari-hari

| Ingin | Caranya |
| --- | --- |
| Menambah proyek, artikel, atau produk | Buka `https://fzahmd.github.io/#admin`, lalu tekan **Admin** di atas |
| Menyembunyikan tombol Admin | Buka `https://fzahmd.github.io/#keluar` |
| Mengubah file | Buka file di GitHub, tekan ikon pensil, lalu **Commit changes** |
| Memperbarui preview tautan sekarang | Tab **Actions**, **Uji, build, dan deploy**, lalu **Run workflow** |

Isi dari Admin langsung tampil. Preview tautannya menyusul saat build otomatis, tiap 6 jam.

Komentar publik belum menyala. Kalau ingin, ikuti **Bagian B** di `README.md`. Di `backend/komentar.gs`, isi `SUMBER_SITUS` dengan `https://fzahmd.github.io/konten.json` dan `HOSTNAME` dengan `fzahmd.github.io`.

## Kalau ada masalah

| Yang terlihat | Yang perlu dilakukan |
| --- | --- |
| Nama `fzahmd` tidak tersedia | Nama sudah dipakai. Pilih nama lain, lalu ganti `fzahmd` di seluruh langkah |
| Codespace tidak bisa dibuat | Buka Settings organisasi, bagian **Codespaces**, dan izinkan aksesnya |
| Push ditolak, ada kata `workflow` | Jalankan `git reset HEAD~1 && git add -A ':!.github' && git commit -m "Situs awal" && git push`. Lalu di GitHub: **Add file**, **Create new file**, nama `.github/workflows/deploy.yml`, tempel isi file itu, **Commit** |
| `unzip: cannot find` | Nama ZIP berbeda. Ketik `ls`, lalu sesuaikan nama di perintah |
| `nothing to commit` | Ketik `git push`, lalu Enter |
| Silang merah di **build** | Buka log-nya. Cek salah ketik di `konfigurasi.js` atau `konten.json` |
| Silang merah di **deploy** | Ulangi Langkah 3, lalu tekan **Re-run all jobs** di Actions |
| Tab Actions kosong | Folder `.github` belum masuk. Ulangi Langkah 4 |
| Halaman 404 | Pastikan nama repo `fzahmd.github.io` dan Actions hijau. Tunggu beberapa menit |
| Tampilan masih lama | Muat ulang, atau buka di tab Samaran |

Masih gagal? Kirim screenshot bagian yang merah ke chat. Tutupi semua kunci rahasia.
