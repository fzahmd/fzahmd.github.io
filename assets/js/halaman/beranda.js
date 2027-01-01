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
import { mulai } from '../inti/kerangka.js';
import { muatRepo, tampilBeranda } from '../fitur/beranda.js';
import { muatRingkasan } from '../fitur/interaksi.js';
import { daftarRute } from '../inti/modal.js';
import { el } from '../inti/dom.js';

// kartu di beranda membuka detail di halaman asalnya
for (const [jenis, halaman] of [['proyek', 'karya'], ['artikel', 'blog']])
  daftarRute(jenis, kunci => { location.href = `${halaman}.html#${jenis}/${kunci}`; history.replaceState(null, '', 'index.html'); });
muatRepo();
mulai('index', data => { tampilBeranda(data); muatRingkasan(); });

const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;

const baris = document.querySelector('.sapa p b');
if (baris && !diam) {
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

const kanvas = el('canvas', { ariaHidden: 'true' }), c = kanvas.getContext('2d');
Object.assign(kanvas.style, { position: 'fixed', left: '0', bottom: '0', width: '100%', height: '220px', pointerEvents: 'none', opacity: '0.14' });
document.body.append(kanvas);
const gambar = t => {
  kanvas.width = innerWidth;
  kanvas.height = 220;
  c.fillStyle = getComputedStyle(document.body).color;
  for (const [tinggi, laju] of [[160, 8], [110, 20]]) {
    for (let x = 0; x < kanvas.width; x += 16) {
      const y = 220 - tinggi - Math.round(Math.sin((x + t / 1000 * laju) / 70) * 2.5) * 16;
      c.fillRect(x, y, 16, 220 - y);
    }
  }
  if (!diam) requestAnimationFrame(gambar);
};
requestAnimationFrame(gambar);
