import { API, SITUS } from '../konfigurasi.js';
import { q, tolak } from '../inti/dom.js';
import { kontakSah } from '../inti/util.js';
import { kirimAdmin } from '../inti/api.js';
import { bukaWa } from './wa.js';
import { interaksi } from './interaksi.js';

const nilai = id => q(id).value.trim();
const lapor = pesan => { q('a-status').textContent = pesan; };

function pengajuan() {
  const nama = nilai('a-nama'), isi = nilai('a-isi');
  if (!nama) { tolak(q('a-nama'), lapor, 'Nama masih kosong. Isi nama Anda.'); return null; }
  if (!isi) { tolak(q('a-isi'), lapor, 'Pesan masih kosong. Tulis pesan Anda.'); return null; }
  lapor('');
  return `[${q('a-jenis').value}] dari ${nama}\n\n${isi}`;
}

async function kirim() {
  const nama = nilai('a-nama'), kontak = nilai('a-kontak'), isi = nilai('a-isi');
  if (!nama) return tolak(q('a-nama'), lapor, 'Nama masih kosong. Isi nama Anda.');
  if (!kontakSah(kontak)) return tolak(q('a-kontak'), lapor, 'Isi nomor WhatsApp (minimal 8 angka) atau email seperti nama@domain.com.');
  if (!isi) return tolak(q('a-isi'), lapor, 'Pesan masih kosong. Tulis pesan Anda.');
  q('kirim-kotak').disabled = true;
  q('kirim-kotak').textContent = 'Mengirim…';
  lapor('');
  const h = await kirimAdmin({ tipe: 'pesan', jenis: q('a-jenis').value, nama, kontak, isi, web: q('jebakan').value });
  lapor(h.ok ? 'Pesan terkirim. Terima kasih.' : h.pesan || 'Pesan belum terkirim. Coba lagi atau pakai WhatsApp.');
  if (h.ok) q('a-isi').value = '';
  q('kirim-kotak').disabled = false;
  q('kirim-kotak').textContent = 'Kirim pesan';
}

export function siapkanKontak() {
  if (API) {
    q('kirim-kotak').hidden = false;
    q('kirim-kotak').onclick = kirim;
  }
  q('kirim-wa').onclick = () => { const p = pengajuan(); if (p) lapor(bukaWa(SITUS.whatsapp, p)); };
  q('kirim-email').onclick = () => {
    const p = pengajuan();
    if (!p) return;
    if (!SITUS.email) return lapor('Email belum diisi pemilik situs.');
    location.href = `mailto:${encodeURIComponent(SITUS.email)}?subject=Pengajuan%20dari%20website&body=${encodeURIComponent(p)}`;
  };
  q('komentar-halaman').append(interaksi('halaman') ?? 'Komentar publik belum diaktifkan.');
}
