/*
 * Komentar (dimoderasi) dan reaksi publik tanpa login, dilindungi Cloudflare Turnstile.
 * 1) Project Settings > Script properties: TURNSTILE_SECRET = secret key
 * 2) jalankan siapkan()   3) Deploy > Web app (Execute as: Me, Access: Anyone)
 */
const SUMBER_KONTEN = 'https://script.google.com/macros/s/AKfycbwws7ll3_G03PM_DJJQ7g1UIoichVkDHS5rX4MUnUbThnTSIo3ioU9eEMVEabF2xC5T/exec'; // URL Web App Admin (.../exec), sama dengan API di konfigurasi.js
const SUMBER_SITUS = 'https://mihonk.github.io/NAMA-REPO/konten.json';
const HOSTNAME = 'mihonk.github.io'; // domain tempat widget Turnstile dipasang
const ITEM = /^(halaman|(artikel|galeri|proyek|video|toko)\/[a-z0-9-]{1,80})$/;
const EMOJI = ['❤️', '👍', '😂', '😮', '🔥'];
const BATAS = { komentarPerPerangkat: 3, komentarPerMenit: 20, komentarPerHari: 200, reaksiPerPerangkat: 20, reaksiPerMenit: 200, barisReaksi: 20000 };
const NAMA_TERLARANG = /^(mihonk|admin|moderator|pemilik)/;
const POLA_TAUTAN = /https?:|www\.|\b[a-z0-9-]+\s?\.\s?(com|net|org|id|co|io|xyz|me|info|link|ly|top|shop|site|online)\b/i;

function siapkan() {
  const prop = PropertiesService.getScriptProperties();
  if (!prop.getProperty('TURNSTILE_SECRET')) throw new Error('Isi TURNSTILE_SECRET di Script Properties dulu.');
  daftarItem(true); // sekaligus meminta izin akses URL
  if (prop.getProperty('SHEET_ID')) return;
  const ss = SpreadsheetApp.create('Komentar Situs');
  ss.getSheets()[0].setName('Komentar').appendRow(['waktu', 'item', 'nama', 'isi', 'tampil']);
  ss.insertSheet('Reaksi').appendRow(['token', 'item', 'emoji']);
  prop.setProperty('SHEET_ID', ss.getId());
}

/* ===== Daftar karya yang sah ===== */
// sidik() dan slug() harus sama persis dengan assets/js/inti/util.js
function sidik(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return (h >>> 0).toString(36);
}
function slug(teks) {
  const asli = String(teks).trim().toLowerCase();
  const a = asli.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const lain = /[^\x00-\x7f]/.test(asli.replace(/\p{Extended_Pictographic}|\uFE0F/gu, ''));
  return a && !lain ? a : (a ? a + '-' : '') + 'x' + sidik(asli);
}

function ambilJson(url) {
  if (!url) return null;
  const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  return r.getResponseCode() === 200 ? JSON.parse(r.getContentText()) : null;
}

function daftarItem(segar) {
  const cache = CacheService.getScriptCache();
  const tersimpan = !segar && cache.get('item');
  if (tersimpan) return JSON.parse(tersimpan);
  const statis = ambilJson(SUMBER_SITUS) || {};
  const d = ambilJson(SUMBER_KONTEN) || statis;
  const item = ['halaman'];
  const tambah = (jenis, daftar, sumber) => {
    const pakai = {};
    (daftar || []).forEach(x => {
      const dasar = slug(sumber(x));
      pakai[dasar] = (pakai[dasar] || 0) + 1;
      item.push(jenis + '/' + (pakai[dasar] > 1 ? dasar + '-' + pakai[dasar] : dasar));
    });
  };
  tambah('proyek', d.Proyek, x => x.judul);
  tambah('galeri', d.Galeri, x => x.judul);
  tambah('video', Array.isArray(d.Video) ? d.Video : statis.Video, x => x.judul);
  tambah('artikel', d.Artikel, x => x.id || x.judul);
  tambah('toko', d.Produk, x => x.nama);
  cache.put('item', JSON.stringify(item), 600);
  return item;
}

// karya baru langsung dikenali: daftar dimuat ulang, paling sering sekali per 30 detik
function dikenal(item) {
  if (typeof item !== 'string' || !ITEM.test(item)) return false;
  if (daftarItem().indexOf(item) >= 0) return true;
  const cache = CacheService.getScriptCache();
  if (cache.get('segar')) return false;
  cache.put('segar', '1', 30);
  return daftarItem(true).indexOf(item) >= 0;
}

/* ===== Spreadsheet ===== */
const lembar = nama => SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName(nama);
const baris = nama => lembar(nama).getDataRange().getValues().slice(1);
const balas = data => ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
const gagal = pesan => ({ ok: false, pesan });
// apostrof di depan mencegah teks dibaca sebagai rumus
const amanSel = s => s.replace(/^[=+\-@]/, "'$&");
const tampil = b => String(b[4]).toUpperCase() === 'TRUE';
const tokenSah = t => typeof t === 'string' && /^[a-z0-9-]{16,40}$/i.test(t);

function isiItem(item, token) {
  const reaksi = {}, punya = [];
  baris('Reaksi').filter(b => b[1] === item).forEach(b => {
    reaksi[b[2]] = (reaksi[b[2]] || 0) + 1;
    if (b[0] === token) punya.push(b[2]);
  });
  const komentar = baris('Komentar').filter(b => b[1] === item && tampil(b)).slice(-100)
    .map(b => ({ waktu: new Date(b[0]).toISOString(), nama: String(b[2]), isi: String(b[3]) }));
  return { ok: true, reaksi, punya, komentar };
}

