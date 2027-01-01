import { API, SITUS } from '../konfigurasi.js';
import { el, q, tombol, simpan, tolak } from '../inti/dom.js';
import { buka, daftarRute } from '../inti/modal.js';
import { rupiah, kontakSah } from '../inti/util.js';
import { kirimAdmin } from '../inti/api.js';
import { lencanaKeranjang } from '../inti/kerangka.js';
import { kartu, isiGrid, tombolBagikan } from './kartu.js';
import { interaksi } from './interaksi.js';
import { bukaWa } from './wa.js';

const keranjang = simpan.get('keranjang', {});
let produk = [], tercatat = '', terhapus = null;

const terpilih = () => produk.filter(p => keranjang[p.nama]);
const barang = () => Object.fromEntries(terpilih().map(p => [p.nama, keranjang[p.nama]]));

function ubah(nama, selisih) {
  terhapus = null;
  keranjang[nama] = (keranjang[nama] || 0) + selisih;
  if (keranjang[nama] <= 0) delete keranjang[nama];
  tampilKeranjang();
}

const tambah = p => tombol('Tambah ke keranjang', e => {
  const b = e.currentTarget;
  ubah(p.nama, 1);
  b.textContent = 'Ditambahkan ✓';
  setTimeout(() => { b.textContent = 'Tambah ke keranjang'; }, 1200);
}, 'utama');

function tampilKeranjang() {
  simpan.set('keranjang', barang());
  lencanaKeranjang();
  const isi = terpilih();
  q('pemesan').hidden = !API || !isi.length;
  if (!isi.length) {
    q('keranjang').replaceChildren(el('p', { className: 'kosong', textContent: 'Keranjang masih kosong. Tambahkan produk dari daftar.' }),
      ...(terhapus ? [tombol('Urungkan pengosongan', () => { Object.assign(keranjang, terhapus); terhapus = null; tampilKeranjang(); })] : []));
    return;
  }
  const total = isi.reduce((n, p) => n + p.harga * keranjang[p.nama], 0);
  const status = el('p', { role: 'status' });
  q('keranjang').replaceChildren(
    ...isi.map(p => el('div', { className: 'item' }, el('span', { textContent: p.nama }),
      el('div', { className: 'jumlah' }, Object.assign(tombol('−', () => ubah(p.nama, -1)), { ariaLabel: 'Kurangi ' + p.nama }),
        el('b', { textContent: keranjang[p.nama] }), Object.assign(tombol('+', () => ubah(p.nama, 1)), { ariaLabel: 'Tambah ' + p.nama })))),
    el('p', { className: 'total', textContent: 'Total ' + rupiah(total) }),
    el('div', { className: 'baris' }, SITUS.whatsapp && tombol('Pesan lewat WhatsApp', () => {
      status.textContent = bukaWa(SITUS.whatsapp, 'Halo, saya ingin memesan:\n' + isi.map(p => `- ${p.nama} x${keranjang[p.nama]}`).join('\n') + '\nTotal: ' + rupiah(total));
    }, 'utama'), tombol('Kosongkan keranjang', () => {
      terhapus = barang();
      for (const k in keranjang) delete keranjang[k];
      tampilKeranjang();
      q('keranjang').querySelector('button')?.focus();
    })),
    status);
}

async function catatPesanan() {
  const nama = q('p-nama').value.trim(), kontak = q('p-kontak').value.trim();
  const lapor = pesan => { q('p-status').textContent = pesan; };
  if (!nama) return tolak(q('p-nama'), lapor, 'Nama masih kosong. Isi nama Anda.');
  if (!kontakSah(kontak)) return tolak(q('p-kontak'), lapor, 'Isi nomor WhatsApp (minimal 8 angka) atau email seperti nama@domain.com.');
  const tanda = JSON.stringify([nama, kontak, barang()]);
  if (tanda === tercatat) return lapor('Pesanan ini sudah dikirim.');
  tercatat = tanda;
  q('pesan-simpan').disabled = true;
  q('pesan-simpan').textContent = 'Mengirim…';
  lapor('');
  const h = await kirimAdmin({ tipe: 'pesanan', nama, kontak, barang: barang(), web: q('jebakan').value });
  if (!h.ok) tercatat = '';
  lapor(h.ok ? 'Pesanan tercatat. Kami akan menghubungi Anda.' : h.pesan || 'Pesanan belum terkirim. Coba lagi atau pesan lewat WhatsApp.');
  q('pesan-simpan').disabled = false;
  q('pesan-simpan').textContent = 'Kirim pesanan';
}

export function tampilToko(data) {
  produk = data.produk;
  q('pesan-simpan').onclick = catatPesanan;
  isiGrid(q('daftar-produk'), produk.map(p => kartu({
    halaman: 'toko', hash: 'toko/' + p.kunci, judul: p.nama, ket: p.ket, gambar: p.gambar,
    catatan: el('b', { className: 'harga', textContent: rupiah(p.harga) }), aksi: [tambah(p)]
  })), 'Belum ada produk.');
  tampilKeranjang();
  daftarRute('toko', kunci => {
    const p = produk.find(x => x.kunci === kunci);
    if (p) buka(p.nama, el('div', { className: 'detail' }, p.gambar && el('img', { className: 'penuh', src: p.gambar, alt: p.nama }), el('h1', { textContent: p.nama }),
      el('p', { textContent: p.ket }), el('b', { className: 'harga', textContent: rupiah(p.harga) }), el('div', { className: 'baris' }, tambah(p)), interaksi('toko/' + p.kunci)),
    [tombolBagikan(p.nama, 'toko.html#toko/' + p.kunci)]);
    return p;
  });
}
