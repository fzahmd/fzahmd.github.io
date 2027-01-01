/* Hisab waktu salat tanpa DOM. Parameter Kemenag: Subuh -20°, Isya -18°, Asar bayangan 1x, ihtiyat 2 menit */
const rad = d => d * Math.PI / 180;
const der = r => r * 180 / Math.PI;
const putar = (x, n) => ((x % n) + n) % n;

export const URUTAN = ['subuh', 'zuhur', 'asar', 'magrib', 'isya'];
export const NAMA = { subuh: 'Subuh', zuhur: 'Zuhur', asar: 'Asar', magrib: 'Magrib', isya: 'Isya' };

export function jadwal(tahun, bulan, hari, lintang, bujur) {
  const awalUtc = Date.UTC(tahun, bulan - 1, hari);
  const D = awalUtc / 864e5 + 2440587.5 - 2451545 + 0.5 - bujur / 360;
  const g = rad(357.529 + 0.98560028 * D);
  const q = 280.459 + 0.98564736 * D;
  const L = rad(q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g));
  const e = rad(23.439 - 0.00000036 * D);
  const deklinasi = Math.asin(Math.sin(e) * Math.sin(L));
  const ra = der(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L))) / 15;
  const perata = putar(q / 15 - ra + 12, 24) - 12;
  const tengah = 12 - bujur / 15 - perata;
  const lat = rad(lintang);
  const sudutJam = tinggi => {
    const c = (Math.sin(tinggi) - Math.sin(lat) * Math.sin(deklinasi)) / (Math.cos(lat) * Math.cos(deklinasi));
    return der(Math.acos(Math.min(1, Math.max(-1, c)))) / 15;
  };
  const tinggiAsar = Math.atan(1 / (1 + Math.tan(Math.abs(lat - deklinasi))));
  const jam = {
    subuh: tengah - sudutJam(rad(-20)),
    zuhur: tengah,
    asar: tengah + sudutJam(tinggiAsar),
    magrib: tengah + sudutJam(rad(-0.833)),
    isya: tengah + sudutJam(rad(-18))
  };
  return Object.fromEntries(URUTAN.map(k => [k, Math.ceil((awalUtc + jam[k] * 36e5) / 6e4 + 2) * 6e4]));
}

export function tanggalDi(saat, zona) {
  const [t, b, h] = new Intl.DateTimeFormat('en-CA', { timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(saat).split('-').map(Number);
  return [t, b, h];
}

// sebelum Subuh masih dihitung periode Isya dari malam sebelumnya
export function periode(saat, { lintang, bujur, zona }) {
  const hari = jadwal(...tanggalDi(saat, zona), lintang, bujur);
  const lewat = URUTAN.filter(k => saat >= hari[k]);
  const id = lewat.at(-1) ?? 'isya';
  const berikut = URUTAN[lewat.length];
  const waktuBerikut = berikut ? hari[berikut] : jadwal(...tanggalDi(saat + 864e5, zona), lintang, bujur).subuh;
  return { id, hari, berikut: berikut ?? 'subuh', waktuBerikut };
}
