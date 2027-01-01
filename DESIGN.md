# DESIGN.md — Mihonk The Cat

## 1. Tujuan
- Memamerkan karya (proyek, galeri, video), tulisan, dan jasa.
- Nyaman di HP lebih dulu, lalu melebar ke tablet dan desktop.
- Tetap punya karakter: kucing, langit, dan bukit piksel yang mengikuti waktu salat.

## 2. Prinsip
1. Karya lebih penting daripada hiasan. Hiburan ada di halaman Santai.
2. Satu layar, satu tujuan. Satu tombol utama per kelompok.
3. Keadaan selalu terlihat: memuat, kosong, gagal, berhasil.
4. Tanpa framework dan tanpa dependensi.

## 3. Tema waktu salat
Tema berganti di awal Subuh, Zuhur, Asar, Magrib, dan Isya. Hisab ada di `assets/js/inti/salat.js` (Subuh -20°, Isya -18°, Asar bayangan 1x, ihtiyat 2 menit).
Lokasi bawaan Jakarta. Pengunjung bisa memilih kota atau memakai lokasinya lewat tombol waktu di header. Warna ada di `assets/css/dasar.css`.

## 4. Gaya per waktu
Aturan tiap gaya ada di `assets/css/tema.css`. Satu tema memakai maksimal dua font.

| Waktu | Gaya | Judul / isi |
|---|---|---|
| Subuh | Retro Windows lama: bilah judul biru tua, tombol timbul | Arimo |
| Zuhur | Neo brutalism: blok warna, bayangan keras | Space Grotesk |
| Asar | Pixel 1-bit: krem dan biru tua, dither, bingkai ganda | VT323 |
| Magrib | Minimalis: tanpa kotak, daftar bergaris tipis | Instrument Sans |
| Isya | Modern UI: sudut membulat, menu melayang | Plus Jakarta Sans |

## 5. Gerak
Transisi 150ms. Semua gerak mati bila `prefers-reduced-motion`.

## 6. Tata letak
- Lebar isi maksimal 1112px. Satu kolom di bawah 640px.
- Di bawah 760px: menu bawah. Di atasnya: menu atas.
- Tombol kalender 44px berjarak 8px. Di layar di bawah 375px, kalender digeser di dalam kotaknya sendiri.

## 7. Halaman
| Berkas | Isi |
|---|---|
| index | Profil, statistik, proyek dan tulisan terbaru |
| karya | Tab Proyek, Galeri, Video |
| blog | Pencarian, tag, artikel, penulis, komentar |
| toko | Produk dan keranjang |
| kontak | Formulir pesan dan buku tamu |
| santai | Langit, jam, kalender, game |
| cek | Uji perangkat (tidak diindeks) |

## 8. Komponen
- **Kartu:** sampul 4:3, info, judul, ringkasan, baris aksi (aksi utama, reaksi, Bagikan).
- **Tombol:** tinggi minimal 44px, tertekan turun 3px. `.utama` memakai warna aksen.
- **Dialog:** bilah alat, garis progres baca, isi bergulir. Tombol Kembali menutup.
- **Komentar:** 5 reaksi, daftar, formulir, verifikasi anti-bot, pesan status.

## 9. Aksesibilitas
- Fokus keyboard terlihat (garis 3px warna teks). Setiap input punya `<label>` terlihat.
- Tombol ikon punya `aria-label`, menu aktif ditandai `aria-current`.
- Pesan status memakai `role="status"`.

## 10. Gaya bahasa
Santai, singkat, menyapa "Anda". Pesan galat menyebut apa yang harus dilakukan.

## 11. Arsitektur
```
halaman/*.js → inti/kerangka (tema, jadwal, menu, baris hak cipta, dialog)
             → inti/data (cache → Spreadsheet, atau konten.json)
             → inti/util.normalisasi (validasi semua data masuk)
             → fitur/* (menggambar)
```
Aturan: logika murni (`util`, `markdown`, `game-logika`) tanpa DOM agar bisa diuji. Teks dari luar dipasang dengan `textContent`, kecuali hasil `markdown()` yang sudah di-escape.

## 12. Model keamanan
| Ancaman | Penangkal |
|---|---|
| Skrip sisipan | Escape, `urlAman`, Content Security Policy |
| Demo mengakses situs | `iframe sandbox` |
| Bot komentar dan reaksi | Turnstile diperiksa di server, sebelum kuota dipakai |
| Banjir kiriman manusia | Batas per perangkat, per menit, per hari |
| Isi tidak pantas | Komentar tersembunyi sampai disetujui |
| Item palsu | Dicocokkan dengan daftar karya |
| Rumus Spreadsheet | Awalan apostrof |

Sisa risiko: orang yang sengaja mengirim manual tetap bisa lolos (moderasi menahannya), token perangkat bisa diganti, dan kiriman sampah dalam jumlah besar bisa menghabiskan kuota harian Apps Script. `frame-ancestors` tidak bisa diatur lewat meta di GitHub Pages. Backend Admin belum diaudit.

## Pratinjau tautan
`skrip/bagikan.mjs` membuat `b/<jenis>/<kunci>.html` saat build, dan tombol Bagikan memakai alamat itu. Server lokal tanpa build tidak punya folder `b/`.
Domain sendiri: isi variabel repo `SITUS_URL`.
