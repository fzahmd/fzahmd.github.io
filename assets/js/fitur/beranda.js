import { SITUS } from '../konfigurasi.js';
import { el, q } from '../inti/dom.js';
import { kartuProyek } from './karya.js';
import { kartuArtikel } from './blog.js';
import { isiGrid } from './kartu.js';

const angkaRepo = el('b', { textContent: '…' });

export function muatRepo() {
  fetch(`https://api.github.com/users/${encodeURIComponent(SITUS.github)}`)
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(d => { angkaRepo.textContent = d.public_repos; })
    .catch(() => { angkaRepo.closest('.angka')?.remove(); angkaRepo.dataset.gagal = '1'; });
}

export function tampilBeranda(data) {
  const angka = (nama, b) => el('div', { className: 'angka' }, b, el('span', { textContent: nama }));
  q('statistik').replaceChildren(...[
    data.proyek.length && angka('Proyek', el('b', { textContent: data.proyek.length })),
    data.artikel.length && angka('Artikel', el('b', { textContent: data.artikel.length })),
    !angkaRepo.dataset.gagal && angka('Repo GitHub', angkaRepo)
  ].filter(Boolean));
  isiGrid(q('proyek-baru'), data.proyek.slice(0, 3).map(kartuProyek), 'Belum ada proyek.');
  isiGrid(q('artikel-baru'), data.artikel.slice(0, 3).map(kartuArtikel), 'Belum ada artikel.');
  // galeri atau video saja tetap membuat halaman Karya berisi, tetapi blok proyek tidak perlu tampil kosong
  q('proyek-baru').closest('section').classList.toggle('tanpa-isi', !data.proyek.length);
}
