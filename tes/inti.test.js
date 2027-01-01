import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slug, beriKunci, urlAman, kontakSah, harga, normalisasi, tanggalPanjang } from '../assets/js/inti/util.js';
import { markdown } from '../assets/js/inti/markdown.js';
import { awal, langkah } from '../assets/js/fitur/game-logika.js';

test('slug: latin tetap, non-latin dan emoji tidak kosong, kembar dibedakan', () => {
  assert.equal(slug('Halo, Dunia!'), 'halo-dunia');
  assert.equal(slug('Logo 😺'), 'logo');
  assert.match(slug('😺'), /^x[a-z0-9]+$/);
  assert.notEqual(slug('ねこ'), slug('いぬ'));
  assert.deepEqual(beriKunci(['Logo!', 'logo?'], x => x).map(x => x.kunci), ['logo', 'logo-2']);
});

test('urlAman menolak skema berbahaya', () => {
  for (const u of ['javascript:alert(1)', ' JavaScript:x', 'java\tscript:x', 'data:text/html,x', '//jahat.com', 'vbscript:x']) assert.equal(urlAman(u), '', u);
  for (const u of ['https://a.com/x', 'assets/a.svg', 'santai.html#a:b']) assert.equal(urlAman(u), u);
  assert.ok(urlAman('data:image/png;base64,AA==', true));
});

test('validasi kontak, harga, tanggal', () => {
  assert.ok(kontakSah('081234567890') && kontakSah('a@b.co'));
  assert.ok(!kontakSah('abc'));
  assert.equal(harga('Rp 250.000'), 250000);
  assert.equal(tanggalPanjang('ngawur'), '');
});

test('normalisasi: angka dari Spreadsheet aman, data rusak ditolak', () => {
  const d = normalisasi({ Proyek: [{ judul: 1, stack: 'A, B', demo: 'javascript:x' }], Galeri: [], Artikel: [], Produk: [], Pengaturan: [{ kunci: 'whatsapp', nilai: 62812 }] });
  assert.equal(d.pengaturan.whatsapp, '62812');
  assert.deepEqual([d.proyek[0].kunci, d.proyek[0].demo, d.proyek[0].stack], ['1', '', ['A', 'B']]);
  assert.throws(() => normalisasi({ Proyek: [] }));
});

test('markdown: HTML di-escape, tautan dan kode tidak ikut diformat', () => {
  assert.ok(!markdown('<img src=x onerror=1>').includes('<img'));
  assert.ok(markdown('[x](https://a.com/?t==1&u==2)').includes('href="https://a.com/?t==1&amp;u==2"'));
  assert.ok(markdown('`a == b == c`').includes('<code>a == b == c</code>'));
  assert.ok(markdown('[`k`](https://a.com)').includes('<code>k</code></a>'));
  assert.equal(markdown('1. a\n2. b'), '<ol><li>a</li><li>b</li></ol>');
});

test('game: maju, makan, menabrak', () => {
  const s = awal(() => 0);
  assert.equal(langkah(s).ular[0].x, 8);
  assert.equal(langkah({ ...s, apel: { x: 8, y: 8 } }).skor, 1);
  let t = s;
  for (let i = 0; i < 20 && !t.hasil; i++) t = langkah(t);
  assert.equal(t.hasil, 'kalah');
});

test('isi contoh lama tidak ikut tampil, isi asli tetap ada', () => {
  const d = normalisasi({
    Proyek: [{ judul: 'Contoh: Halaman pribadi' }, { judul: 'Contohkan kalender' }],
    Galeri: [{ judul: 'Contoh karya 2' }],
    Artikel: [{ id: 'halo-dunia', judul: 'Halo, dunia' }],
    Produk: [{ nama: 'Contoh: Jasa landing page', harga: 1 }]
  });
  assert.deepEqual(d.proyek.map(p => p.judul), ['Contohkan kalender']);
  assert.equal(d.galeri.length + d.artikel.length + d.produk.length, 0);
});
