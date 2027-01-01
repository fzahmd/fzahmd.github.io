/* Bagian yang sama di semua halaman: tema, navigasi, footer, dialog */
import { API, SITUS, PENULIS } from '../konfigurasi.js';
import { el, q, tautan, tombol, simpan } from './dom.js';
import { siapkanModal, jalankanRute } from './modal.js';
import { muatData } from './data.js';
import { ikon } from './ikon.js';
import { segarkanTema } from './tema.js';
import { siapkanJadwal } from './jadwal.js';

const MENU = [['index', 'Beranda'], ['karya', 'Karya'], ['blog', 'Blog'], ['toko', 'Toko'], ['kontak', 'Kontak']];

export const waktu = jam => jam >= 5 && jam < 11 ? 'pagi' : jam >= 11 && jam < 15 ? 'siang' : jam >= 15 && jam < 18 ? 'sore' : 'malam';

export function lencanaKeranjang() {
  const n = Object.values(simpan.get('keranjang', {})).reduce((a, b) => a + b, 0);
  document.querySelectorAll('[data-lencana]').forEach(e => { e.textContent = n || ''; });
}

function menu(aktif) {
  return MENU.map(([hal, nama]) => {
    const a = el('a', { href: hal + '.html' },
      ikon(hal), nama,
      hal === 'toko' && el('span', { className: 'lencana' }));
    a.dataset.halaman = hal;
    if (hal === 'toko') a.lastChild.dataset.lencana = '';
    if (hal === aktif) a.setAttribute('aria-current', 'page');
    return a;
  });
}

const kaki = () => el('footer', {}, el('p', { textContent: `© ${new Date().getFullYear()} - ${PENULIS.nama}` }));

// tautan Admin hanya kemudahan tampilan; keamanan ada di backend Admin
function aturAdmin() {
  if (!API) return;
  const perbarui = () => {
    if (location.hash === '#admin') simpan.set('admin', true);
    if (location.hash === '#keluar') simpan.set('admin', false);
    q('admin').hidden = !simpan.get('admin', false);
  };
  q('admin').href = API + '?admin';
  addEventListener('hashchange', perbarui);
  perbarui();
}

// menu dan tombol menuju halaman tanpa isi disembunyikan, lalu muncul sendiri setelah isinya ada
function sembunyikan(data) {
  const diminta = SITUS.sembunyikan.toLowerCase().split(',').map(x => x.trim())
    .map(x => x === 'obrolan' ? 'kontak' : x).filter(x => /^[a-z]+$/.test(x));
  const kosong = {
    karya: !(data.proyek.length || data.galeri.length || data.video.length),
    blog: !data.artikel.length,
    toko: !data.produk.length
  };
  for (const hal of new Set([...diminta, ...Object.keys(kosong)])) {
    const tutup = diminta.includes(hal) || Boolean(kosong[hal]);
    document.querySelectorAll(`[data-bagian="${hal}"], a[href="${hal}.html"]`).forEach(e => { e.hidden = tutup; });
  }
  if (q('kirim-wa')) q('kirim-wa').hidden = !SITUS.whatsapp;
  if (q('kirim-email')) q('kirim-email').hidden = !SITUS.email;
}

/* tampil(data) digambar oleh tiap halaman */
export function mulai(halaman, tampil) {
  segarkanTema();
  const utama = q('utama');
  const merek = tautan('Mihonk', 'index.html', { className: 'logo' });
  document.body.prepend(el('header', { className: 'atas' }, merek, el('nav', { ariaLabel: 'Menu utama' }, ...menu(halaman))));
  document.body.append(el('nav', { className: 'bawah', ariaLabel: 'Menu bawah' }, ...menu(halaman)), kaki());
  const header = document.querySelector('.atas');
  header.append(el('a', { id: 'admin', className: 'admin', textContent: 'Admin', target: '_blank', rel: 'noopener', hidden: true }));
  siapkanJadwal(header);
  document.querySelectorAll('[data-ikon]').forEach(b => b.append(ikon(b.dataset.ikon)));
  siapkanModal();
  aturAdmin();
  // foto profil berasal dari server luar; pakai ikon situs bila gagal, termasuk yang sudah gagal sebelum modul jalan
  const cadangan = img => { if (img.tagName === 'IMG' && !img.src.endsWith('ikon.svg')) img.src = 'assets/images/ikon.svg'; };
  addEventListener('error', e => cadangan(e.target), true);
  [...document.images].filter(i => i.complete && !i.naturalWidth).forEach(cadangan);
  lencanaKeranjang();
  addEventListener('storage', lencanaKeranjang);
  if (!tampil) {
    muatData(sembunyikan, () => {});
    return;
  }

  const info = el('p', { className: 'info', role: 'status', textContent: 'Memuat isi…' });
  utama.prepend(info);
  muatData(data => {
    info.remove();
    tampil(data);
    sembunyikan(data);
    jalankanRute();
  }, () => {
    info.replaceChildren('Isi gagal dimuat. ', tombol('Coba lagi', () => location.reload()));
  });
}
