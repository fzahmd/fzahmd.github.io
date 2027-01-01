/* Satu dialog untuk semua detail karya, dengan tautan #jenis/kunci dan tombol Kembali */
import { el, tombol } from './dom.js';

const rutean = {};
let dialog, alat, isi, progres;

const bagianHash = () => location.hash.slice(1).split('/');

export const daftarRute = (jenis, buka) => { rutean[jenis] = buka; };

export function jalankanRute() {
  const [jenis, kunci] = bagianHash();
  if (kunci && rutean[jenis]?.(kunci)) dialog.dataset.hash = location.hash;
}

export function buka(judul, konten, tombolAlat = []) {
  window.speechSynthesis?.cancel();
  dialog.setAttribute('aria-label', judul);
  alat.replaceChildren(...tombolAlat);
  isi.replaceChildren(konten);
  progres.style.width = '0';
  if (!dialog.open) dialog.showModal();
  isi.scrollTop = 0;
}

export function gantiTautan(hash) {
  history.replaceState(null, '', hash);
  dialog.dataset.hash = hash;
}

export function siapkanModal() {
  alat = el('div', { className: 'alat' });
  isi = el('div', { className: 'isi-dialog' });
  progres = el('div', { className: 'progres' });
  dialog = el('dialog', {}, el('header', {}, alat, tombol('Tutup', () => dialog.close())), progres, isi);
  document.body.append(dialog);

  isi.addEventListener('scroll', () => {
    const sisa = isi.scrollHeight - isi.clientHeight;
    progres.style.width = (sisa ? isi.scrollTop / sisa * 100 : 100) + '%';
  }, { passive: true });
  dialog.addEventListener('close', () => {
    isi.replaceChildren();
    window.speechSynthesis?.cancel();
    const [jenis, kunci] = bagianHash();
    if (kunci) history.replaceState(null, '', '#' + jenis);
  });
  addEventListener('hashchange', () => {
    if (dialog.open && dialog.dataset.hash !== location.hash) dialog.close();
    jalankanRute();
  });
}
