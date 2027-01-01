import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { alamatSitus, halamanBagikan } from '../skrip/bagikan.mjs';
import { normalisasi } from '../assets/js/inti/util.js';

const dasar = 'https://mihonk.github.io/situs/';

test('alamat situs mengikuti nama repo atau SITUS_URL', () => {
  assert.equal(alamatSitus({ GITHUB_REPOSITORY: 'Mihonk/situs' }), dasar);
  assert.equal(alamatSitus({ GITHUB_REPOSITORY: 'Mihonk/mihonk.github.io' }), 'https://mihonk.github.io/');
  assert.equal(alamatSitus({ SITUS_URL: 'https://contoh.id' }), 'https://contoh.id/');
  assert.equal(alamatSitus({}), '');
});

test('tiap konten punya pratinjau sendiri, isi berbahaya di-escape', () => {
  const keluar = mkdtempSync(join(tmpdir(), 'b-'));
  const data = normalisasi({
    Proyek: [{ judul: 'Jam "kucing" <b>', ket: 'Penunjuk waktu', gambar: 'assets/images/foto.jpg' }],
    Galeri: [{ judul: 'Vektor', gambar: 'assets/images/sampul.svg' }],
    Artikel: [],
    Produk: [{ nama: 'Stiker', harga: 5000, gambar: 'data:image/png;base64,iVBORw0KGgo=' }]
  });
  assert.equal(halamanBagikan(data, keluar, dasar), 3);
  const proyek = readFileSync(join(keluar, 'b/proyek', `${data.proyek[0].kunci}.html`), 'utf8');
  assert.match(proyek, /og:image" content="https:\/\/mihonk\.github\.io\/situs\/assets\/images\/foto\.jpg"/);
  assert.ok(!proyek.includes('<b>'));
  assert.ok(proyek.includes(`url=../../karya.html#proyek/${data.proyek[0].kunci}`));
  assert.match(readFileSync(join(keluar, 'b/galeri/vektor.html'), 'utf8'), /assets\/images\/og\.png/);
  assert.ok(existsSync(join(keluar, 'b/toko/stiker.png')));
});
