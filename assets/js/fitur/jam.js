/* Jam analog dan kalender */
import { el, q, tombol } from '../inti/dom.js';

export function siapkanJam() {
  let format24 = true;
  for (let i = 0; i < 12; i++) {
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('y1', -46);
    l.setAttribute('y2', -51);
    l.setAttribute('transform', `rotate(${i * 30})`);
    q('ticks').append(l);
  }
  const detik = () => {
    const d = new Date(), h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
    q('h').setAttribute('transform', `rotate(${(h % 12) * 30 + m / 2})`);
    q('m').setAttribute('transform', `rotate(${m * 6 + s / 10})`);
    q('s').setAttribute('transform', `rotate(${s * 6})`);
    q('digital').textContent = d.toLocaleTimeString(format24 ? 'id-ID' : 'en-US', { hour12: !format24 });
  };
  const ganti = () => { format24 = !format24; detik(); };
  q('clock').addEventListener('click', ganti);
  q('clock').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ganti(); }
  });
  detik();
  setInterval(detik, 1000);
}

export function siapkanKalender() {
  const lihat = new Date();
  lihat.setDate(1);

  function gambar() {
    const y = lihat.getFullYear(), m = lihat.getMonth(), kini = new Date().toDateString();
    q('month').textContent = lihat.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    q('picked').textContent = '';
    const kepala = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(h => el('b', { textContent: h }));
    const sela = Array.from({ length: new Date(y, m, 1).getDay() }, () => el('span'));
    const hari = Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
      const tgl = new Date(y, m, i + 1);
      const b = tombol(String(i + 1), () => {
        const lama = q('cal').querySelector('.aktif');
        lama?.classList.remove('aktif');
        lama?.removeAttribute('aria-pressed');
        b.classList.add('aktif');
        b.setAttribute('aria-pressed', 'true');
        q('picked').textContent = tgl.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      }, tgl.toDateString() === kini ? 'hari-ini' : '');
      b.ariaLabel = tgl.toLocaleDateString('id-ID', { dateStyle: 'full' });
      if (tgl.toDateString() === kini) b.setAttribute('aria-current', 'date');
      return b;
    });
    q('cal').replaceChildren(...kepala, ...sela, ...hari);
  }
  const geser = n => () => { lihat.setMonth(lihat.getMonth() + n); gambar(); };
  q('prev').addEventListener('click', geser(-1));
  q('next').addEventListener('click', geser(1));
  gambar();
}
