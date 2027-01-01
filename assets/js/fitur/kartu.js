/* Kartu dan bagikan, dipakai semua jenis karya */
import { el, tombol } from '../inti/dom.js';
import { tombolRingkas } from './interaksi.js';

export function tombolBagikan(judul, jalur) {
  return tombol('Bagikan', async e => {
    const b = e.currentTarget;
    // lewat halaman pratinjau di b/ supaya judul dan gambar konten muncul di aplikasi chat
    const url = new URL(jalur.replace(/^\w+\.html#(\w+)\/(.+)$/, 'b/$1/$2.html'), location.href).href;
    const kabari = teks => {
      b.textContent = teks;
      setTimeout(() => { b.textContent = 'Bagikan'; }, 2500);
    };
    try {
      if (navigator.share) await navigator.share({ title: judul, url });
      else { await navigator.clipboard.writeText(url); kabari('Tautan disalin'); }
    } catch (galat) {
      // AbortError berarti pengguna menutup lembar bagikan
      if (galat.name !== 'AbortError') kabari('Gagal menyalin tautan');
    }
  });
}

/* seluruh gambar dan judul membuka detail; aksi lain ada di kaki kartu */
export function kartu({ halaman, hash, judul, ket, gambar, info = [], catatan, aksi = [] }) {
  const lihat = () => { location.hash = hash; };
  return el('article', { className: 'kartu' },
    el('button', { type: 'button', className: 'sampul', ariaLabel: 'Buka ' + judul, onclick: lihat }, el('img', { src: gambar || 'assets/images/sampul.svg', alt: '', loading: 'lazy', onerror: e => { e.target.onerror = null; e.target.src = 'assets/images/sampul.svg'; } })),
    el('div', { className: 'badan' },
      ...info,
      el('h3', {}, tombol(judul, lihat)),
      ket && el('p', { textContent: ket }),
      catatan,
      el('div', { className: 'baris kaki-kartu' }, ...aksi, tombolRingkas(hash, lihat), tombolBagikan(judul, `${halaman}.html#${hash}`))));
}

export function isiGrid(wadah, daftar, pesanKosong) {
  wadah.replaceChildren(...daftar);
  if (!daftar.length) wadah.append(el('p', { className: 'kosong', textContent: pesanKosong }));
}

/* tombol saring; pakai('Semua') dipanggil langsung */
export function saring(wadah, pilihan, pakai) {
  const tombolPilihan = ['Semua', ...new Set(pilihan.filter(Boolean))].map(p => tombol(p, e => {
    wadah.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
    e.currentTarget.setAttribute('aria-pressed', 'true');
    pakai(p);
  }));
  tombolPilihan.forEach((b, i) => b.setAttribute('aria-pressed', String(!i)));
  wadah.replaceChildren(...tombolPilihan);
  pakai('Semua');
}
