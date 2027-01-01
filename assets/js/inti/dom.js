import { ikon } from './ikon.js';

export const q = id => document.getElementById(id);

export function el(tag, props = {}, ...anak) {
  const e = document.createElement(tag);
  if (tag === 'img') { e.referrerPolicy = 'no-referrer'; e.decoding = 'async'; }
  Object.assign(e, props);
  e.append(...anak.filter(Boolean));
  return e;
}

export const tombol = (teks, aksi, kelas = '') => el('button', { type: 'button', textContent: teks, className: kelas, onclick: aksi });
export const tautan = (teks, href, props = {}) => el('a', { textContent: teks, href, ...props });
export const luar = (teks, href) => tautan(teks, href, { className: 'tombol', target: '_blank', rel: 'noopener' });
export const kosong = teks => el('p', { className: 'kosong', textContent: teks });

// pesan diletakkan di bawah kolom (atau di bawah label pembungkusnya) agar nama kolom tidak ikut berubah
export function tolak(input, lapor, pesan) {
  const jangkar = input.closest('label') || input;
  const id = `galat-${input.id || input.dataset.galat || (input.dataset.galat = crypto.getRandomValues(new Uint32Array(1))[0])}`;
  document.getElementById(id)?.remove();
  const catatan = el('p', { className: 'galat', id }, ikon('galat'), el('span', { textContent: pesan }));
  jangkar.after(catatan);
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', id);
  input.addEventListener('input', () => {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    catatan.remove();
  }, { once: true });
  input.focus();
  lapor('');
}

export const simpan = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* penyimpanan diblokir */ } }
};
