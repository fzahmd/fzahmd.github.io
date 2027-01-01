/* Halaman pratinjau tautan. Perayap WhatsApp dkk. tidak menjalankan JS dan tidak membaca bagian #,
   jadi tiap konten butuh berkas HTML sendiri berisi tag Open Graph */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { API } from '../assets/js/konfigurasi.js';
import { normalisasi } from '../assets/js/inti/util.js';

export function alamatSitus(env = process.env) {
  if (env.SITUS_URL) return env.SITUS_URL.replace(/\/*$/, '/');
  if (!env.GITHUB_REPOSITORY) return '';
  const [pemilik, repo] = env.GITHUB_REPOSITORY.toLowerCase().split('/');
  return `https://${pemilik}.github.io/${repo === `${pemilik}.github.io` ? '' : `${repo}/`}`;
}

const aman = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ringkas = s => {
  const t = String(s).replace(/\s+/g, ' ').trim();
  return t.length > 160 ? `${t.slice(0, 157).trimEnd()}…` : t;
};

export function tagPratinjau({ judul, ket, gambar, url }) {
  const tag = (atribut, nama, isi) => isi ? `<meta ${atribut}="${nama}" content="${aman(isi)}">` : '';
  return [
    tag('property', 'og:type', 'website'),
    tag('property', 'og:site_name', 'Mihonk The Cat'),
    tag('property', 'og:title', judul),
    tag('property', 'og:description', ringkas(ket)),
    tag('property', 'og:image', gambar),
    tag('property', 'og:url', url),
    tag('name', 'twitter:card', 'summary_large_image')
  ].filter(Boolean).join('\n');
}

const daftarKonten = d => [
  ...d.proyek.map(x => ['proyek', 'karya', x]),
  ...d.galeri.map(x => ['galeri', 'karya', x]),
  ...d.video.map(x => ['video', 'karya', x]),
  ...d.artikel.map(x => ['artikel', 'blog', x]),
  ...d.produk.map(x => ['toko', 'toko', x])
];

// WhatsApp tidak menampilkan SVG, dan data: harus dijadikan berkas dulu
function gambarPratinjau(x, jenis, keluar, dasar) {
  const g = x.gambar || '';
  const data = g.match(/^data:image\/(png|jpe?g|webp);base64,(.+)$/i);
  if (data) {
    const nama = `b/${jenis}/${x.kunci}.${data[1].toLowerCase()}`;
    writeFileSync(join(keluar, nama), Buffer.from(data[2], 'base64'));
    return dasar + nama;
  }
  const youtube = x.url?.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/)?.[1];
  if (youtube) return `https://i.ytimg.com/vi/${youtube}/hqdefault.jpg`;
  if (!g || /^data:|\.svg(\?|$)/i.test(g)) return `${dasar}assets/images/og.png`;
  return new URL(g, dasar).href;
}

export function halamanBagikan(data, keluar, dasar) {
  const konten = daftarKonten(data);
  for (const [jenis, halaman, x] of konten) {
    mkdirSync(join(keluar, 'b', jenis), { recursive: true });
    const judul = x.judul ?? x.nama;
    const tujuan = `../../${halaman}.html#${jenis}/${x.kunci}`;
    const meta = tagPratinjau({
      judul,
      ket: x.ringkas || x.ket || 'Lihat di Mihonk The Cat.',
      gambar: gambarPratinjau(x, jenis, keluar, dasar),
      url: `${dasar}b/${jenis}/${x.kunci}.html`
    });
    writeFileSync(join(keluar, 'b', jenis, `${x.kunci}.html`), `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${aman(judul)} | Mihonk</title>
<meta name="robots" content="noindex">
${meta}
<meta http-equiv="refresh" content="0; url=${aman(tujuan)}">
</head>
<body>
<p><a href="${aman(tujuan)}">Buka ${aman(judul)}</a></p>
</body>
</html>
`);
  }
  return konten.length;
}

export function pasangTagHalaman(berkas, dasar) {
  const asli = readFileSync(berkas, 'utf8').replace(/<meta property="og:[^>]*>\n?/g, '');
  const ambil = pola => asli.match(pola)?.[1] ?? '';
  const nama = berkas.split('/').pop();
  const meta = tagPratinjau({
    judul: ambil(/<title>([^<]*)/),
    ket: ambil(/<meta name="description" content="([^"]*)"/),
    gambar: `${dasar}assets/images/og.png`,
    url: dasar + (nama === 'index.html' ? '' : nama)
  });
  writeFileSync(berkas, asli.replace('</title>', () => `</title>\n${meta}`));
}

// urutan sumber sama dengan situs: Spreadsheet dulu, konten.json bila tidak terjangkau
export async function muatKonten(akar, api = API) {
  const bawaan = JSON.parse(readFileSync(join(akar, 'konten.json'), 'utf8'));
  if (api) {
    try {
      const r = await fetch(api, { signal: AbortSignal.timeout(30000) });
      return normalisasi(await r.json(), bawaan.Video);
    } catch (galat) {
      console.warn(`Isi dari server tidak terbaca (${galat.message}). Pratinjau memakai konten.json.`);
    }
  }
  return normalisasi(bawaan, bawaan.Video);
}
