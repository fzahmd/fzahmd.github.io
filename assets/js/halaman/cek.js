/* Uji cepat hal yang hanya bisa dipastikan di perangkat asli */
import { API, API_KOMENTAR, TURNSTILE_SITEKEY, PENULIS } from '../konfigurasi.js';
import { mulai } from '../inti/kerangka.js';
import { el, q } from '../inti/dom.js';
import { normalisasi } from '../inti/util.js';
import { komentarApi } from '../inti/api.js';
import { mintaToken } from '../fitur/turnstile.js';

async function cek(nama, uji) {
  const baris = el('li', { textContent: `⏳ ${nama}` });
  q('hasil').append(baris);
  try {
    baris.textContent = `✅ ${nama}: ${await uji()}`;
  } catch (e) {
    baris.textContent = `❌ ${nama}: ${e.message || 'gagal'}`;
  }
}
const wajib = (syarat, pesan) => { if (!syarat) throw new Error(pesan); };
const gambar = src => new Promise((ok, batal) => {
  const g = new Image();
  g.onload = () => ok('termuat');
  g.onerror = () => batal(new Error('tidak termuat'));
  g.src = src;
});

mulai('cek');
cek('API Admin', async () => {
  wajib(API, 'API belum diisi');
  const mentah = await (await fetch(API, { signal: AbortSignal.timeout(15000) })).json();
  const d = normalisasi(mentah);
  return `${d.proyek.length} proyek, ${d.artikel.length} artikel, ${d.produk.length} produk, tab Video ${Array.isArray(mentah.Video) ? 'ada' : 'tidak ada'}`;
});
cek('Komentar', async () => {
  wajib(API_KOMENTAR && TURNSTILE_SITEKEY, 'API_KOMENTAR atau TURNSTILE_SITEKEY belum diisi');
  const d = await komentarApi();
  wajib(d.ok, d.pesan);
  return 'backend menjawab';
});
cek('Font', async () => {
  const hasil = await Promise.all(['Arimo', 'Space Grotesk', 'VT323', 'Instrument Sans', 'Plus Jakarta Sans'].map(f => `16px "${f}"`).map(f => document.fonts.load(f)));
  wajib(hasil.every(h => h.length), 'memakai font cadangan');
  return 'font kelima tema termuat';
});
cek('Foto GitHub', () => gambar(PENULIS.foto));

const suara = window.speechSynthesis;
const daftar = () => {
  const id = (suara?.getVoices() ?? []).filter(v => /^(id|in)([-_]|$)/i.test(v.lang));
  q('daftar-suara').textContent = id.length ? `Suara Indonesia: ${id.map(v => v.name).join(', ')}` : 'Belum ada suara Indonesia di perangkat ini.';
};
daftar();
suara?.addEventListener('voiceschanged', daftar);
q('tes-suara').onclick = () => {
  if (!suara) return;
  suara.cancel();
  suara.speak(Object.assign(new SpeechSynthesisUtterance('Halo, ini contoh suara pembaca artikel. Apakah terdengar jelas?'), { lang: 'id-ID' }));
};
q('tes-bot').onclick = () => cek('Turnstile', async () => {
  wajib(TURNSTILE_SITEKEY, 'site key belum diisi');
  await mintaToken(q('kotak-bot'), 'cek');
  return 'token diterima';
});
