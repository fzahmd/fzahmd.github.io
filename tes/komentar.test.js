import { test } from 'node:test';
import assert from 'node:assert/strict';
import { muatBackend } from './tiruan-gas.js';
import { slug } from '../assets/js/inti/util.js';

const token = 'a'.repeat(36);
const buat = () => {
  const b = muatBackend(
    { Proyek: [{ judul: 'Logo' }, { judul: 'logo' }, { judul: 'ねこ' }], Galeri: [] },
    { Video: [{ judul: 'Profil' }] });
  const kirim = d => JSON.parse(b.post(JSON.stringify({ item: 'halaman', token, cf: 'manusia:' + d.tipe, ...d })));
  return { ...b, kirim };
};

test('item palsu, token buruk, dan data rusak ditolak', () => {
  const { kirim, post, sheets } = buat();
  assert.equal(kirim({ item: 'galeri/palsu', tipe: 'reaksi', emoji: '🔥', aksi: 1 }).ok, false);
  assert.equal(kirim({ token: 'x', tipe: 'reaksi', emoji: '🔥', aksi: 1 }).ok, false);
  assert.equal(JSON.parse(post('{rusak')).ok, false);
  assert.equal(sheets.Reaksi.rows.length, 1);
});

test('slug backend sama dengan situs, karya dari Spreadsheet sah', () => {
  const { c, kirim } = buat();
  for (const s of ['Logo 😺', 'ねこ', '😺', 'Halo, Dunia!']) assert.equal(c.slug(s), slug(s));
  for (const item of ['proyek/logo', 'proyek/logo-2', 'proyek/' + slug('ねこ')]) assert.equal(kirim({ item, tipe: 'reaksi', emoji: '🔥', aksi: 1 }).ok, true);
});

test('tanpa verifikasi manusia: ditolak dan kuota tidak terpakai', () => {
  const { kirim, sheets } = buat();
  for (let i = 0; i < 300; i++) assert.equal(kirim({ tipe: 'komentar', nama: 'Bot', isi: 'spam ' + i, cf: 'bot' }).ok, false);
  assert.equal(kirim({ tipe: 'komentar', nama: 'Budi', isi: 'halo' }).ok, true);
  assert.equal(kirim({ tipe: 'reaksi', emoji: '🔥', aksi: 1, cf: 'manusia:komentar' }).ok, false);
  assert.equal(sheets.Komentar.rows.length, 2);
});

test('karya baru langsung dikenali, video bawaan ikut sah', () => {
  const { kirim, konten } = buat();
  const suka = item => kirim({ item, tipe: 'reaksi', emoji: '🔥', aksi: 1 }).ok;
  assert.equal(suka('video/profil'), true);
  konten.Galeri.push({ judul: 'Baru' });
  assert.equal(suka('galeri/baru'), true);
});

test('reaksi satu per perangkat, bisa dibatalkan, dan dibatasi', () => {
  const { kirim, jam } = buat();
  const satu = () => kirim({ tipe: 'reaksi', emoji: '🔥', aksi: 1 });
  satu();
  assert.equal(satu().reaksi['🔥'], 1);
  assert.equal(kirim({ tipe: 'reaksi', emoji: '🔥', aksi: -1 }).reaksi['🔥'], undefined);
  for (let i = 0; i < 100; i++) satu();
  assert.equal(satu().ok, false);
  jam.t += 60000;
  assert.equal(satu().ok, true);
});

test('komentar: moderasi, penyaring, dan kuota per perangkat', () => {
  const { kirim, jam, sheets } = buat();
  const komentar = (isi, nama = 'Budi', lain = {}) => kirim({ tipe: 'komentar', nama, isi, ...lain });
  assert.equal(komentar('=HYPERLINK("x")').komentar.length, 0);
  assert.equal(komentar('lihat judi-contoh.com').ok, false);
  assert.equal(komentar('halo', 'M i h o n k').ok, false);
  sheets.Komentar.rows[1][4] = true;
  assert.equal(komentar('kedua').komentar.length, 1);
  assert.equal(komentar('ketiga').ok, true);
  assert.equal(komentar('keempat').ok, false);
  assert.equal(komentar('perangkat lain', 'Sari', { token: 'b'.repeat(32) }).ok, true);
  jam.t += 600000;
  assert.equal(komentar('keempat').ok, true);
});
