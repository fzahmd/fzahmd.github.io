import { mulai } from '../inti/kerangka.js';
import { muatRepo, tampilBeranda } from '../fitur/beranda.js';
import { muatRingkasan } from '../fitur/interaksi.js';
import { daftarRute } from '../inti/modal.js';

// kartu di beranda membuka detail di halaman asalnya
for (const [jenis, halaman] of [['proyek', 'karya'], ['artikel', 'blog']])
  daftarRute(jenis, kunci => { location.href = `${halaman}.html#${jenis}/${kunci}`; history.replaceState(null, '', 'index.html'); });
muatRepo();
mulai('index', data => { tampilBeranda(data); muatRingkasan(); });
