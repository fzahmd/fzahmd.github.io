/* Tombol waktu di header, dialog jadwal, dan deretan lima waktu di beranda */
import { el, q, tombol } from './dom.js';
import { ikon } from './ikon.js';
import { NAMA, URUTAN } from './salat.js';
import { KOTA, SAYA, lokasi, pilihKota, pakaiLokasiSaya } from './lokasi.js';
import { segarkanTema, pratinjau, pilihPratinjau } from './tema.js';

const jam = (ms, zona) => new Intl.DateTimeFormat('id-ID', { timeZone: zona, hour: '2-digit', minute: '2-digit' }).format(ms);

export function siapkanJadwal(header) {
  const label = el('span');
  const dialog = el('dialog', { className: 'jadwal', ariaLabel: 'Jadwal salat' });
  const buka = tombol('', () => dialog.showModal(), 'waktu');
  buka.append(ikon('jam'), label);
  buka.ariaHasPopup = 'dialog';
  header.append(buka);

  const daftar = el('ol', { className: 'lima-waktu' });
  const status = el('p', { role: 'status' });
  const pilih = el('select', { id: 'kota', onchange: () => { pilihKota(pilih.value); status.textContent = ''; gambar(); } });
  const gps = tombol('Pakai lokasi saya', async () => {
    gps.disabled = true;
    status.textContent = 'Mencari lokasi…';
    try {
      await pakaiLokasiSaya();
      status.textContent = 'Jadwal memakai lokasi Anda.';
      gambar();
    } catch {
      status.textContent = 'Lokasi tidak terbaca. Izinkan akses lokasi di browser atau pilih kota.';
    }
    gps.disabled = false;
  });
  const tampilan = el('select', { id: 'tampilan', onchange: () => pilihPratinjau(tampilan.value) },
    el('option', { value: '', textContent: 'Otomatis ikut waktu salat' }),
    ...[['subuh', 'Retro Windows lama'], ['zuhur', 'Neo brutalism'], ['asar', 'Pixel 1-bit'], ['magrib', 'Minimalis'], ['isya', 'Modern UI']]
      .map(([k, gaya]) => el('option', { value: k, textContent: `${NAMA[k]}: ${gaya}` })));
  tampilan.value = pratinjau();
  dialog.append(
    el('header', {}, el('h2', { textContent: 'Jadwal salat' }), tombol('Tutup', () => dialog.close())),
    el('div', { className: 'isi-dialog' }, el('label', { htmlFor: 'tampilan', textContent: 'Lihat tampilan' }), tampilan, daftar, el('label', { htmlFor: 'kota', textContent: 'Kota' }), pilih, gps, status,
      el('p', { className: 'catatan', textContent: 'Hasil hitungan dengan parameter Kemenag. Bisa selisih 1–2 menit dari jadwal resmi, jadi ikuti azan masjid setempat.' })));
  document.body.append(dialog);

  function isiDaftar(wadah, p, zona) {
    wadah.replaceChildren(...URUTAN.map(k => {
      const li = el('li', {}, el('span', { textContent: NAMA[k] }), el('b', { textContent: jam(p.hari[k], zona) }));
      if (k === p.id) {
        li.setAttribute('aria-current', 'time');
        li.append(el('small', { textContent: 'Sekarang' }));
      }
      return li;
    }));
  }

  function gambar() {
    const p = segarkanTema();
    const { nama, zona } = lokasi();
    label.textContent = `${NAMA[p.id]}`;
    buka.ariaLabel = `Waktu ${NAMA[p.id]}. ${NAMA[p.berikut]} pukul ${jam(p.waktuBerikut, zona)}. Buka jadwal salat`;
    pilih.replaceChildren(...[...Object.keys(KOTA), ...(nama === SAYA ? [SAYA] : [])].map(k => el('option', { value: k, textContent: k })));
    pilih.value = nama;
    isiDaftar(daftar, p, zona);
    const beranda = q('lima-waktu');
    if (beranda) {
      isiDaftar(beranda, p, zona);
      q('berikut').textContent = `${nama}. ${NAMA[p.berikut]} pukul ${jam(p.waktuBerikut, zona)}.`;
    }
  }
  gambar();
  setInterval(gambar, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) gambar(); });
}
