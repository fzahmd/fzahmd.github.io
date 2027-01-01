import '../fitur/latar.js';
import { mulai } from '../inti/kerangka.js';
import { muatRepo, tampilBeranda } from '../fitur/beranda.js';
import { muatRingkasan } from '../fitur/interaksi.js';
import { daftarRute } from '../inti/modal.js';

// kartu di beranda membuka detail di halaman asalnya
for (const [jenis, halaman] of [['proyek', 'karya'], ['artikel', 'blog']])
  daftarRute(jenis, kunci => { location.href = `${halaman}.html#${jenis}/${kunci}`; history.replaceState(null, '', 'index.html'); });
muatRepo();
mulai('index', data => { tampilBeranda(data); muatRingkasan(); });

// efek mengetik
const baris = document.querySelector('.sapa p b');
if (baris && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const teks = baris.textContent;
  let n = 0, arah = 1;
  baris.parentElement.style.minHeight = baris.parentElement.offsetHeight + 'px';
  const ketik = () => {
    n += arah;
    baris.textContent = teks.slice(0, n) || '\u00a0';
    const penuh = n === teks.length;
    if (penuh || n === 0) arah = -arah;
    setTimeout(ketik, penuh ? 2500 : 80);
  };
  ketik();
}
