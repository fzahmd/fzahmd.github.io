import { nomorWa } from '../inti/util.js';

export function bukaWa(nomor, pesan) {
  const n = nomorWa(nomor);
  if (!n) return 'Nomor WhatsApp belum diisi pemilik situs.';
  window.open(`https://wa.me/${n}?text=${encodeURIComponent(pesan)}`, '_blank', 'noopener');
  return '';
}
