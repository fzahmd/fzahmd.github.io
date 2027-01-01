/* Aturan permainan ular, tanpa DOM */
export const N = 16;

export function apelBaru(ular, acak = Math.random) {
  const kosong = [];
  for (let x = 0; x < N; x++)
    for (let y = 0; y < N; y++)
      if (!ular.some(p => p.x === x && p.y === y)) kosong.push({ x, y });
  return kosong[Math.floor(acak() * kosong.length)];
}

export function awal(acak) {
  const ular = [{ x: 7, y: 8 }, { x: 6, y: 8 }, { x: 5, y: 8 }];
  return { ular, arah: { x: 1, y: 0 }, apel: apelBaru(ular, acak), skor: 0, hasil: '' };
}

export function langkah(s, arah = s.arah, acak) {
  const kepala = { x: s.ular[0].x + arah.x, y: s.ular[0].y + arah.y };
  const makan = s.apel && kepala.x === s.apel.x && kepala.y === s.apel.y;
  const badan = makan ? s.ular : s.ular.slice(0, -1);
  if (kepala.x < 0 || kepala.y < 0 || kepala.x >= N || kepala.y >= N || badan.some(p => p.x === kepala.x && p.y === kepala.y))
    return { ...s, arah, hasil: 'kalah' };
  const ular = [kepala, ...badan];
  if (!makan) return { ...s, ular, arah };
  const apel = apelBaru(ular, acak);
  return { ular, arah, apel, skor: s.skor + 1, hasil: apel ? '' : 'menang' };
}

const ARAH = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];

// jalur terpendek dari kepala ke sasaran; bagian ekor dihitung bebas begitu sudah bergeser
function jalur(ular, sasaran) {
  const bebas = new Map(ular.map((p, i) => [p.x + ',' + p.y, ular.length - i]));
  const antre = [{ ...ular[0], jejak: [] }], sudah = new Set([ular[0].x + ',' + ular[0].y]);
  for (const p of antre) {
    for (const a of ARAH) {
      const x = p.x + a.x, y = p.y + a.y, k = x + ',' + y, waktu = p.jejak.length + 1;
      if (x < 0 || y < 0 || x >= N || y >= N || sudah.has(k) || waktu < (bebas.get(k) ?? 0)) continue;
      const jejak = [...p.jejak, a];
      if (x === sasaran.x && y === sasaran.y) return jejak;
      sudah.add(k);
      antre.push({ x, y, jejak });
    }
  }
  return null;
}

// aman = setelah bergerak, kepala masih bisa menyusul ekornya sendiri
const aman = s => s.hasil === 'menang' || (!s.hasil && jalur(s.ular, s.ular.at(-1)) !== null);

export function arahOtomatis(s) {
  const keApel = s.apel && jalur(s.ular, s.apel);
  if (keApel) {
    let coba = s;
    for (const a of keApel) coba = langkah(coba, a, () => 0);
    if (aman(coba)) return keApel[0];
  }
  // belum aman: ambil jalan memutar sejauh mungkin dari ekor, sambil menunggu celah
  const pilihan = ARAH.map(a => ({ a, s: langkah(s, a, () => 0) })).filter(p => !p.s.hasil);
  const jarak = p => (jalur(p.s.ular, p.s.ular.at(-1))?.length ?? -1) + Math.random();
  return pilihan.map(p => ({ a: p.a, n: jarak(p) })).sort((a, b) => b.n - a.n)[0]?.a ?? s.arah;
}
