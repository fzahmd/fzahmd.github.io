// langit di dasar layar beranda yang ikut waktu salat
import { diam, H, gambarAdegan } from './adegan.js';

const kanvas = document.createElement('canvas'), c = kanvas.getContext('2d');
kanvas.setAttribute('aria-hidden', 'true');
Object.assign(kanvas.style, { position: 'fixed', left: '0', bottom: '0', width: '100%', height: H + 'px', pointerEvents: 'none', zIndex: '-1' });
document.body.append(kanvas);

const gambar = t => gambarAdegan(c, kanvas.width, t);
const ukur = () => {
  // di HP pemandangan diletakkan di atas menu bawah
  const menu = document.querySelector('.bawah');
  kanvas.style.bottom = menu && menu.offsetHeight ? innerHeight - menu.getBoundingClientRect().top + 'px' : '0';
  kanvas.width = innerWidth; kanvas.height = H; gambar(performance.now());
};
addEventListener('resize', ukur);
addEventListener('tema', ukur);
ukur();
setTimeout(ukur); // menu baru dibuat setelah modul ini jalan
if (!diam) requestAnimationFrame(function ulang(t) { gambar(t); requestAnimationFrame(ulang); });
