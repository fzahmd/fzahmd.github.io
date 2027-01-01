/* Fungsi murni tanpa DOM, diuji di tes/ */
const sidik = s => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return (h >>> 0).toString(36);
};

// harus sama persis dengan slug() di backend/komentar.gs
export function slug(teks) {
  const asli = String(teks).trim().toLowerCase();
  const a = asli.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const lain = /[^\x00-\x7f]/.test(asli.replace(/\p{Extended_Pictographic}|\uFE0F/gu, ''));
  return a && !lain ? a : (a ? a + '-' : '') + 'x' + sidik(asli);
}

export function beriKunci(daftar, sumber) {
  const pakai = new Map();
  return daftar.map(x => {
    const dasar = slug(sumber(x)), n = (pakai.get(dasar) || 0) + 1;
    pakai.set(dasar, n);
    return { ...x, kunci: n > 1 ? `${dasar}-${n}` : dasar };
  });
}

// hanya alamat relatif, http(s), atau gambar data:; selain itu dikosongkan
export function urlAman(u, gambar = false) {
  const s = String(u ?? '').trim();
  if (gambar && /^data:image\/(png|jpe?g|gif|webp|svg\+xml)[;,]/i.test(s)) return s;
  if (/[\u0000-\u001f\\]/.test(s) || s.startsWith('//')) return '';
  const skema = s.match(/^([^/?#]*):/);
  return !skema || /^https?$/i.test(skema[1]) ? s : '';
}

export const kontakSah = k => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k) || /^\+?\d[\d\s-]{7,}$/.test(k);
export const rupiah = n => 'Rp' + n.toLocaleString('id-ID');
export const nomorWa = n => String(n).replace(/\D/g, '').replace(/^(62)?0/, '62');

export const harga = v => {
  const s = String(v).replace(/rp|\s/gi, '');
  return Number(/^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, '') : s) || 0;
};

export const tanggalPanjang = t => {
  const d = new Date(String(t).includes('T') ? t : t + 'T00:00');
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('id-ID', { dateStyle: 'long' });
};

const pisah = t => (Array.isArray(t) ? t : String(t ?? '').split(',')).map(x => String(x).trim()).filter(Boolean);
const teks = v => String(v ?? '');

// isi contoh bawaan versi lama bisa masih tersimpan di Spreadsheet; jangan sampai tampil ke pengunjung
const contoh = x => /^contoh(:| karya \d)/i.test(x.judul ?? x.nama ?? '') || (x.id === 'halo-dunia' && x.judul === 'Halo, dunia');

/* Ubah data mentah (Spreadsheet atau bawaan) menjadi bentuk yang aman. Data masukan tidak diubah. */
export function normalisasi(d, videoBawaan = []) {
  if (!['Proyek', 'Galeri', 'Artikel', 'Produk'].every(k => Array.isArray(d?.[k]))) throw new Error('Data tidak lengkap');
  const asli = k => d[k].filter(x => !contoh(x));
  const produk = asli('Produk').filter((p, i, semua) => semua.findIndex(x => x.nama === p.nama) === i);
  return {
    proyek: beriKunci(asli('Proyek'), x => x.judul).map(x => ({ kunci: x.kunci, judul: teks(x.judul), ket: teks(x.ket), stack: pisah(x.stack), demo: urlAman(x.demo), kode: urlAman(x.kode), gambar: urlAman(x.gambar, true) })),
    galeri: beriKunci(asli('Galeri'), x => x.judul).map(x => ({ kunci: x.kunci, judul: teks(x.judul), ket: teks(x.ket), kategori: teks(x.kategori), gambar: urlAman(x.gambar, true) })),
    video: beriKunci(Array.isArray(d.Video) ? d.Video : videoBawaan, x => x.judul).map(x => ({ kunci: x.kunci, judul: teks(x.judul), ket: teks(x.ket), url: urlAman(x.url) })),
    artikel: beriKunci(asli('Artikel'), x => x.id || x.judul).map(x => ({ kunci: x.kunci, id: teks(x.id), judul: teks(x.judul), tanggal: teks(x.tanggal), ringkas: teks(x.ringkas), tag: pisah(x.tag), isi: teks(x.isi), gambar: urlAman(x.gambar, true), audio: urlAman(x.audio) }))
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
    produk: beriKunci(produk, x => x.nama).map(x => ({ kunci: x.kunci, nama: teks(x.nama), ket: teks(x.ket), harga: harga(x.harga), gambar: urlAman(x.gambar, true) })),
    pengaturan: Object.fromEntries((Array.isArray(d.Pengaturan) ? d.Pengaturan : []).map(x => [x.kunci, teks(x.nilai).trim()]))
  };
}
