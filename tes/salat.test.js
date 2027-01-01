import test from 'node:test';
import assert from 'node:assert/strict';
import { jadwal, periode, URUTAN } from '../assets/js/inti/salat.js';

const jakarta = { lintang: -6.18, bujur: 106.83, zona: 'Asia/Jakarta' };
const wib = (jam, tanggal = '2027-01-01') => Date.parse(`${tanggal}T${jam}:00+07:00`);

test('jadwal Jakarta 1 Januari 2027 selisih paling banyak 2 menit dari rujukan Kemenag', () => {
  const hasil = jadwal(2027, 1, 1, jakarta.lintang, jakarta.bujur);
  const rujukan = { subuh: '04:19', zuhur: '11:59', asar: '15:25', magrib: '18:13', isya: '19:29' };
  for (const k of URUTAN) assert.ok(Math.abs(hasil[k] - wib(rujukan[k])) <= 12e4, `${k}: ${new Date(hasil[k]).toISOString()}`);
});

test('periode berganti tepat di awal waktu', () => {
  const { subuh, magrib } = jadwal(2027, 1, 1, jakarta.lintang, jakarta.bujur);
  assert.equal(periode(subuh - 1, jakarta).id, 'isya');
  assert.equal(periode(subuh, jakarta).id, 'subuh');
  assert.equal(periode(magrib, jakarta).id, 'magrib');
});

test('setelah Isya, waktu berikutnya adalah Subuh esok hari', () => {
  const p = periode(wib('23:30'), jakarta);
  assert.equal(p.berikut, 'subuh');
  assert.equal(p.waktuBerikut, jadwal(2027, 1, 2, jakarta.lintang, jakarta.bujur).subuh);
});
