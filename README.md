# Panduan Deploy (untuk pemula, cukup pakai HP)

Ikuti berurutan. **Bagian A** membuat situs online. **Bagian B** menyalakan komentar (boleh menyusul).

## Yang disiapkan
- Akun GitHub (`Mihonk`), akun Google, dan akun Cloudflare (gratis).
- Browser Chrome. Untuk GitHub Codespaces dan Apps Script, nyalakan **Situs desktop** (menu ⋮).
- File `situs-baru.zip`. **Jangan diekstrak di HP.**

## Arti istilah
| Istilah | Artinya |
|---|---|
| Repo | Folder proyek di GitHub |
| Commit / push | Menyimpan perubahan ke repo |
| Build | Memeriksa dan menyiapkan file situs |
| Deploy | Menayangkan situs ke internet |

Build dan deploy **berjalan otomatis** setiap kali Anda commit. Tidak perlu memasang aplikasi apa pun.

---

## Bagian A: situs online

### A1. Buat repo
1. Buka github.com, tekan **+** > **New repository**.
2. **Repository name**: huruf kecil tanpa spasi, misalnya `situs`. Ingat nama ini.
3. Pilih **Public**, centang **Add a README file**, lalu **Create repository**.

### A2. Nyalakan GitHub Pages
1. Di repo: **Settings** > **Pages**.
2. Pada **Source**, pilih **GitHub Actions**. Tidak ada tombol simpan.

### A3. Unggah ZIP
1. Buka tab **Code** > **Add file** > **Upload files**.
2. Pilih `situs-baru.zip`, lalu tekan **Commit changes**.

### A4. Bongkar ZIP di Codespaces
1. Di tab **Code**, tekan tombol hijau **Code** > **Codespaces** > **Create codespace on main**.
2. Tunggu sampai muncul **Terminal** di bagian bawah. Jika tidak ada: menu ☰ > **Terminal** > **New Terminal**.
3. Salin seluruh baris ini, tempel di Terminal, lalu tekan Enter:

```bash
unzip -o situs-baru.zip && cp -a situs/. . && rm -rf situs situs-baru.zip && git add -A && git commit -m "Situs awal" && git push
```

4. Selesai jika tidak ada tulisan `error` atau `fatal`. Tutup tab Codespaces.

### A5. Cek hasilnya
1. Buka tab **Actions** di repo. Tunggu sampai muncul centang hijau (sekitar 1–3 menit).
2. Buka `https://mihonk.github.io/NAMA-REPO/` (ganti `NAMA-REPO`).
3. Buka juga `https://mihonk.github.io/NAMA-REPO/cek.html`. Pada tahap ini baris **Komentar** masih ❌. Itu wajar.

---

## Bagian B: komentar dan reaksi

### B1. Buat anti-bot (Cloudflare Turnstile)
1. Buka dash.cloudflare.com > **Turnstile** > **Add widget**.
2. Nama bebas. **Hostname**: `mihonk.github.io` (tanpa `https://`, tanpa nama repo).
3. Mode **Managed**, lalu **Create**.
4. Salin **Site Key** dan **Secret Key**.

> **Secret Key bersifat rahasia.** Jangan ditaruh di GitHub dan jangan dikirim ke siapa pun.

### B2. Buat backend (Google Apps Script)
1. Buka script.google.com (mode Situs desktop) > **New project**.
2. Hapus semua isi editor.
3. Di GitHub, buka `backend/komentar.gs`, tekan ikon **Copy**, lalu tempel di editor.
4. Cari `NAMA-REPO` dan ganti dengan nama repo Anda. Tekan ikon **Simpan**.
5. Tekan ikon ⚙️ **Project Settings** > **Script Properties** > **Add script property**.
   - Property: `TURNSTILE_SECRET`
   - Value: Secret Key dari B1
   - Tekan **Save script properties**.
6. Kembali ke **Editor** (ikon `< >`). Pilih fungsi **siapkan**, lalu tekan **Run**.
7. Beri izin: **Review permissions** > pilih akun > **Advanced** > **Go to … (unsafe)** > **Allow**. Peringatan ini muncul karena skripnya buatan sendiri.

