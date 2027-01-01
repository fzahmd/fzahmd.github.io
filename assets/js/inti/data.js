/* Sumber isi tunggal: Spreadsheet (dengan cache) atau konten bawaan */
import { API, SITUS } from '../konfigurasi.js';
import { normalisasi } from './util.js';
import { simpan } from './dom.js';

function terapkan(mentah, bawaan) {
  const d = normalisasi(mentah, bawaan?.Video);
  for (const k of ['whatsapp', 'email', 'sembunyikan']) if (k in d.pengaturan) SITUS[k] = d.pengaturan[k];
  return d;
}

// tampil(data) dipanggil maksimal dua kali: dari cache, lalu jika isi berubah
export async function muatData(tampil, gagal) {
  const bawaan = await fetch('konten.json').then(r => r.json()).catch(() => null);
  if (!API) return bawaan ? tampil(terapkan(bawaan, bawaan)) : gagal();
  let lama = '';
  const cache = simpan.get('isi-situs', null);
  if (cache) {
    try { tampil(terapkan(cache, bawaan)); lama = JSON.stringify(cache); } catch { /* cache rusak diabaikan */ }
  }
  try {
    const r = await fetch(API, { signal: AbortSignal.timeout(15000) });
    const baru = await r.json();
    if (JSON.stringify(baru) === lama) return;
    const d = terapkan(baru, bawaan);
    simpan.set('isi-situs', baru);
    tampil(d);
  } catch {
    if (!lama) gagal();
  }
}
