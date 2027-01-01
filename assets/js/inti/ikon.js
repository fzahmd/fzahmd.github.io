const POLA = {
  index: ['...##...', '..####..', '.######.', '########', '.#....#.', '.#.##.#.', '.#.##.#.', '.######.'],
  karya: ['########', '#......#', '#.##...#', '#.##...#', '#....#.#', '#..#####', '#.######', '########'],
  blog: ['######..', '#....##.', '#.##..#.', '#.....#.', '#.###.#.', '#.....#.', '#.###.#.', '#######.'],
  toko: ['..####..', '..#..#..', '########', '#......#', '#.#..#.#', '#......#', '#......#', '########'],
  kontak: ['########', '#......#', '#.#.##.#', '#......#', '########', '..##....', '..#.....', '........'],
  jam: ['..####..', '.#....#.', '#..#...#', '#..#...#', '#..###.#', '#......#', '.#....#.', '..####..'],
  atas: ['........', '...##...', '..####..', '.######.', '########', '........', '........', '........'],
  bawah: ['........', '........', '........', '########', '.######.', '..####..', '...##...', '........'],
  kiri: ['....#...', '...##...', '..###...', '.####...', '.####...', '..###...', '...##...', '....#...'],
  kanan: ['...#....', '...##...', '...###..', '...####.', '...####.', '...###..', '...##...', '...#....'],
  galat: ['...##...', '...##...', '...##...', '...##...', '...##...', '........', '...##...', '...##...']
};

const LENGKUNG = {
  index: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  karya: 'M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M9 8.5h.01',
  blog: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7',
  toko: 'M4 8h16l-1 13H5zM8 10V7a4 4 0 0 1 8 0v3',
  kontak: 'M4 5h16v11H10l-5 4v-4H4z',
  jam: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7v5l3 2',
  atas: 'M6 15l6-6 6 6', bawah: 'M6 9l6 6 6-6', kiri: 'M15 6l-6 6 6 6', kanan: 'M9 6l6 6-6 6',
  galat: 'M12 4v11M12 20h.01'
};

// dua gambar dalam satu SVG: CSS memilih versi piksel atau garis sesuai tema
export function ikon(nama) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'piksel');
  svg.setAttribute('aria-hidden', 'true');
  const jalur = document.createElementNS(NS, 'path');
  jalur.setAttribute('d', POLA[nama].flatMap((baris, y) => [...baris].map((c, x) => c === '#' ? `M${x} ${y}h1v1h-1z` : '')).join(''));
  jalur.setAttribute('class', 'kotak');
  jalur.setAttribute('transform', 'scale(3)');
  const garis = document.createElementNS(NS, 'path');
  garis.setAttribute('d', LENGKUNG[nama]);
  garis.setAttribute('class', 'lengkung');
  svg.append(jalur, garis);
  return svg;
}
