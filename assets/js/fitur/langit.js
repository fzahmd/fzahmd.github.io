import { KATA } from '../konten.js';
import { q } from '../inti/dom.js';
import { waktu } from '../inti/kerangka.js';
import { cobaTema, sekarang as periodeKini } from '../inti/tema.js';
import { URUTAN } from '../inti/salat.js';
import { lokasi } from '../inti/lokasi.js';
import { pasangAdegan } from './adegan.js';

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
let langsung = true;

// kalimat berganti tiap hari; sebelum 05.00 masih dihitung malam sebelumnya
function sapaan(t) {
  const n = new Date(), d = new Date(n.getTime() - 5 * 36e5);
  const i = (Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 719163) % 7 * 2;
  return `Selamat ${t}! Selamat hari ${HARI[n.getDay()]}. • ${KATA[t][i]} • ${KATA[t][i + 1]}`;
}

// jam pada penggeser dibaca sebagai jam setempat di kota terpilih
function temaPadaJam(h) {
  const { hari } = periodeKini();
  const bagian = new Intl.DateTimeFormat('en-GB', { timeZone: lokasi().zona, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const desimal = ms => { const [j, m] = bagian.format(ms).split(':').map(Number); return j + m / 60; };
  return URUTAN.filter(k => h >= desimal(hari[k])).at(-1) ?? 'isya';
}

function gambar(h) {
  const t = waktu(h);
  cobaTema(langsung ? null : temaPadaJam(h));
  q('hour').value = h;
  const teks = sapaan(t);
  if (q('greet').textContent !== teks) q('greet').textContent = teks;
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
  setInterval(() => { if (langsung) gambar(sekarang()); }, 30000);
}
