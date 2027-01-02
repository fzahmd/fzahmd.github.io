import { PENULIS } from '../konfigurasi.js';
import { el, q, tombol, simpan } from '../inti/dom.js';
import { buka, daftarRute } from '../inti/modal.js';
import { markdown } from '../inti/markdown.js';
import { tanggalPanjang, urlAman } from '../inti/util.js';
import { kartu, isiGrid, saring, tombolBagikan } from './kartu.js';
import { interaksi } from './interaksi.js';
import { aturSuara, pembaca } from './pembaca.js';

const sampul = a => a.gambar || urlAman(a.isi.match(/!\[[^\]]*\]\(((?:https?:\/\/|assets\/)[^)\s]+)\)/)?.[1], true) || 'assets/images/sampul.svg';

export const kartuArtikel = a => kartu({
  halaman: 'blog', hash: 'artikel/' + a.kunci, judul: a.judul, ket: a.ringkas, gambar: sampul(a),
  info: [el('small', { textContent: tanggalPanjang(a.tanggal) }),
    el('div', { className: 'baris' }, ...a.tag.map(t => el('span', { className: 'tag', textContent: t })))]
});

const kotakPenulis = () => el('aside', { className: 'penulis' },
  el('img', { src: PENULIS.foto, alt: '', onerror: e => { e.target.src = 'assets/images/ikon.svg'; } }),
  el('div', {}, el('small', { textContent: 'Ditulis oleh' }), el('strong', { textContent: PENULIS.nama }), el('p', { textContent: PENULIS.bio })));

async function baca(a) {
  const artikel = el('article', { className: 'artikel', textContent: 'Memuat…' });
  buka(a.judul, artikel);
  try {
    let md = a.isi;
    if (!md) {
      const r = await fetch(`posts/${encodeURIComponent(a.id)}.md`);
      if (!r.ok) throw new Error(r.status);
      md = await r.text();
    }
    if (!artikel.isConnected) return;
    artikel.innerHTML = markdown(md);
    // hash halaman dipakai untuk rute artikel, jadi loncatan catatan kaki digulir manual
    artikel.addEventListener('click', e => {
      const ke = e.target.closest('[data-ke]');
      if (!ke) return;
      e.preventDefault();
      artikel.querySelector('#' + ke.dataset.ke)?.scrollIntoView({ block: 'center' });
    });
    const sub = [...artikel.querySelectorAll('h2')];
    if (sub.length > 1) artikel.prepend(el('details', { className: 'lipatan' }, el('summary', { textContent: 'Daftar isi' }),
      ...sub.map(h => el('p', {}, tombol(h.textContent, () => h.scrollIntoView())))));
    const menit = Math.max(1, Math.round(md.split(/\s+/).length / 200));
    artikel.prepend(el('h1', { textContent: a.judul }),
      el('small', { textContent: [tanggalPanjang(a.tanggal), `${menit} menit baca`].filter(Boolean).join(', ') }),
      el('img', { className: 'penuh', src: sampul({ ...a, isi: md }), alt: '' }),
      a.audio ? el('audio', { controls: true, src: a.audio }) : aturSuara());
    artikel.append(...[kotakPenulis(), interaksi('artikel/' + a.kunci)].filter(Boolean));

    let ukuran = simpan.get('huruf', 17);
    const huruf = d => { ukuran = Math.min(24, Math.max(15, ukuran + d)); artikel.style.setProperty('--fs', ukuran + 'px'); simpan.set('huruf', ukuran); };
    huruf(0);
    const alat = [Object.assign(tombol('A-', () => huruf(-1)), { ariaLabel: 'Perkecil huruf' }), Object.assign(tombol('A+', () => huruf(1)), { ariaLabel: 'Perbesar huruf' }), ...(a.audio ? [] : pembaca(artikel)), tombolBagikan(a.judul, 'blog.html#artikel/' + a.kunci)];
    buka(a.judul, artikel, alat);
  } catch {
    artikel.textContent = 'Artikel gagal dimuat. Coba tutup lalu buka lagi.';
  }
}

export function tampilBlog(data) {
  let tag = 'Semua';
  const gambar = () => {
    const cari = q('cari').value.toLowerCase();
    const hasil = data.artikel.filter(a => (tag === 'Semua' || a.tag.includes(tag)) && (a.judul + a.ringkas + a.tag.join(' ')).toLowerCase().includes(cari));
    isiGrid(q('daftar-artikel'), hasil.map(kartuArtikel), 'Belum ada artikel yang cocok.');
  };
  q('cari').oninput = gambar;
  saring(q('saring-artikel'), data.artikel.flatMap(a => a.tag), t => { tag = t; gambar(); });
  daftarRute('artikel', kunci => {
    const a = data.artikel.find(x => x.kunci === kunci);
    if (a) baca(a);
    return a;
  });
}
