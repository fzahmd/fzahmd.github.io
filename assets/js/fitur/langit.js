import { q } from '../inti/dom.js';
import { cobaTema, sekarang as periodeKini } from '../inti/tema.js';
import { URUTAN } from '../inti/salat.js';
import { lokasi } from '../inti/lokasi.js';
import { pasangAdegan } from './adegan.js';
import { TEKA } from './teka.js';

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
let langsung = true;

// tap sekali untuk jawaban, tap lagi untuk soal berikutnya
function siapkanTeka(kotak) {
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let nomor = Math.floor(Math.random() * TEKA.length), terjawab = false, jadwal;
  const ketik = teks => {
    clearTimeout(jadwal);
    kotak.setAttribute('aria-label', teks);
    let n = diam ? teks.length : 0;
    const maju = () => {
      kotak.textContent = teks.slice(0, n);
      if (n++ < teks.length) jadwal = setTimeout(maju, 45);
    };
    maju();
  };
  const soal = () => ketik(TEKA[nomor][0] + ' (ketuk untuk jawaban)');
  const ketuk = () => {
    terjawab = !terjawab;
    if (terjawab) return ketik(`Jawabannya: ${TEKA[nomor][1]}! (ketuk untuk soal lain)`);
    nomor = (nomor + 1 + Math.floor(Math.random() * (TEKA.length - 1))) % TEKA.length; // acak, tidak mengulang soal barusan
    soal();
  };
  kotak.setAttribute('role', 'button');
  kotak.tabIndex = 0;
  Object.assign(kotak.style, { minHeight: '5.5em', cursor: 'pointer' });
  kotak.addEventListener('click', ketuk);
  kotak.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ketuk(); } });
  soal();
}

// jam pada penggeser dibaca sebagai jam setempat di kota terpilih
function temaPadaJam(h) {
  const { hari } = periodeKini();
  const bagian = new Intl.DateTimeFormat('en-GB', { timeZone: lokasi().zona, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const desimal = ms => { const [j, m] = bagian.format(ms).split(':').map(Number); return j + m / 60; };
  return URUTAN.filter(k => h >= desimal(hari[k])).at(-1) ?? 'isya';
}

function gambar(h) {
  cobaTema(langsung ? null : temaPadaJam(h));
  q('hour').value = h;
}

const sekarang = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };

function ikuti(ya, h = sekarang()) {
  langsung = ya;
  q('live').setAttribute('aria-pressed', String(ya));
  gambar(h);
}

export function siapkanLangit() {
  const sky = q('sky');
  const geser = e => {
    const r = sky.getBoundingClientRect();
    const h = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * 23.75;
    ikuti(false, Math.round(h * 4) / 4 % 24);
  };
  sky.addEventListener('pointerdown', e => { sky.setPointerCapture(e.pointerId); geser(e); });
  sky.addEventListener('pointermove', e => { if (sky.hasPointerCapture(e.pointerId)) geser(e); });
  q('hour').addEventListener('input', e => ikuti(false, +e.target.value));
  q('live').addEventListener('click', () => ikuti(true));
  ikuti(true);
  pasangAdegan(sky);
  siapkanTeka(q('greet'));
  setInterval(() => { if (langsung) gambar(sekarang()); }, 30000);
}
