import { simpan } from './dom.js';

export const KOTA = {
  'Banda Aceh': [5.55, 95.32, 'Asia/Jakarta'],
  Medan: [3.59, 98.67, 'Asia/Jakarta'],
  Padang: [-0.95, 100.35, 'Asia/Jakarta'],
  Palembang: [-2.99, 104.76, 'Asia/Jakarta'],
  Jakarta: [-6.18, 106.83, 'Asia/Jakarta'],
  Bandung: [-6.91, 107.61, 'Asia/Jakarta'],
  Semarang: [-6.97, 110.42, 'Asia/Jakarta'],
  Yogyakarta: [-7.8, 110.37, 'Asia/Jakarta'],
  Surabaya: [-7.26, 112.75, 'Asia/Jakarta'],
  Pontianak: [-0.03, 109.34, 'Asia/Pontianak'],
  Denpasar: [-8.65, 115.22, 'Asia/Makassar'],
  Banjarmasin: [-3.32, 114.59, 'Asia/Makassar'],
  Makassar: [-5.15, 119.43, 'Asia/Makassar'],
  Manado: [1.47, 124.84, 'Asia/Makassar'],
  Ambon: [-3.7, 128.18, 'Asia/Jayapura'],
  Jayapura: [-2.53, 140.72, 'Asia/Jayapura']
};
export const SAYA = 'Lokasi saya';

const dariKota = nama => ({ nama, lintang: KOTA[nama][0], bujur: KOTA[nama][1], zona: KOTA[nama][2] });

export function lokasi() {
  const s = simpan.get('lokasi', null);
  if (s?.nama === SAYA && Number.isFinite(s.lintang) && Number.isFinite(s.bujur))
    return { ...s, zona: Intl.DateTimeFormat().resolvedOptions().timeZone };
  return dariKota(KOTA[s?.nama] ? s.nama : 'Jakarta');
}

export const pilihKota = nama => simpan.set('lokasi', { nama });

// koordinat dibulatkan (sekitar 1 km) dan hanya disimpan di perangkat pengunjung
export const pakaiLokasiSaya = () => new Promise((ok, batal) => {
  if (!navigator.geolocation) { batal(new Error('tidak didukung')); return; }
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    simpan.set('lokasi', { nama: SAYA, lintang: +coords.latitude.toFixed(2), bujur: +coords.longitude.toFixed(2) });
    ok();
  }, batal, { timeout: 10000 });
});
