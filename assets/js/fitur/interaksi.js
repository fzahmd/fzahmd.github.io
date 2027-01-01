/* Komentar (dimoderasi) dan reaksi publik tanpa login */
import { API_KOMENTAR, TURNSTILE_SITEKEY } from '../konfigurasi.js';
import { el, tombol, kosong, simpan, tolak } from '../inti/dom.js';
import { tanggalPanjang } from '../inti/util.js';
import { komentarApi } from '../inti/api.js';
import { mintaToken } from './turnstile.js';

const EMOJI = [['❤️', 'Suka'], ['👍', 'Bagus'], ['😂', 'Lucu'], ['😮', 'Wow'], ['🔥', 'Keren']];
let ringkasan = null;
// tanpa pelindung bot, komentar tidak dinyalakan
const nyala = Boolean(API_KOMENTAR && TURNSTILE_SITEKEY);

// acak per perangkat, hanya untuk mencegah reaksi ganda
function token() {
  let t = simpan.get('token', '');
  if (!t) {
    // getRandomValues juga tersedia di halaman http (randomUUID hanya https)
    t = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    simpan.set('token', t);
  }
  return t;
}

const teksRingkas = item => {
  const r = ringkasan?.[item];
  return r ? `${r.r} reaksi, ${r.k} komentar` : 'Komentari';
};
const perbarui = () => document.querySelectorAll('[data-item]').forEach(b => { b.textContent = teksRingkas(b.dataset.item); });

export function tombolRingkas(item, aksi) {
  if (!nyala) return null;
  const b = tombol(teksRingkas(item), aksi, 'ringkas');
  b.dataset.item = item;
  return b;
}

export async function muatRingkasan() {
  if (!nyala) return;
  if (!ringkasan) {
    const d = await komentarApi();
    if (!d.ok) return;
    ringkasan = d.ringkasan;
  }
  perbarui();
}

export function interaksi(item) {
  if (!nyala) return null;
  const reaksi = el('div', { className: 'baris reaksi' });
  const daftar = el('div');
  const status = el('p', { role: 'status', textContent: 'Memuat komentar…' });
  const nama = el('input', { maxLength: 40, value: simpan.get('nama', ''), autocomplete: 'name' });
  const isi = el('textarea', { maxLength: 500, rows: 3 });
  const jebakan = el('input', { className: 'sr', tabIndex: -1, autocomplete: 'off', ariaHidden: 'true' });

  const verifikasi = el('div');

  async function kirimAman(data) {
    try {
      const cf = await mintaToken(verifikasi, data.tipe);
      return await komentarApi(null, { ...data, item, token: token(), cf });
    } catch {
      return { ok: false, pesan: 'Verifikasi anti-bot gagal. Coba lagi.' };
    }
  }

  function gambar(d) {
    reaksi.replaceChildren(...EMOJI.map(([emoji, label]) => {
      const aktif = d.punya.includes(emoji), jumlah = d.reaksi[emoji] || 0;
      const b = tombol(`${emoji} ${jumlah}`, () => beri(emoji, aktif ? -1 : 1, b), aktif ? 'aktif' : '');
      b.ariaPressed = String(aktif);
      b.ariaLabel = `${label}, ${jumlah}`;
      return b;
    }));
    daftar.replaceChildren(...d.komentar.map(k => el('article', { className: 'komentar' },
      el('strong', { textContent: k.nama }), el('small', { textContent: tanggalPanjang(k.waktu) }), el('p', { textContent: k.isi }))));
    if (!d.komentar.length) daftar.append(kosong('Belum ada komentar. Jadilah yang pertama.'));
    if (ringkasan) ringkasan[item] = { r: Object.values(d.reaksi).reduce((a, b) => a + b, 0), k: d.komentar.length };
    perbarui();
  }

  async function beri(emoji, aksi, b) {
    b.disabled = true;
    const d = await kirimAman({ tipe: 'reaksi', emoji, aksi });
    if (!d.ok) { b.disabled = false; status.textContent = d.pesan; return; }
    status.textContent = '';
    gambar(d);
  }

  const kirim = tombol('Kirim komentar', async () => {
    const lapor = pesan => { status.textContent = pesan; };
    if (!nama.value.trim()) return tolak(nama, lapor, 'Nama masih kosong. Isi nama Anda.');
    if (isi.value.trim().length < 2) return tolak(isi, lapor, 'Komentar minimal 2 karakter.');
    kirim.disabled = true;
    status.textContent = '';
    kirim.textContent = 'Mengirim…';
    const d = await kirimAman({ tipe: 'komentar', nama: nama.value, isi: isi.value, web: jebakan.value });
    kirim.disabled = false;
    kirim.textContent = 'Kirim komentar';
    if (!d.ok) { status.textContent = d.pesan; return; }
    simpan.set('nama', nama.value.trim());
    isi.value = '';
    status.textContent = d.pesan || 'Komentar terkirim.';
    gambar(d);
  }, 'utama');

  function muat() {
    status.textContent = 'Memuat komentar…';
    komentarApi({ item, token: token() }).then(d => {
      if (!d.ok) {
        status.replaceChildren(d.pesan || 'Komentar gagal dimuat.', ' ', tombol('Muat ulang komentar', muat));
        return;
      }
      status.textContent = '';
      gambar(d);
    });
  }
  muat();
  return el('section', { className: 'interaksi' }, reaksi, el('h2', { textContent: 'Komentar' }),
    daftar, el('label', {}, 'Nama', nama), el('label', {}, 'Komentar', isi), jebakan, el('div', { className: 'baris' }, kirim), verifikasi, status);
}