function ringkasan() {
  const cache = CacheService.getScriptCache();
  const tersimpan = cache.get('ringkasan');
  if (tersimpan) return JSON.parse(tersimpan);
  const hasil = {};
  const ambil = item => hasil[item] || (hasil[item] = { r: 0, k: 0 });
  baris('Reaksi').forEach(b => ambil(b[1]).r++);
  baris('Komentar').filter(tampil).forEach(b => ambil(b[1]).k++);
  const data = { ok: true, ringkasan: hasil };
  cache.put('ringkasan', JSON.stringify(data), 30);
  return data;
}

// jendela waktu tetap; Apps Script tidak memberi alamat IP, jadi dibatasi per perangkat dan total
function lewatKuota(nama, batas, detik) {
  const cache = CacheService.getScriptCache();
  const kunci = nama + ':' + Math.floor(Date.now() / (detik * 1000));
  const n = Number(cache.get(kunci) || 0);
  if (n >= batas) return true;
  cache.put(kunci, String(n + 1), Math.min(21600, detik));
  return false;
}
function lewatHarian() {
  const prop = PropertiesService.getScriptProperties();
  const hari = new Date().toISOString().slice(0, 10);
  const [tgl, n] = String(prop.getProperty('harian') || '').split(':');
  const jumlah = tgl === hari ? Number(n) : 0;
  if (jumlah >= BATAS.komentarPerHari) return true;
  prop.setProperty('harian', hari + ':' + (jumlah + 1));
  return false;
}

/* ===== Permintaan ===== */
function doGet(e) {
  try {
    const { item, token } = e.parameter;
    if (!item) return balas(ringkasan());
    return balas(dikenal(item) ? isiItem(item, token) : gagal('Karya tidak dikenal.'));
  } catch (err) {
    console.error(err);
    return balas(gagal('Server sedang bermasalah.'));
  }
}

function doPost(e) {
  try {
    const teks = e.postData.contents;
    if (teks.length > 5000) return balas(gagal('Data terlalu besar.'));
    const d = JSON.parse(teks);
    if (!d || !dikenal(d.item)) return balas(gagal('Karya tidak dikenal.'));
    if (!tokenSah(d.token)) return balas(gagal('Permintaan tidak sah.'));
    if (d.web) return balas(isiItem(d.item, d.token)); // jebakan bot
    if (d.tipe !== 'reaksi' && d.tipe !== 'komentar') return balas(gagal('Jenis tidak dikenal.'));
    // diperiksa sebelum kuota dipakai, sehingga bot tidak bisa menghabiskan jatah pengunjung
    if (!manusia(d.cf, d.tipe)) return balas(gagal('Verifikasi anti-bot gagal. Coba lagi.'));
    const kunci = LockService.getScriptLock();
    kunci.waitLock(10000);
    try {
      return balas(d.tipe === 'reaksi' ? reaksi(d) : komentar(d));
    } finally {
      kunci.releaseLock();
    }
  } catch (err) {
    console.error(err);
    return balas(gagal('Permintaan tidak dapat diproses.'));
  }
}

function manusia(token, aksi) {
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  const r = JSON.parse(UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'post',
    payload: { secret: PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET'), response: token },
    muteHttpExceptions: true
  }).getContentText());
  return r.success === true && r.hostname === HOSTNAME && r.action === aksi;
}

function reaksi(d) {
  if (EMOJI.indexOf(d.emoji) < 0 || (d.aksi !== 1 && d.aksi !== -1)) return gagal('Reaksi tidak dikenal.');
  if (lewatKuota('r:' + d.token, BATAS.reaksiPerPerangkat, 60) || lewatKuota('reaksi', BATAS.reaksiPerMenit, 60)) return gagal('Terlalu ramai. Coba lagi sebentar.');
  const semua = baris('Reaksi');
  const i = semua.findIndex(b => b[0] === d.token && b[1] === d.item && b[2] === d.emoji);
  if (d.aksi === 1 && i < 0) {
    if (semua.length >= BATAS.barisReaksi) return gagal('Reaksi sedang ditutup.');
    lembar('Reaksi').appendRow([d.token, d.item, d.emoji]);
  }
  if (d.aksi === -1 && i >= 0) lembar('Reaksi').deleteRow(i + 2);
  CacheService.getScriptCache().remove('ringkasan');
  return isiItem(d.item, d.token);
}

function komentar(d) {
  if (typeof d.nama !== 'string' || typeof d.isi !== 'string') return gagal('Isi nama dan komentar dulu.');
  const nama = d.nama.trim().slice(0, 40), isi = d.isi.trim().slice(0, 500);
  if (!nama || isi.length < 2) return gagal('Isi nama dan komentar dulu.');
  if (NAMA_TERLARANG.test(nama.toLowerCase().replace(/[^a-z]/g, ''))) return gagal('Nama itu khusus pemilik situs.');
  if (POLA_TAUTAN.test(nama + ' ' + isi)) return gagal('Tautan tidak diperbolehkan.');
  if (baris('Komentar').slice(-50).some(b => b[1] === d.item && String(b[3]) === isi)) return gagal('Komentar ini sudah terkirim.');
  if (lewatKuota('k:' + d.token, BATAS.komentarPerPerangkat, 600) || lewatKuota('komentar', BATAS.komentarPerMenit, 60) || lewatHarian()) return gagal('Terlalu ramai. Coba lagi nanti.');
  lembar('Komentar').appendRow([new Date(), d.item, amanSel(nama), amanSel(isi), false]);
  return Object.assign(isiItem(d.item, d.token), { pesan: 'Terkirim. Komentar tampil setelah disetujui pemilik.' });
}
