/* Pengaturan situs. Nilai dari tab Pengaturan di Spreadsheet menimpa SITUS. */
export const API = 'https://script.google.com/macros/s/AKfycbwws7ll3_G03PM_DJJQ7g1UIoichVkDHS5rX4MUnUbThnTSIo3ioU9eEMVEabF2xC5T/exec'; // Web App Admin. Kosong = pakai konten.json
export const API_KOMENTAR = ''; // Web App backend/komentar.gs. Kosong = komentar mati

// Site key Cloudflare Turnstile (publik). Secret key hanya di Script Properties backend
export const TURNSTILE_SITEKEY = '';

export const SITUS = { github: 'Mihonk', whatsapp: '', email: '', sembunyikan: '' };

export const PENULIS = {
  nama: 'Mihonk',
  foto: 'https://github.com/Mihonk.png?size=160',
  bio: 'Web kucing yang diurus babu-nya 😼.'
};