### B3. Deploy backend
1. Tekan **Deploy** > **New deployment**.
2. Ikon ⚙️ > **Web app**.
3. **Execute as**: `Me`. **Who has access**: `Anyone`.
4. Tekan **Deploy**, lalu salin URL yang berakhiran `/exec`.

### B4. Hubungkan ke situs
1. Di GitHub, buka `assets/js/konfigurasi.js`, tekan ikon pensil.
2. Isi di antara tanda kutip, jangan hapus kutipnya:

```js
export const API_KOMENTAR = 'https://script.google.com/macros/s/.../exec';
export const TURNSTILE_SITEKEY = 'site-key-anda';
```

3. Tekan **Commit changes**. Tunggu centang hijau di tab **Actions**.
4. Buka `/cek.html` lagi. Semua baris seharusnya ✅.

---

## Pemakaian sehari-hari
| Ingin | Caranya |
|---|---|
| Tambah proyek, galeri, artikel, produk | Lewat Admin (buka `…/NAMA-REPO/#admin` sekali, tautan Admin muncul di bagian atas) |
| Sembunyikan tautan Admin | Buka `…/NAMA-REPO/#keluar` |
| Ubah profil penulis | `assets/js/konfigurasi.js`, bagian `PENULIS` |
| Tambah video | Tab `Video` di Admin, atau bagian `Video` di `konten.json` |
| Setujui komentar | Google Drive > **Komentar Situs** > sheet Komentar > ubah `tampil` menjadi `TRUE` |

**Mengubah `komentar.gs` nanti:** tekan **Deploy** > **Manage deployments** > ikon pensil > **Version: New version** > **Deploy**. URL tetap sama.

## Jika ada kendala
| Gejala | Penyebab dan solusi |
|---|---|
| Halaman 404 | Cek nama repo di alamat, centang hijau di Actions, dan langkah A2. Tunggu beberapa menit. |
| Actions merah di `deploy` | A2 belum dilakukan. Atur, lalu buka Actions > **Re-run all jobs**. |
| Actions merah di `build` | Buka log-nya. Biasanya salah ketik di `konfigurasi.js` atau `konten.json`. |
| Tab Actions kosong | Folder `.github` belum masuk. Ulangi A4. |
| Push ditolak, ada kata `workflow` | Jalankan `git reset HEAD~1 && git add -A ':!.github' && git commit -m "Situs awal" && git push`. Lalu di GitHub: **Add file** > **Create new file**, nama `.github/workflows/deploy.yml`, tempel isi `deploy.yml`, **Commit**. |
| `unzip: cannot find` | Nama ZIP berbeda. Ketik `ls`, lalu sesuaikan nama di perintah. |
| `nothing to commit` | ZIP sudah dibongkar sebelumnya. Jalankan `git push`. |
| Tampilan masih lama | Muat ulang, atau buka di tab Samaran. |
| "Verifikasi anti-bot gagal" | Hostname Turnstile, Site Key, atau `TURNSTILE_SECRET` keliru. |
| "Karya tidak dikenal" | `NAMA-REPO` di `komentar.gs` belum diganti. Perbaiki, lalu deploy versi baru. |
| "Gagal terhubung" pada komentar | URL harus `/exec` dan akses `Anyone`. |

Jika masih gagal, kirim screenshot bagian yang merah. **Tutupi Secret Key.**

## Untuk yang punya laptop (opsional)
Perlu Node.js 20 atau lebih baru.

```bash
npm test        # uji otomatis
npm run build   # hasil di folder _site/
python3 -m http.server   # lalu buka http://localhost:8000
```

## Struktur folder
    *.html             halaman situs
    konten.json        isi bawaan
    assets/            gaya, skrip, gambar
    backend/           komentar.gs
    posts/             artikel Markdown
    tes/, skrip/       uji dan build
    .github/           deploy otomatis
    DESIGN.md          rancangan tampilan dan keamanan
