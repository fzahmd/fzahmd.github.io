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
