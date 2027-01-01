import { q, simpan } from '../inti/dom.js';
import { awal, langkah, arahOtomatis } from './game-logika.js';

const SEL = 20;
const TOMBOL = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

export function siapkanGame() {
  const kanvas = q('game'), ctx = kanvas.getContext('2d');
  let s, antre, timer = null, keadaan, tamatPada = 0; // siap | main | jeda | tamat
  let terbaik = +simpan.get('anaconda-terbaik', 0) || 0;
  q('best').textContent = terbaik;
  let otomatis = false, dibantu = false; // mode rahasia; skor bantuan tidak dicatat

  function gambar() {
    const warna = getComputedStyle(document.documentElement);
    const ambil = nama => warna.getPropertyValue(nama).trim();
    ctx.clearRect(0, 0, 320, 320);
    if (s.apel) {
      ctx.fillStyle = ambil('--bahaya');
      ctx.fillRect(s.apel.x * SEL + 3, s.apel.y * SEL + 3, SEL - 6, SEL - 6);
    }
    s.ular.forEach((p, i) => {
      ctx.fillStyle = ambil(i ? '--teks' : '--aksen');
      ctx.fillRect(p.x * SEL + 1, p.y * SEL + 1, SEL - 2, SEL - 2);
      if (!i) {
        ctx.fillStyle = ambil('--teks');
        ctx.fillRect(p.x * SEL + 7, p.y * SEL + 7, 6, 6);
      }
    });
  }
  function keterangan(teks, petunjuk) {
    q('play').textContent = teks;
    q('hint').textContent = petunjuk;
  }
  function reset() {
    s = awal();
    antre = [];
    dibantu = otomatis;
    keadaan = 'siap';
    q('score').textContent = 0;
    keterangan('Mulai', 'Tekan panah atau geser papan untuk mulai.');
    gambar();
  }
  function berhenti(baru, teks, petunjuk, judul) {
    clearInterval(timer);
    timer = null;
    keadaan = baru;
    keterangan(teks, petunjuk);
    gambar();
    const ambil = nama => getComputedStyle(document.documentElement).getPropertyValue(nama).trim();
    ctx.fillStyle = 'rgb(0 0 0 / .55)';
    ctx.fillRect(0, 0, 320, 320);
    ctx.fillStyle = '#fff';
    ctx.font = `700 32px ${ambil('--judul')}`;
    ctx.textAlign = 'center';
    ctx.fillText(judul, 160, 170);
  }
  const jeda = () => berhenti('jeda', 'Lanjut', 'Dijeda. Ketuk papan atau panah untuk lanjut.', 'Jeda');

  function maju() {
    s = langkah(s, otomatis ? arahOtomatis(s) : antre.shift() || s.arah);
    q('score').textContent = s.skor;
    if (!dibantu && s.skor > terbaik) {
      terbaik = s.skor;
      q('best').textContent = terbaik;
      simpan.set('anaconda-terbaik', terbaik);
    }
    if (!s.hasil) { gambar(); return; }
    tamatPada = Date.now();
    berhenti('tamat', 'Main lagi', `Skor Anda ${s.skor}.`, s.hasil === 'menang' ? 'Menang!' : 'Kalah');
  }
  function mulai() {
    if (timer) return;
    if (keadaan === 'tamat') reset();
    keadaan = 'main';
    keterangan('Jeda', 'Geser papan atau tekan panah untuk belok.');
    gambar();
    timer = setInterval(maju, 150);
  }
  const saklar = () => timer ? jeda() : mulai();

  function belok(x, y) {
    if (!timer) {
      // jeda singkat setelah kalah supaya tidak langsung mulai lagi tanpa sengaja
      if (keadaan === 'tamat' && Date.now() - tamatPada < 700) return;
      mulai();
    }
    const akhir = antre.at(-1) || s.arah;
    if (antre.length < 2 && x !== -akhir.x && y !== -akhir.y) antre.push({ x, y });
  }

  q('play').addEventListener('click', saklar);

  // ketuk tulisan "Terbaik" 5 kali berturut-turut untuk menyalakan atau mematikan
  let ketukan = 0, terakhir = 0;
  q('best').parentElement.addEventListener('click', () => {
    ketukan = Date.now() - terakhir < 600 ? ketukan + 1 : 1;
    terakhir = Date.now();
    if (ketukan < 5) return;
    ketukan = 0;
    otomatis = !otomatis;
    if (otomatis) dibantu = true;
    antre = [];
    q('hint').textContent = otomatis ? 'Mode rahasia aktif. Tekan Mulai.' : 'Mode rahasia mati.';
  });
  document.querySelectorAll('[data-d]').forEach(b => {
    const tekan = () => belok(...b.dataset.d.split(',').map(Number));
    b.addEventListener('pointerdown', tekan);
    b.addEventListener('click', e => { if (!e.detail) tekan(); }); // dari keyboard
  });
  addEventListener('keydown', e => {
    if (!TOMBOL[e.key] || !(timer || q('arena').contains(e.target))) return;
    e.preventDefault();
    belok(...TOMBOL[e.key]);
  });

  // geser jari di papan langsung belok; ketukan = mulai/jeda
  let sentuh = null;
  kanvas.addEventListener('pointerdown', e => {
    kanvas.setPointerCapture(e.pointerId);
    sentuh = { x: e.clientX, y: e.clientY, digeser: false };
  });
  kanvas.addEventListener('pointermove', e => {
    if (!sentuh) return;
    const dx = e.clientX - sentuh.x, dy = e.clientY - sentuh.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) belok(Math.sign(dx), 0); else belok(0, Math.sign(dy));
    sentuh = { x: e.clientX, y: e.clientY, digeser: true };
  });
  kanvas.addEventListener('pointerup', () => { if (sentuh && !sentuh.digeser) saklar(); sentuh = null; });
  kanvas.addEventListener('pointercancel', () => { sentuh = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden && timer) jeda(); });
  new IntersectionObserver(([x]) => { if (!x.isIntersecting && timer) jeda(); }).observe(kanvas);
  reset();
  addEventListener('tema', () => { if (keadaan === 'siap' || keadaan === 'main') gambar(); });
}
