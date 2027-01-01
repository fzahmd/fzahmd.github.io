/* Proyek, galeri, dan video */
import { el, q, tombol, luar } from '../inti/dom.js';
import { buka, daftarRute, gantiTautan } from '../inti/modal.js';
import { kartu, isiGrid, saring, tombolBagikan } from './kartu.js';
import { interaksi } from './interaksi.js';

const idYoutube = url => url.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/)?.[1];
const detail = (...isi) => el('div', { className: 'detail' }, ...isi);

function bukaProyek(p) {
  const frame = el('iframe', { className: 'bingkai', title: 'Demo ' + p.judul });
  const situsSendiri = new URL(p.demo, location.href).origin === location.origin;
  // demo dari situs sendiri diisolasi penuh (tanpa allow-same-origin)
  frame.setAttribute('sandbox', situsSendiri ? 'allow-scripts' : 'allow-scripts allow-same-origin allow-forms allow-popups');
  if (p.demo) frame.src = p.demo;
  buka(p.judul, detail(p.demo && frame, el('h1', { textContent: p.judul }), el('p', { textContent: p.ket }), interaksi('proyek/' + p.kunci)), [
    tombol('Tampilan HP', () => frame.classList.add('hp')),
    tombol('Tampilan lebar', () => frame.classList.remove('hp')),
    p.demo && luar('Buka penuh', p.demo),
    tombolBagikan(p.judul, 'karya.html#proyek/' + p.kunci)
  ].filter(Boolean));
}

function bukaGambar(list, g) {
  const geser = n => {
    const lain = list[(list.indexOf(g) + n + list.length) % list.length];
    gantiTautan('#galeri/' + lain.kunci);
    bukaGambar(list, lain);
  };
  buka(g.judul, detail(g.gambar && el('img', { className: 'penuh', src: g.gambar, alt: g.judul }), el('h1', { textContent: g.judul }), el('p', { textContent: g.ket }), interaksi('galeri/' + g.kunci)), [
    tombol('Sebelumnya', () => geser(-1)), tombol('Berikutnya', () => geser(1)),
    g.gambar && el('a', { className: 'tombol', textContent: 'Unduh gambar', href: g.gambar, download: '' }),
    tombolBagikan(g.judul, 'karya.html#galeri/' + g.kunci)
  ].filter(Boolean));
}

function bukaVideo(v) {
  const yt = idYoutube(v.url), drive = v.url.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/)?.[1];
  const pemutar = yt || drive
    ? el('iframe', { className: 'bingkai video', title: v.judul, allowFullscreen: true, src: yt ? `https://www.youtube-nocookie.com/embed/${yt}` : `https://drive.google.com/file/d/${drive}/preview` })
    : el('video', { className: 'penuh', src: v.url, controls: true });
  buka(v.judul, detail(pemutar, el('h1', { textContent: v.judul }), el('p', { textContent: v.ket }), interaksi('video/' + v.kunci)),
    [tombolBagikan(v.judul, 'karya.html#video/' + v.kunci)]);
}

export const kartuProyek = p => kartu({
  halaman: 'karya', hash: 'proyek/' + p.kunci, judul: p.judul, ket: p.ket, gambar: p.gambar,
  info: [el('div', { className: 'baris' }, ...p.stack.map(s => el('span', { className: 'tag', textContent: s })))],
  aksi: p.kode ? [luar('Lihat kode', p.kode)] : []
});

function aturTab() {
  const aktif = ['galeri', 'video'].find(x => location.hash.slice(1).split('/')[0] === x) || 'proyek';
  document.querySelectorAll('[data-tab]').forEach(a => a.toggleAttribute('data-aktif', a.dataset.tab === aktif));
  document.querySelectorAll('[data-panel]').forEach(s => { s.hidden = s.dataset.panel !== aktif; });
}

export function tampilKarya(data) {
  saring(q('saring-proyek'), data.proyek.flatMap(p => p.stack), f =>
    isiGrid(q('daftar-proyek'), data.proyek.filter(p => f === 'Semua' || p.stack.includes(f)).map(kartuProyek), 'Belum ada proyek.'));

  let galeri = data.galeri;
  saring(q('saring-galeri'), data.galeri.map(g => g.kategori), f => {
    galeri = data.galeri.filter(g => f === 'Semua' || g.kategori === f);
    isiGrid(q('daftar-galeri'), galeri.map(g => kartu({ halaman: 'karya', hash: 'galeri/' + g.kunci, judul: g.judul, ket: g.ket, gambar: g.gambar })), 'Belum ada gambar.');
  });

  isiGrid(q('daftar-video'), data.video.map(v => {
    const yt = idYoutube(v.url);
    return kartu({ halaman: 'karya', hash: 'video/' + v.kunci, judul: v.judul, ket: v.ket, gambar: yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : 'assets/images/sampul.svg' });
  }), 'Belum ada video.');

  const cari = (list, kunci) => list.find(x => x.kunci === kunci);
  const rute = (jenis, list, aksi) => daftarRute(jenis, kunci => {
    const x = cari(list, kunci);
    if (x) aksi(x);
    return x;
  });
  rute('proyek', data.proyek, bukaProyek);
  rute('galeri', data.galeri, g => bukaGambar(galeri.includes(g) ? galeri : data.galeri, g));
  rute('video', data.video, bukaVideo);

  addEventListener('hashchange', aturTab);
  aturTab();
}
