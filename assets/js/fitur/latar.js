// langit di dasar layar yang ikut waktu salat
const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kanvas = document.createElement('canvas'), c = kanvas.getContext('2d'), H = 220;
const v = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
let W;
kanvas.setAttribute('aria-hidden', 'true');
Object.assign(kanvas.style, { position: 'fixed', left: '0', bottom: '0', width: '100%', height: H + 'px', pointerEvents: 'none', zIndex: '-1' });
document.body.append(kanvas);
const bentuk = (isi, jalur) => { c.beginPath(); jalur(); c.fillStyle = isi; c.fill(); c.stroke(); };

const acak = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
const kisi = n => Math.round(n / 4) * 4;
const dither = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y += 4) for (let x = x0 + (y / 4 % 2) * 4; x < x0 + w; x += 8) c.fillRect(x, y, 4, 4); };
const bukitPiksel = warna => {
  c.fillStyle = warna;
  for (let x = 0; x < W; x += 16) { const y = 180 - Math.round(Math.sin(x / 70) * 2) * 12; c.fillRect(x, y, 16, H - y); }
};
const bulat = (cx, cy, r) => { for (let y = -r; y < r; y += 4) for (let x = -r; x < r; x += 4) if ((x + 2) ** 2 + (y + 2) ** 2 <= r * r) c.fillRect(cx + x, cy + y, 4, 4); };
const masjid = (x, y, badan, lampu, s) => { // kubah, dua menara, jendela menyala
  c.fillStyle = badan;
  c.fillRect(x - 36, y - 28, 72, 32);
  [[24,4],[40,4],[48,8],[48,4]].reduce((atas, [w, h]) => { c.fillRect(x - w / 2, atas, w, h); return atas + h; }, y - 48);
  c.fillRect(x - 2, y - 60, 4, 12);
  for (const m of [-52, 44]) { c.fillRect(x + m, y - 52, 8, 56); c.fillRect(x + m + 2, y - 64, 4, 12); }
  c.fillStyle = lampu;
  [-24, -4, 16].forEach((j, i) => { if (Math.sin(s * 1.5 + i * 2) > -0.6) c.fillRect(x + j, y - 16, 8, 12); });
};
const awan = (x, y, k) => {
  const bulatan = [[0, 0, 16], [22, -12, 21], [47, -3, 17], [24, 4, 18]];
  const jalur = () => bulatan.forEach(([dx, dy, r]) => { c.moveTo(x + (dx + r) * k, y + dy * k); c.arc(x + dx * k, y + dy * k, r * k, 0, 7); });
  c.beginPath(); jalur(); c.lineWidth = 8; c.stroke(); // garis dulu, isi putih menutup bagian dalamnya
  c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4;
};
const kucing = (x, y, langkah) => { // menghadap kanan
  c.fillRect(x, y - 24, 32, 16); c.fillRect(x + 24, y - 36, 20, 16);
  c.fillRect(x + 24, y - 44, 4, 8); c.fillRect(x + 40, y - 44, 4, 8);
  c.fillRect(x - 4, y - 36, 4, 16); c.fillRect(x - 8, y - 40 + langkah * 4, 4, 8);
  for (const kaki of [0, 8, 20, 28]) c.fillRect(x + kaki, y - 8, 4, (kaki % 16 === 0) === Boolean(langkah) ? 8 : 4);
};
const gaya = {
  subuh(s) { // matahari terbit pelan, bintang padam, kubah masjid
    const naik = diam ? 0.6 : (s % 14) / 14, mx = kisi(W * 0.68), my = kisi(200 - naik * 70);
    [[.12,100],[.2,124],[.3,148]].forEach(([a, y]) => { c.globalAlpha = a; c.fillStyle = v('--surya'); dither(0, y, W, 24); });
    c.fillStyle = v('--aksen');
    for (let i = 0; i < 28; i++) {
      c.globalAlpha = (1 - naik) * (0.3 + 0.5 * (Math.sin(s * 3 + i) + 1) / 2);
      const x = kisi(acak(i) * W), y = kisi(8 + acak(i + 9) * 100);
      c.fillRect(x, y, 4, 4);
      if (i % 6 === 0) { c.fillRect(x - 4, y, 12, 4); c.fillRect(x, y - 4, 4, 12); }
    }
    c.globalAlpha = 0.9; c.fillStyle = v('--surya'); bulat(mx, my, 32);
    for (let i = 0; i < 5; i++) { // sinar berkedip
      const a = Math.PI * (1.1 + i * 0.2), r = 44 + (Math.floor(s * 2 + i) % 2) * 8;
      for (let d = r; d < r + 16; d += 4) c.fillRect(kisi(mx + Math.cos(a) * d), kisi(my + Math.sin(a) * d), 4, 4);
    }
    c.globalAlpha = 1; bukitPiksel(v('--bukit'));
    c.globalAlpha = 0.9; masjid(kisi(W * 0.18), 184, v('--aksen'), v('--surya'), s);
  },
  zuhur(s) { // terik: sinar berputar, awan gemuk
    c.globalAlpha = 1; c.lineWidth = 4; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = v('--garis');
    const mx = W * 0.5, my = 55;
    for (let i = 0; i < 10; i++) {
      const a = s * 0.4 + i * Math.PI / 5, r = 44 + Math.sin(s * 3 + i) * 3;
      c.beginPath(); c.moveTo(mx + Math.cos(a) * 34, my + Math.sin(a) * 34); c.lineTo(mx + Math.cos(a) * r, my + Math.sin(a) * r); c.stroke();
    }
    bentuk(v('--surya'), () => c.arc(mx, my, 25, 0, 7));
    for (let i = 0; i < 3; i++) awan((s * (10 + i * 5) + i * (W + 140) / 3) % (W + 140) - 90, 70 + i * 28, 1 - i * 0.15);
    bentuk(v('--bukit'), () => {
      c.moveTo(-4, H + 4); c.lineTo(-4, 175);
      [[.25,175],[.25,150],[.5,150],[.5,185],[.72,185],[.72,160],[1,160]].forEach(([x, y]) => c.lineTo(x * W + (x === 1 ? 4 : 0), y));
      c.lineTo(W + 4, H + 4);
    });
  },
  asar(s) { // kucing jalan sore, bayangannya memanjang seiring matahari turun
    const turun = diam ? 0.6 : (s % 16) / 16, tinta = v('--teks'), tanah = 180;
    c.fillStyle = tinta; c.globalAlpha = 0.8;
    bulat(kisi(W * 0.86), kisi(40 + turun * 90), 24);
    c.fillRect(0, tanah, W, 4);
    const panjang = 20 + turun * 90;
    const bayang = (x, lebar) => { c.globalAlpha = 0.45; for (let y = 0; y < 24; y += 4) dither(kisi(x - y / 24 * panjang), tanah + 8 + y, lebar, 4); c.globalAlpha = 0.85; };
    for (const f of [0.14, 0.58]) { // pohon
      const x = kisi(W * f);
      bayang(x - 8, 32);
      c.fillRect(x, tanah - 40, 8, 40); bulat(x + 4, tanah - 56, 24);
    }
    const kx = kisi((s * 24) % (W + 80) - 40);
    bayang(kx, 40);
    kucing(kx, tanah, Math.floor(s * 5) % 2);
  },
  magrib(s) { // hanya garis tipis: matahari tenggelam dan burung pulang
    c.globalAlpha = 0.6; c.lineWidth = 1; c.strokeStyle = v('--aksen');
    c.beginPath(); c.moveTo(0, 180); c.lineTo(W, 180); c.stroke();
    c.beginPath(); c.arc(W * 0.7, 180, 44, Math.PI, 0); c.stroke();
    for (const [dx, lebar] of [[-14, 30], [-6, 16]]) {
      c.beginPath(); c.moveTo(W * 0.7 - lebar, 188 - dx / 2); c.lineTo(W * 0.7 + lebar, 188 - dx / 2); c.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const x = W + 40 - (s * 18 + i * 26) % (W + 100), y = 70 + i * 14 + Math.sin(s + i) * 4, k = 3 + Math.sin(s * 5 + i) * 2;
      c.beginPath(); c.moveTo(x - 8, y - k); c.quadraticCurveTo(x - 3, y - 2, x, y); c.quadraticCurveTo(x + 3, y - 2, x + 8, y - k); c.stroke();
    }
  },
  isya(s) { // bintang berkelip, meteor, bulan bercahaya, masjid
    c.globalAlpha = 1;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(80,100,200,0)'); g.addColorStop(1, 'rgba(80,100,200,.3)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) {
      const t = (Math.sin(s * (1 + acak(i) * 2) + i) + 1) / 2, x = acak(i + 3) * W, y = acak(i + 41) * 170;
      c.globalAlpha = 0.15 + 0.75 * t; c.fillStyle = v('--teks');
      c.beginPath(); c.arc(x, y, 0.6 + acak(i + 7), 0, 7); c.fill();
      if (i % 9 === 0) { c.fillRect(x - 5 * t, y - 0.5, 10 * t, 1); c.fillRect(x - 0.5, y - 5 * t, 1, 10 * t); }
    }
    for (const [jeda, geser] of [[3.2, 0], [4.7, 1.9]]) { // dua jalur meteor
      const waktu = s + geser, p = (waktu % jeda) / 0.9;
      if (diam || p >= 1) continue;
      const n = Math.floor(waktu / jeda) + jeda, x = W * (0.3 + acak(n) * 0.7) - p * 180, y = 5 + acak(n + 2) * 50 + p * 100;
      const ekor = c.createLinearGradient(x, y, x + 72, y - 40);
      ekor.addColorStop(0, v('--teks')); ekor.addColorStop(1, 'rgba(255,255,255,0)');
      c.globalAlpha = Math.sin(p * Math.PI); c.strokeStyle = ekor; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 72, y - 40); c.stroke();
    }
    const bx = W * 0.78, by = 60;
    const cahaya = c.createRadialGradient(bx, by, 10, bx, by, 60 + Math.sin(s) * 6);
    cahaya.addColorStop(0, 'rgba(255,240,190,.3)'); cahaya.addColorStop(1, 'rgba(255,240,190,0)');
    c.globalAlpha = 1; c.fillStyle = cahaya; c.fillRect(bx - 70, by - 70, 140, 140);
    c.fillStyle = '#ffeeb8'; c.beginPath(); c.arc(bx, by, 22, Math.PI * 0.5, Math.PI * 1.5); c.bezierCurveTo(bx - 10, by - 12, bx - 10, by + 12, bx, by + 22); c.fill();
    c.fillStyle = v('--kartu');
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, 188 + Math.sin(x / 80) * 10);
    c.lineTo(W, H); c.fill();
    masjid(kisi(W * 0.2), 192, v('--kartu'), '#ffd76a', s);
  }
};
const gambar = t => { c.clearRect(0, 0, W, H); c.globalAlpha = 1; (gaya[document.documentElement.dataset.t] ?? gaya.isya)(t / 1000); };
const ukur = () => {
  // di HP pemandangan diletakkan di atas menu bawah
  const menu = document.querySelector('.bawah');
  kanvas.style.bottom = menu && menu.offsetHeight ? innerHeight - menu.getBoundingClientRect().top + 'px' : '0';
  W = kanvas.width = innerWidth; kanvas.height = H; gambar(performance.now());
};
addEventListener('tema', ukur);
addEventListener('resize', ukur);
ukur();
setTimeout(ukur); // menu baru dibuat setelah modul ini jalan
if (!diam) requestAnimationFrame(function ulang(t) { gambar(t); requestAnimationFrame(ulang); });
