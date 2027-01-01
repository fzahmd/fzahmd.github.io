import { periode } from './salat.js';
import { lokasi } from './lokasi.js';
import { simpan } from './dom.js';

let geser = null;

export const sekarang = () => periode(Date.now(), lokasi());

export const pratinjau = () => { try { return sessionStorage.getItem('pratinjau') ?? ''; } catch { return ''; } };

export function segarkanTema() {
  const p = sekarang();
  const t = geser ?? (pratinjau() || p.id);
  const akar = document.documentElement;
  simpan.set('tema', { t: p.id, sampai: p.waktuBerikut });
  if (akar.dataset.t !== t) {
    akar.dataset.t = t;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(akar).getPropertyValue('--kartu').trim());
    dispatchEvent(new Event('tema'));
  }
  return p;
}

export function cobaTema(t) {
  geser = t;
  segarkanTema();
}

export function pilihPratinjau(t) {
  try { sessionStorage.setItem('pratinjau', t); } catch { /* penyimpanan diblokir */ }
  segarkanTema();
}
